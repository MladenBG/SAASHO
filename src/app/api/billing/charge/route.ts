import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { amount, item_type } = await req.json();

    if (!amount || !item_type) {
      return NextResponse.json({ success: false, error: 'Missing billing details (amount or item_type)' }, { status: 400 });
    }

    // Retrieve user_id from active session cookie
    const sessionCookie = req.cookies.get('auth_session');
    let userId = null;
    if (sessionCookie && sessionCookie.value) {
      try {
        const session = JSON.parse(sessionCookie.value);
        userId = session.id || null;
      } catch (e) {
        // Ignore parse error
      }
    }

    // Insert transaction into the sales database table
    const res = await query(
      'INSERT INTO sales (amount, item_type, user_id) VALUES ($1, $2, $3) RETURNING *',
      [parseFloat(amount), item_type, userId]
    );

    return NextResponse.json({
      success: true,
      message: 'Transaction successfully processed and logged.',
      sale: res.rows?.[0] || { amount, item_type, created_at: new Date() }
    });
  } catch (error: any) {
    console.error('Billing log error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
