import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');

    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const session = JSON.parse(sessionCookie.value);

    // 1. Update in the PostgreSQL database if available
    try {
      await query("UPDATE users SET plan = 'agency' WHERE id = $1", [session.id]);
    } catch (dbErr) {
      console.warn('Database user plan update bypassed (running in local mock mode):', dbErr);
    }

    // 2. Set updated plan in session and recreate the secure cookie
    const updatedSession = {
      ...session,
      plan: 'agency'
    };

    const response = NextResponse.json({
      success: true,
      message: 'Plan successfully upgraded to Agency.',
      plan: 'agency'
    });

    response.cookies.set({
      name: 'auth_session',
      value: JSON.stringify(updatedSession),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/'
    });

    return response;
  } catch (error: any) {
    console.error('Upgrade plan error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
