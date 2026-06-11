import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { email, password, company_name, first_name, last_name, country, town } = await req.json();

    if (!email || !password || !company_name || !first_name || !last_name || !country || !town) {
      return NextResponse.json({ success: false, error: 'Missing required registration parameters' }, { status: 400 });
    }

    // Dynamic schema migrations for new columns
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name VARCHAR(100)`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name VARCHAR(100)`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS country VARCHAR(100)`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS town VARCHAR(100)`);

    // 1. Check if user already exists
    const checkUser = await query('SELECT * FROM users WHERE email = $1', [email]);
    if (checkUser.rows.length > 0) {
      return NextResponse.json({ success: false, error: 'User with this email already exists' }, { status: 409 });
    }

    // 2. Insert new client user into PostgreSQL
    const insertRes = await query(
      `INSERT INTO users (email, password_hash, company_name, role, first_name, last_name, country, town) 
       VALUES ($1, $2, $3, 'client', $4, $5, $6, $7) RETURNING *`,
      [email.trim(), password, company_name.trim(), first_name.trim(), last_name.trim(), country.trim(), town.trim()]
    );

    const newUser = insertRes.rows[0];
    
    // Set default plan to starter for new trial/free users
    newUser.plan = 'starter';

    // 3. Setup secure session response
    const response = NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        company_name: newUser.company_name,
        role: newUser.role,
        plan: 'starter'
      }
    });

    response.cookies.set({
      name: 'auth_session',
      value: JSON.stringify({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        plan: 'starter'
      }),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/'
    });

    return response;
  } catch (error: any) {
    console.error('Registration API error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
