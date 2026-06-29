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

    // If client is sending support chat, trigger email alert via Hostinger SMTP to info@magicsdev.com
    if (sender === 'client') {
      try {
        const { sendEmail } = await import('@/lib/mail');
        
        const mailAttachments = [];
        let inlineImageHtml = '';
        if (attachment) {
          if (attachment.startsWith('data:') && attachment.includes(';base64,')) {
            const commaIndex = attachment.indexOf(',');
            if (commaIndex !== -1) {
              const meta = attachment.substring(0, commaIndex);
              const base64Data = attachment.substring(commaIndex + 1);

              const contentTypeMatch = meta.match(/data:([^;]+)/);
              const contentType = contentTypeMatch ? contentTypeMatch[1] : 'image/png';

              let extension = 'png';
              if (contentType.includes('jpeg') || contentType.includes('jpg')) extension = 'jpg';
              else if (contentType.includes('gif')) extension = 'gif';
              else if (contentType.includes('pdf')) extension = 'pdf';
              else if (contentType.includes('svg')) extension = 'svg';
              else if (contentType.includes('text')) extension = 'txt';

              const filename = `attachment-${Date.now().toString().slice(-4)}.${extension}`;
              const isImage = contentType.startsWith('image/');

              mailAttachments.push({
                filename,
                content: Buffer.from(base64Data.trim(), 'base64'),
                contentType,
                cid: isImage ? 'chat_attachment' : undefined
              });

              if (isImage) {
                inlineImageHtml = `<div style="margin-top:15px; text-align:center;"><img src="cid:chat_attachment" style="max-width: 100%; max-height: 350px; border-radius: 6px; border: 1px solid #eaeaea; display: inline-block;" alt="Chat Attachment" /></div>`;
              } else {
                inlineImageHtml = `<div style="margin-top:10px; font-size:12px; color:#555; background:#f0f0f0; padding:8px; border-radius:4px;">📎 Attached: <b>${filename}</b></div>`;
              }
            }
          } else if (attachment.startsWith('http')) {
            mailAttachments.push({
              path: attachment
            });
            const isImage = /\.(jpeg|jpg|gif|png|webp|svg)$/i.test(attachment);
            if (isImage) {
              inlineImageHtml = `<div style="margin-top:15px; text-align:center;"><img src="${attachment}" style="max-width: 100%; max-height: 350px; border-radius: 6px; border: 1px solid #eaeaea; display: inline-block;" alt="Chat Attachment" /></div>`;
            }
          } else {
            // Fallback raw base64 string
            mailAttachments.push({
              filename: `attachment-${Date.now().toString().slice(-4)}.png`,
              content: Buffer.from(attachment.trim(), 'base64')
            });
          }
        }

        const emailSubject = `[Melting Host Live Chat] New Message from Client (Session: ${session_id.slice(-6)})`;
        const emailText = `A client has sent a new message in the live support chat.
        
Session ID: ${session_id}
Message:
${message || '[Attachment sent]'}

You can reply from your Admin Panel.`;

        const emailHtml = `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eaeaea; padding: 20px; border-radius: 8px;">
            <h2 style="color: #06b6d4; border-bottom: 2px solid #06b6d4; padding-bottom: 10px;">New Live Chat Message</h2>
            <p><strong>Session ID:</strong> <code>${session_id}</code></p>
            <p><strong>Sender:</strong> Client</p>
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-top: 15px; border-left: 4px solid #06b6d4;">
              <p style="margin: 0; white-space: pre-wrap;">${message || '<i>[Attachment sent]</i>'}</p>
              ${inlineImageHtml}
            </div>
            <p style="font-size: 12px; color: #666; margin-top: 25px; border-top: 1px solid #eee; padding-top: 10px;">
              Reply to this thread inside the Admin Portal.
            </p>
          </div>
        `;
        const recipient = process.env.SMTP_TO || 'info@magicsdev.com';
        await sendEmail(recipient, emailSubject, emailText, emailHtml, mailAttachments);
      } catch (mailErr) {
        console.error('Failed to send live chat email alert:', mailErr);
      }
    }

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

// Delete thread / history / user
export async function DELETE(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401, headers: corsHeaders });
    }
    const session = JSON.parse(sessionCookie.value);
    if (session.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403, headers: corsHeaders });
    }

    const { session_id, delete_user } = await req.json();

    if (!session_id) {
      return NextResponse.json(
        { success: false, error: 'Missing session_id' },
        { status: 400, headers: corsHeaders }
      );
    }

    // 1. Delete all messages for this chat session
    await query('DELETE FROM support_chats WHERE session_id = $1', [session_id]);
    
    // Purge mockDb for parity
    if (mockDb && mockDb.support_chats) {
      mockDb.support_chats = mockDb.support_chats.filter((m: any) => m.session_id !== session_id);
    }

    let userDeleted = false;
    let message = 'Chat history deleted successfully.';

    // 2. If requested to delete user, try to find a user whose email matches the visitor session name 
    // or if the session_id is an email address, or if they are registered.
    if (delete_user) {
      // Check if session_id itself is an email, or check if we have a user with email/company name related
      const possibleEmail = session_id.includes('@') ? session_id : null;
      let targetUser = null;

      if (possibleEmail) {
        const userRes = await query('SELECT id FROM users WHERE email = $1', [possibleEmail]);
        targetUser = userRes.rows?.[0];
      }

      if (targetUser) {
        await query('DELETE FROM users WHERE id = $1', [targetUser.id]);
        if (mockDb && mockDb.users) {
          mockDb.users = mockDb.users.filter((u: any) => u.id !== targetUser.id);
        }
        userDeleted = true;
        message = 'Chat history and associated user account deleted successfully.';
      } else {
        message = 'Chat history deleted. (No matching registered user found for this guest session)';
      }
    }

    return NextResponse.json(
      { success: true, message, userDeleted },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error('Chat Delete Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}


