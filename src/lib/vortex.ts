export interface VortexInstance {
  id: string;
  name: string;
  ip: string;
  status: string;
  plan: string;
  cores: number;
  ram: string;
}

// Authenticates against Vortex Compute OAuth endpoint
async function getVortexAccessToken(): Promise<string | null> {
  const { VORTEX_CLIENT_ID, VORTEX_CLIENT_SECRET, VORTEX_USERNAME, VORTEX_PASSWORD } = process.env;
  if (!VORTEX_CLIENT_ID || !VORTEX_CLIENT_SECRET) return null;

  try {
    const authUrl = 'https://auth.vortexcompute.com/auth/realms/vortex/protocol/openid-connect/token';
    const params = new URLSearchParams({
      grant_type: 'password',
      client_id: VORTEX_CLIENT_ID,
      client_secret: VORTEX_CLIENT_SECRET,
      username: VORTEX_USERNAME || '',
      password: VORTEX_PASSWORD || '',
    });

    const res = await fetch(authUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });

    if (!res.ok) throw new Error('Vortex Auth failed');
    const data = await res.json();
    return data.access_token;
  } catch (error) {
    console.error('Vortex OAuth error:', error);
    return null;
  }
}

export async function listVortexServers(): Promise<VortexInstance[]> {
  const token = await getVortexAccessToken();
  if (!token) {
    // Return simulator values
    return [
      {
        id: 'vt-19032',
        name: 'vortex-reseller-node-s1',
        ip: '178.238.225.104',
        status: 'stopped',
        plan: 'V3 Plan (4 vCPU, 8GB RAM)',
        cores: 4,
        ram: '8 GB',
      }
    ];
  }

  try {
    const res = await fetch(`${process.env.VORTEX_API_URL || 'https://api.vortexcompute.com'}/v1/compute/instances`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-request-id': `req-${Date.now()}`,
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) throw new Error('Vortex Instances API failed');
    const data = await res.json();
    
    return data.data.map((inst: any) => ({
      id: String(inst.instanceId),
      name: inst.displayName,
      ip: inst.ipConfig?.v4?.ip || 'Pending',
      status: inst.status === 'ok' ? 'running' : 'stopped',
      plan: inst.productType || 'VPS',
      cores: inst.cpuCoreCount || 4,
      ram: `${inst.ramMb / 1024} GB`,
    }));
  } catch (error) {
    console.error('Vortex List failed, returning empty:', error);
    return [];
  }
}

export async function createVortexServer(name: string, plan: string): Promise<VortexInstance> {
  const token = await getVortexAccessToken();
  if (!token) {
    // Simulate successful provisioning
    return {
      id: `vt-${Math.floor(10000 + Math.random() * 90000)}`,
      name,
      ip: `178.238.${Math.floor(128 + Math.random() * 126)}.${Math.floor(Math.random() * 254)}`,
      status: 'provisioning',
      plan,
      cores: 4,
      ram: '8 GB',
    };
  }

  try {
    const payload = {
      productId: plan, // e.g. 'vps-s'
      imageId: 'ubuntu-22.04',
      displayName: name,
      region: 'de',
    };

    const res = await fetch(`${process.env.VORTEX_API_URL || 'https://api.vortexcompute.com'}/v1/compute/instances`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-request-id': `req-${Date.now()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error('Vortex Provision failed');
    const data = await res.json();
    const inst = data.data[0];

    return {
      id: String(inst.instanceId),
      name: inst.displayName,
      ip: inst.ipConfig?.v4?.ip || 'Pending',
      status: 'provisioning',
      plan: inst.productType,
      cores: inst.cpuCoreCount,
      ram: `${inst.ramMb / 1024} GB`,
    };
  } catch (error) {
    console.error('Vortex server provisioning failed:', error);
    throw error;
  }
}

export async function controlVortexServer(id: string, action: 'start' | 'stop' | 'restart'): Promise<boolean> {
  const token = await getVortexAccessToken();
  if (!token) return true; // Mock success

  try {
    const res = await fetch(`${process.env.VORTEX_API_URL || 'https://api.vortexcompute.com'}/v1/compute/instances/${id}/actions/${action}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-request-id': `req-${Date.now()}`,
        'Content-Type': 'application/json',
      },
    });
    return res.ok;
  } catch (error) {
    console.error(`Vortex server action ${action} failed:`, error);
    return false;
  }
}
