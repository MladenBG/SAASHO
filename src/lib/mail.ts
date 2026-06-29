import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.hostinger.com',
  port: parseInt(process.env.SMTP_PORT || '465'),
  secure: parseInt(process.env.SMTP_PORT || '465') === 465, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || 'info@magicsdev.com',
    pass: process.env.SMTP_PASS || 'Pass12345@@!!!',
  },
  tls: {
    rejectUnauthorized: false
  }
});

export async function sendEmail(to: string, subject: string, text: string, html?: string, attachments?: any[]) {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || '"Melting Host" <info@magicsdev.com>',
      to,
      subject,
      text,
      html,
      attachments
    });
    console.log('Mail sent successfully: %s', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending mail:', error);
    return { success: false, error };
  }
}
