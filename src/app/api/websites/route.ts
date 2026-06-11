import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 200 });
    }
    const session = JSON.parse(sessionCookie.value);

    const res = await query('SELECT * FROM websites WHERE user_id = $1 ORDER BY created_at DESC', [session.id]);
    return NextResponse.json({ success: true, websites: res.rows });
  } catch (error: any) {
    console.error('Fetch websites error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie.value);

    const { name, niche, subdomain, custom_domain, html_content, css_content, js_content } = await req.json();

    if (!name || !niche || !subdomain) {
      return NextResponse.json({ success: false, error: 'Missing required website metadata' }, { status: 400 });
    }

    const res = await query(
      `INSERT INTO websites (user_id, name, niche, subdomain, custom_domain, html_content, css_content, js_content, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'published') RETURNING *`,
      [session.id, name, niche, subdomain, custom_domain || null, html_content || '', css_content || '', js_content || '']
    );

    return NextResponse.json({
      success: true,
      message: 'Website successfully created and synced to PostgreSQL.',
      website: res.rows?.[0] || { name, niche, subdomain }
    });
  } catch (error: any) {
    console.error('Create website error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
