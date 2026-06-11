import { NextRequest, NextResponse } from 'next/server';
import { query, mockDb } from '@/lib/db';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

async function ensureSchema() {
  try {
    // Create support_chats table if not exists
    await query(`
      CREATE TABLE IF NOT EXISTS support_chats (
        id SERIAL PRIMARY KEY,
        session_id VARCHAR(100) NOT NULL,
        sender VARCHAR(50) NOT NULL,
        message TEXT NOT NULL,
        attachment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    // Ensure the attachment column is present
    await query('ALTER TABLE support_chats ADD COLUMN IF NOT EXISTS attachment TEXT');

    // Purge attachments older than 7 days (GDPR / storage cleanup)
    await query("UPDATE support_chats SET attachment = NULL WHERE created_at < NOW() - INTERVAL '7 days'");
  } catch (err) {
    console.warn('Could not run support_chats schema migration (running mock or offline?):', err);
  }

  // Purge mockDb attachments older than 7 days for parity
  if (mockDb && mockDb.support_chats) {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    mockDb.support_chats.forEach((m: any) => {
      if (m.created_at && new Date(m.created_at) < sevenDaysAgo) {
        m.attachment = null;
      }
    });
  }
}

// Fetch messages/threads
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get('session_id');

  try {
    await ensureSchema();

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
        `SELECT DISTINCT ON (session_id) session_id, message, sender, created_at, attachment 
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
    await ensureSchema();
    const { session_id, sender, message, attachment } = await req.json();

    if (!session_id || !sender || (!message && !attachment)) {
      return NextResponse.json(
        { success: false, error: 'Missing chat params' },
        { status: 400, headers: corsHeaders }
      );
    }

    const res = await query(
      'INSERT INTO support_chats (session_id, sender, message, attachment) VALUES ($1, $2, $3, $4) RETURNING *',
      [session_id, sender, message || '', attachment || null]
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

