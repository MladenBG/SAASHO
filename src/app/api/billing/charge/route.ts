import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { amount, item_type } = await req.json();

    if (!amount || !item_type) {
      return NextResponse.json({ success: false, error: 'Missing billing details (amount or item_type)' }, { status: 400 });
    }

    // Insert transaction into the sales database table
    const res = await query(
      'INSERT INTO sales (amount, item_type) VALUES ($1, $2) RETURNING *',
      [parseFloat(amount), item_type]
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
