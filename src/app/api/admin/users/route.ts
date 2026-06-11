import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie.value);
    if (session.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    // Ensure status, country, and town columns exist
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active'`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS country VARCHAR(100)`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS town VARCHAR(100)`);

    // Fetch all clients (excluding admin) with their websites, servers, and domains counts
    const res = await query(`
      SELECT 
        u.id, 
        u.email, 
        u.company_name, 
        u.first_name,
        u.last_name,
        u.country,
        u.town,
        u.role, 
        u.plan, 
        u.status, 
        u.created_at,
        (SELECT COUNT(*) FROM websites w WHERE w.user_id = u.id) as websites_count,
        (SELECT COUNT(*) FROM servers s WHERE s.user_id = u.id) as servers_count,
        (SELECT COUNT(*) FROM domain_purchases d WHERE d.user_id = u.id) as domains_count
      FROM users u
      WHERE u.role != 'admin'
      ORDER BY u.id DESC
    `);

    return NextResponse.json({ success: true, clients: res.rows });
  } catch (error: any) {
    console.error('Fetch admin clients error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie.value);
    if (session.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const { userId, status } = await req.json();

    if (!userId || !status) {
      return NextResponse.json({ success: false, error: 'Missing parameters' }, { status: 400 });
    }

    await query('UPDATE users SET status = $1 WHERE id = $2', [status, userId]);

    return NextResponse.json({ 
      success: true, 
      message: status === 'suspended' ? 'User account suspended.' : 'User account unsuspended.' 
    });
  } catch (error: any) {
    console.error('Update client status error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie.value);
    if (session.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ success: false, error: 'Missing userId parameter' }, { status: 400 });
    }

    // Delete user (websites, servers, domains cascade delete via schema constraints)
    await query('DELETE FROM users WHERE id = $1', [userId]);

    return NextResponse.json({ 
      success: true, 
      message: 'User account and all associated resources deleted.' 
    });
  } catch (error: any) {
    console.error('Delete client error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
