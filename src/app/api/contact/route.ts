import { NextRequest, NextResponse } from 'next/server';
import { query, mockDb } from '@/lib/db';
import { sendEmail } from '@/lib/mail';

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
    await query(`
      CREATE TABLE IF NOT EXISTS contact_inquiries (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(255),
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (err) {
    console.warn('Could not run contact_inquiries schema migration:', err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSchema();
    const { name, email, subject, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400, headers: corsHeaders }
      );
    }

    // 1. Save to Database
    let savedInquiry = null;
    try {
      const dbRes = await query(
        'INSERT INTO contact_inquiries (name, email, subject, message) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, email, subject || 'General Inquiry', message]
      );
      savedInquiry = dbRes.rows?.[0];
    } catch (dbErr) {
      console.error('DB save error for contact inquiry, falling back:', dbErr);
      // Mock db backup
      if (mockDb) {
        if (!mockDb.contact_inquiries) mockDb.contact_inquiries = [];
        const newMock = { id: Date.now(), name, email, subject, message, created_at: new Date() };
        mockDb.contact_inquiries.push(newMock);
        savedInquiry = newMock;
      }
    }

    // 2. Send email notification via Hostinger SMTP to info@magicsdev.com
    const emailSubject = `[Melting Host] New Contact Inquiry: ${subject || 'General Inquiry'}`;
    const emailText = `You received a new contact inquiry from your website.
    
Name: ${name}
Email: ${email}
Subject: ${subject || 'General Inquiry'}
Message:
${message}
`;
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eaeaea; padding: 20px; border-radius: 8px;">
        <h2 style="color: #8b5cf6; border-bottom: 2px solid #8b5cf6; padding-bottom: 10px;">New Contact Form Message</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
        <p><strong>Subject:</strong> ${subject || 'General Inquiry'}</p>
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-top: 15px; border-left: 4px solid #8b5cf6;">
          <p style="margin: 0; white-space: pre-wrap;">${message}</p>
        </div>
        <p style="font-size: 12px; color: #666; margin-top: 25px; border-top: 1px solid #eee; padding-top: 10px;">
          This message was sent from the contact form on Melting Host.
        </p>
      </div>
    `;

    const recipient = process.env.SMTP_TO || 'info@magicsdev.com';
    const mailResult = await sendEmail(recipient, emailSubject, emailText, emailHtml);

    return NextResponse.json(
      { success: true, inquiry: savedInquiry, emailSent: mailResult.success },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error('Contact submit error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
