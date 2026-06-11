import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 200 });
    }
    const session = JSON.parse(sessionCookie.value);

    // Ensure columns exist (automatic migrations)
    await query(`ALTER TABLE servers ADD COLUMN IF NOT EXISTS root_password VARCHAR(255)`);
    await query(`ALTER TABLE servers ADD COLUMN IF NOT EXISTS control_panel_url VARCHAR(255)`);
    await query(`ALTER TABLE servers ADD COLUMN IF NOT EXISTS control_panel_user VARCHAR(255)`);
    await query(`ALTER TABLE servers ADD COLUMN IF NOT EXISTS control_panel_pass VARCHAR(255)`);

    const res = await query('SELECT * FROM servers WHERE user_id = $1 ORDER BY created_at DESC', [session.id]);
    return NextResponse.json({ success: true, servers: res.rows });
  } catch (error: any) {
    console.error('Fetch servers error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

import { createNebulaVps, deleteNebulaServer } from '@/lib/nebula';
import { createVortexServer } from '@/lib/vortex';

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie.value);

    const { provider, name, plan, instance_id, ip_address, vps_plan, status, location } = await req.json();

    if (!provider) {
      return NextResponse.json({ success: false, error: 'Missing server specification parameters' }, { status: 400 });
    }

    const mode = 'api'; // VPS hosting is fully automated and doesn't require admin approval

    let finalInstanceId = instance_id;
    let finalIp = ip_address;
    let finalStatus = status;
    const finalPlan = plan || vps_plan || 'CPX11 (1 vCPU AMD, 2GB RAM)';
    let newSrv: any = undefined;

    if (!finalInstanceId) {
      const prefix = provider === 'nebula' ? 'nb' : 'vt';
      finalInstanceId = `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`;

      if (mode === 'api') {
        try {
          if (provider === 'nebula') {
            newSrv = await createNebulaVps(name || 'client-site', finalPlan, location);
          } else {
            newSrv = await createVortexServer(name || 'client-site', finalPlan);
          }
          finalInstanceId = newSrv.id;
          finalIp = newSrv.ip;
          finalStatus = 'provisioning';
        } catch (apiErr: any) {
          console.error('API provisioning failed, falling back to manual:', apiErr);
          finalIp = 'Pending allocation';
          finalStatus = 'pending_manual';
        }
      } else {
        finalIp = 'Pending allocation';
        finalStatus = 'pending_manual';
      }
    }

    let rootPass = null;
    if (mode === 'api' && typeof newSrv !== 'undefined' && newSrv?.root_password) {
      rootPass = newSrv.root_password;
    }

    const res = await query(
      `INSERT INTO servers (user_id, provider, instance_id, ip_address, vps_plan, status, root_password) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [session.id, provider, finalInstanceId, finalIp || 'Pending allocation', finalPlan, finalStatus || 'pending_manual', rootPass]
    );

    return NextResponse.json({
      success: true,
      message: mode === 'api' ? 'VPS node successfully provisioned.' : 'VPS provisioning request received (Manual Mode).',
      server: res.rows?.[0]
    });
  } catch (error: any) {
    console.error('Create server error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie.value);

    const { instance_id, status } = await req.json();

    if (!instance_id || !status) {
      return NextResponse.json({ success: false, error: 'Missing status parameters' }, { status: 400 });
    }

    await query(
      'UPDATE servers SET status = $1 WHERE instance_id = $2 AND user_id = $3',
      [status, instance_id, session.id]
    );

    return NextResponse.json({
      success: true,
      message: 'Server status successfully synchronized.'
    });
  } catch (error: any) {
    console.error('Update server status error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get('auth_session');
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie.value);
    if (session.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const { serverId, instanceId, provider } = await req.json();

    if (!serverId || !instanceId || !provider) {
      return NextResponse.json({ success: false, error: 'Missing parameters' }, { status: 400 });
    }

    // Call Hetzner API to delete/terminate instance
    if (provider === 'nebula') {
      try {
        await deleteNebulaServer(instanceId);
      } catch (err) {
        console.error('Hetzner API termination failed, proceeding with DB deletion:', err);
      }
    }

    // Delete server row from database
    await query('DELETE FROM servers WHERE id = $1', [serverId]);

    return NextResponse.json({ 
      success: true, 
      message: 'Server instance terminated successfully.' 
    });
  } catch (error: any) {
    console.error('Terminate server error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
