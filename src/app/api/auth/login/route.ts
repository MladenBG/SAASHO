import { NextRequest, NextResponse } from 'next/server';
import { query, mockDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Missing email or password' }, { status: 400 });
    }

    // Ensure status column exists (dynamic migration)
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active'`);

    // 1. Fetch user from PostgreSQL or local mock DB
    const res = await query('SELECT * FROM users WHERE email = $1', [email]);
    
    // Fallback: If DB query returned nothing, check mock directly to ensure seamless local experience
    let user = res.rows[0];
    if (!user) {
      user = mockDb.users.find((u: any) => u.email === email.trim());
    }
    
    if (!user || user.password_hash !== password) {
      return NextResponse.json({ success: false, error: 'Invalid email or password' }, { status: 401 });
    }

    if (user.status === 'suspended') {
      return NextResponse.json({ success: false, error: 'This account has been suspended. Please contact support.' }, { status: 403 });
    }

    // 2. Setup secure session response
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        company_name: user.company_name,
        role: user.role,
        plan: user.plan || 'starter'
      }
    });

    // Write session cookie securely
    response.cookies.set({
      name: 'auth_session',
      value: JSON.stringify({
        id: user.id,
        email: user.email,
        role: user.role,
        plan: user.plan || 'starter'
      }),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/'
    });

    return response;
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
