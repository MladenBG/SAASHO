const HETZNER_API_URL = 'https://api.hetzner.cloud/v1';

export interface HetznerServer {
  id: string;
  name: string;
  ip: string;
  status: string;
  plan: string;
  cores: number;
  ram: string;
}

function getHetznerHeaders() {
  const token = process.env.HETZNER_API_TOKEN;
  if (!token) return null;
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function listHetznerServers(): Promise<HetznerServer[]> {
  const headers = getHetznerHeaders();
  if (!headers) {
    // Simulator values if API key is missing
    return [
      {
        id: 'hz-91028',
        name: 'hetzner-reseller-node-h1',
        ip: '78.47.125.10',
        status: 'running',
        plan: 'cx21 (2 vCPU, 4GB RAM)',
        cores: 2,
        ram: '4 GB',
      }
    ];
  }

  try {
    const res = await fetch(`${HETZNER_API_URL}/servers`, { headers });
    if (!res.ok) throw new Error('Hetzner API error status: ' + res.status);
    const data = await res.json();
    
    return data.servers.map((s: any) => ({
      id: String(s.id),
      name: s.name,
      ip: s.public_net?.ipv4?.ip || 'N/A',
      status: s.status === 'off' ? 'stopped' : 'running',
      plan: s.server_type?.name || 'Unknown',
      cores: s.server_type?.cores || 0,
      ram: `${s.server_type?.memory || 0} GB`,
    }));
  } catch (error) {
    console.error('Hetzner API list failed:', error);
    return [];
  }
}

export async function createHetznerServer(name: string, plan: string): Promise<HetznerServer> {
  const headers = getHetznerHeaders();
  if (!headers) {
    // Simulator successful creation
    return {
      id: `hz-${Math.floor(10000 + Math.random() * 90000)}`,
      name,
      ip: `78.47.${Math.floor(Math.random() * 254)}.${Math.floor(Math.random() * 254)}`,
      status: 'provisioning',
      plan,
      cores: 2,
      ram: '4 GB',
    };
  }

  const payload = {
    name,
    server_type: plan || 'cx21',
    image: 'ubuntu-22.04',
    location: 'nbg1', // Nuremberg
    start_after_create: true,
  };

  const res = await fetch(`${HETZNER_API_URL}/servers`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error('Failed to create server on Hetzner Cloud: ' + errText);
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

export async function controlHetznerServer(id: string, action: 'poweron' | 'poweroff' | 'reboot'): Promise<boolean> {
  const headers = getHetznerHeaders();
  if (!headers) return true; // Mock success

  try {
    const res = await fetch(`${HETZNER_API_URL}/servers/${id}/actions/${action}`, {
      method: 'POST',
      headers,
    });
    return res.ok;
  } catch (error) {
    console.error(`Hetzner server action ${action} failed:`, error);
    return false;
  }
}
