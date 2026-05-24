const NEBULA_API = 'https://api.nebulacloud.com/v1';

export interface NebulaServer {
  id: string;
  name: string;
  ip: string;
  status: string;
  plan: string;
  cores: number;
  ram: string;
}

export async function getNebulaHeaders() {
  const token = process.env.NEBULA_API_TOKEN;
  if (!token) return null;
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function listNebulaServers(): Promise<NebulaServer[]> {
  const headers = await getNebulaHeaders();
  if (!headers) {
    // Return simulator values
    return [
      {
        id: 'nb-78219',
        name: 'customer-site-vps-1',
        ip: '95.217.12.80',
        status: 'running',
        plan: 'V2 Plan (2 vCPU, 4GB RAM)',
        cores: 2,
        ram: '4 GB',
      }
    ];
  }

  try {
    const res = await fetch(`${NEBULA_API}/servers`, { headers });
    if (!res.ok) throw new Error('Nebula API error status: ' + res.status);
    const data = await res.json();
    return data.servers.map((s: any) => ({
      id: String(s.id),
      name: s.name,
      ip: s.public_net?.ipv4?.ip || 'N/A',
      status: s.status === 'off' ? 'stopped' : 'running',
      plan: s.server_type?.name || 'Unknown',
      cores: s.server_type?.cores || 0,
      ram: `${(s.server_type?.memory || 0).toFixed(0)} GB`,
    }));
  } catch (error) {
    console.error('Nebula integration failed, using mock list.', error);
    return [];
  }
}

export async function createNebulaVps(name: string, plan: string): Promise<NebulaServer> {
  const headers = await getNebulaHeaders();
  if (!headers) {
    // Simulate successful provisioning
    return {
      id: `nb-${Math.floor(10000 + Math.random() * 90000)}`,
      name,
      ip: `95.217.${Math.floor(Math.random() * 254)}.${Math.floor(Math.random() * 254)}`,
      status: 'provisioning',
      plan,
      cores: plan.includes('V2') ? 2 : 1,
      ram: plan.includes('V2') ? '4 GB' : '2 GB',
    };
  }

  const payload = {
    name,
    server_type: plan,
    image: 'ubuntu-22.04',
    location: 'hel1',
    start_after_create: true,
  };

  const res = await fetch(`${NEBULA_API}/servers`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error('Failed to create server on Nebula: ' + errText);
  }

  const data = await res.json();
  return {
    id: String(data.server.id),
    name: data.server.name,
    ip: data.server.public_net?.ipv4?.ip || 'Pending',
    status: 'provisioning',
    plan: data.server.server_type.name,
    cores: data.server.server_type.cores,
    ram: `${data.server.server_type.memory} GB`,
  };
}

export async function controlNebulaServer(id: string, action: 'poweron' | 'shutdown' | 'reboot'): Promise<boolean> {
  const headers = await getNebulaHeaders();
  if (!headers) return true; // Mock success

  try {
    const res = await fetch(`${NEBULA_API}/servers/${id}/actions/${action}`, {
      method: 'POST',
      headers,
    });
    return res.ok;
  } catch (error) {
    console.error(`Nebula server ${action} action failed:`, error);
    return false;
  }
}
