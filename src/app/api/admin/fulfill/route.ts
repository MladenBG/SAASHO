import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function PUT(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie.value);

    if (session.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Access denied' }, { status: 403 });
    }

    const body = await req.json();
    const { type, id, ip_address, certificate_crt } = body;

    if (!type || !id) {
      return NextResponse.json({ success: false, error: 'Missing parameters (type, id)' }, { status: 400 });
    }

    if (type === 'vps') {
      if (!ip_address) {
        return NextResponse.json({ success: false, error: 'IP address is required to fulfill VPS' }, { status: 400 });
      }
      const { root_password, control_panel_url, control_panel_user, control_panel_pass } = body;
      await query(
        `UPDATE servers SET 
           status = 'running', 
           ip_address = $1, 
           root_password = $2, 
           control_panel_url = $3, 
           control_panel_user = $4, 
           control_panel_pass = $5 
         WHERE id = $6 OR instance_id = $6::text`,
        [ip_address, root_password || null, control_panel_url || null, control_panel_user || null, control_panel_pass || null, id]
      );
      return NextResponse.json({ success: true, message: 'VPS manual provisioning completed successfully.' });
    }

    if (type === 'domain') {
      await query(
        "UPDATE domain_purchases SET status = 'active' WHERE id = $1 OR domain_name = $1::text",
        [id]
      );
      return NextResponse.json({ success: true, message: 'Domain manual registration marked active.' });
    }

    if (type === 'ssl') {
      if (!certificate_crt) {
        return NextResponse.json({ success: false, error: 'Certificate CRT is required to fulfill SSL' }, { status: 400 });
      }
      await query(
        "UPDATE ssl_purchases SET status = 'active', certificate_crt = $1 WHERE id = $2 OR domain_name = $2::text",
        [certificate_crt, id]
      );
      return NextResponse.json({ success: true, message: 'SSL certificate manual activation complete.' });
    }

    return NextResponse.json({ success: false, error: 'Invalid type specified' }, { status: 400 });

  } catch (error: any) {
    console.error('Fulfillment API error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
