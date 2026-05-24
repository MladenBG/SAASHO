import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// Fetch messages/threads
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get('session_id');

  try {
    if (sessionId) {
      // Query specific thread history
      const res = await query(
        'SELECT * FROM support_chats WHERE session_id = $1 ORDER BY id ASC',
        [sessionId]
      );
      return NextResponse.json(
        { success: true, messages: res.rows },
        { headers: corsHeaders }
      );
    } else {
      // Query unique active session threads list
      const res = await query(
        `SELECT DISTINCT ON (session_id) session_id, message, sender, created_at 
         FROM support_chats 
         ORDER BY session_id, id DESC`
      );
      // Sort threads by latest message timestamp descending
      const sorted = res.rows.sort(
        (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      return NextResponse.json(
        { success: true, threads: sorted },
        { headers: corsHeaders }
      );
    }
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}

// Write a message
export async function POST(req: NextRequest) {
  try {
    const { session_id, sender, message } = await req.json();

    if (!session_id || !sender || !message) {
      return NextResponse.json(
        { success: false, error: 'Missing chat params' },
        { status: 400, headers: corsHeaders }
      );
    }

    const res = await query(
      'INSERT INTO support_chats (session_id, sender, message) VALUES ($1, $2, $3) RETURNING *',
      [session_id, sender, message]
    );

    return NextResponse.json(
      { success: true, message: res.rows[0] },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error('Chat Insert Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}

