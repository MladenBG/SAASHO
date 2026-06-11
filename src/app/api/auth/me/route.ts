import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');

    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, authenticated: false, error: 'Not authenticated' }, { status: 200 });
    }

    const session = JSON.parse(sessionCookie.value);
    
    // Query database to fetch fresh user data including company_name, plan, role, status
    const res = await query('SELECT id, email, company_name, role, status FROM users WHERE id = $1', [session.id]);
    
    // Mock fallback: search in mock users if DB returns empty
    let user = res.rows[0];
    if (!user) {
      // Direct mock fallback query
      const allUsers = await query('SELECT * FROM users');
      user = allUsers.rows.find((u: any) => u.id === session.id);
    }

    if (!user) {
      return NextResponse.json({ success: false, authenticated: false, error: 'User session expired or invalid' }, { status: 200 });
    }

    if (user.status === 'suspended') {
      return NextResponse.json({ success: false, authenticated: false, error: 'suspended' }, { status: 200 });
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        company_name: user.company_name,
        role: user.role,
        plan: user.plan || session.plan || 'starter'
      }
    });
  } catch (error: any) {
    console.error('Auth check error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
