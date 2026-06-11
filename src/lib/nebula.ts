const NEBULA_API = 'https://api.hetzner.cloud/v1';

export interface NebulaServer {
  id: string;
  name: string;
  ip: string;
  status: string;
  plan: string;
  cores: number;
  ram: string;
  root_password?: string;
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
    if (!res.ok) throw new Error('Hetzner API error status: ' + res.status);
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
    console.error('Hetzner integration failed, using mock list.', error);
    return [];
  }
}

export async function createNebulaVps(name: string, plan: string, location?: string): Promise<NebulaServer> {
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
      root_password: Math.random().toString(36).substring(2, 12) + '!'
    };
  }

  // Extract server type e.g., "CPX11" -> "cpx11"
  const serverType = plan.split(' ')[0].toLowerCase();

  // Map user location to Hetzner datacenter locations: hel1, fsn1, nbg1, ash, hil, sgp
  let locationCode = 'hel1'; // Default Helsinki
  if (location) {
    const locLower = location.toLowerCase();
    if (locLower.includes('helsinki')) locationCode = 'hel1';
    else if (locLower.includes('falkenstein')) locationCode = 'fsn1';
    else if (locLower.includes('nuremberg')) locationCode = 'nbg1';
    else if (locLower.includes('ashburn')) locationCode = 'ash';
    else if (locLower.includes('hillsboro')) locationCode = 'hil';
    else if (locLower.includes('singapore')) locationCode = 'sgp';
  }

  const payload = {
    name,
    server_type: serverType,
    image: 'ubuntu-22.04',
    location: locationCode,
    start_after_create: true,
  };

  const res = await fetch(`${NEBULA_API}/servers`, {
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
    root_password: data.root_password || null,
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
    console.error(`Hetzner server ${action} action failed:`, error);
    return false;
  }
}

export async function deleteNebulaServer(id: string): Promise<boolean> {
  const headers = await getNebulaHeaders();
  if (!headers) return true; // Mock success

  try {
    const res = await fetch(`${NEBULA_API}/servers/${id}`, {
      method: 'DELETE',
      headers,
    });
    return res.ok;
  } catch (error) {
    console.error(`Hetzner server ${id} deletion failed:`, error);
    return false;
  }
}
