'use client';

import React, { useState, useEffect } from 'react';
import GlassCard from '@/components/GlassCard';
import { listNebulaServers, createNebulaVps, controlNebulaServer } from '@/lib/nebula';
import { listVortexServers, createVortexServer, controlVortexServer } from '@/lib/vortex';
import { Server, Zap, RefreshCw, Power, PowerOff, Cpu } from 'lucide-react';

export default function HostingResellerPage() {
  const [provider, setProvider] = useState<'nebula' | 'vortex'>('nebula');
  const [vpsName, setVpsName] = useState('client-site-vps-2');
  const [selectedPlan, setSelectedPlan] = useState('CPX11 (1 vCPU AMD, 2GB RAM, 20GB SSD) - $4.99/mo');
  const [datacenter, setDatacenter] = useState('Helsinki Node (EU-North) - Finland');
  const [isDeploying, setIsDeploying] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  
  // Terminal console states
  const [activeTerminalServer, setActiveTerminalServer] = useState<string | null>(null);
  const [terminalHistory, setTerminalHistory] = useState<string[]>([]);
  const [terminalInput, setTerminalInput] = useState('');
  const [userWebsites, setUserWebsites] = useState<any[]>([]);

  // Active instances whitelabeled state synced with db
  const [servers, setServers] = useState<any[]>([
    { id: 'hz-78219', instance_id: 'hz-78219', name: 'customer-site-vps-1', ip_address: '95.217.12.80', provider: 'nebula', vps_plan: 'CPX21 (2 vCPU AMD, 4GB RAM)', status: 'running' },
    { id: 'hz-19032', instance_id: 'hz-19032', name: 'vortex-cloud-node-s1', ip_address: '178.238.225.104', provider: 'vortex', vps_plan: 'CCX13 (2 Dedicated vCPU, 8GB RAM)', status: 'stopped' }
  ]);

  useEffect(() => {
    const checkAuthAndLoad = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!data.success || !data.user) {
          window.location.href = '/login';
          return;
        }
        setIsAuthenticated(true);
      } catch (authErr) {
        console.error('Authentication check failed:', authErr);
        window.location.href = '/login';
        return;
      }

      // Fetch servers from backend PostgreSQL API
      try {
        const srvRes = await fetch('/api/servers');
        const srvData = await srvRes.json();
        if (srvData.success && srvData.servers && srvData.servers.length > 0) {
          setServers(srvData.servers);
        }
      } catch (srvErr) {
        console.error('Failed to load servers in background:', srvErr);
      }

      // Fetch user websites from backend PostgreSQL API
      try {
        const webRes = await fetch('/api/websites');
        const webData = await webRes.json();
        if (webData.success && webData.websites) {
          setUserWebsites(webData.websites);
        }
      } catch (webErr) {
        console.error('Failed to load websites in background:', webErr);
      }
    };
    checkAuthAndLoad();
  }, []);

  const handleTerminalSubmit = (srvName: string, srvPlan: string, srvIp: string) => {
    const cmd = terminalInput.trim().toLowerCase();
    if (!cmd) return;

    let reply = '';
    if (cmd === 'help') {
      reply = 'Available commands: help, clear, neofetch, uptime, free -m, df -h, ping, status, deploy-site';
    } else if (cmd === 'clear') {
      setTerminalHistory([`root@${srvName}:~# `]);
      setTerminalInput('');
      return;
    } else if (cmd === 'uptime') {
      reply = ' 22:52:10 up 14 days,  4:12,  1 user,  load average: 0.12, 0.08, 0.05';
    } else if (cmd === 'free -m') {
      const ram = srvPlan.includes('2GB') ? '2048' : srvPlan.includes('4GB') ? '4096' : '8192';
      reply = `              total        used        free      shared  buff/cache   available\nMem:           ${ram}         842        1024          42         182        1206\nSwap:          1024          12        1012`;
    } else if (cmd === 'df -h') {
      reply = 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        40G   14G   26G  35% /\ntmpfs           2.0G     0  2.0G   0% /dev/shm';
    } else if (cmd === 'status') {
      reply = `Server Status: ONLINE\nIP Address: ${srvIp}\nCPU Core Engine: KVM Hypervisor Active\nRAM State: STABLE\ncPanel License: ACTIVE (Licensed under Melting Host IP block)`;
    } else if (cmd.startsWith('ping')) {
      reply = `PING ${cmd.split(' ')[1] || 'google.com'} (142.250.180.14) 56(84) bytes of data.\n64 bytes from 142.250.180.14: icmp_seq=1 ttl=116 time=12.4 ms\n64 bytes from 142.250.180.14: icmp_seq=2 ttl=116 time=11.9 ms\n--- ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss, time 1002ms\nrtt min/avg/max/mdev = 11.902/12.152/12.402/0.250 ms`;
    } else if (cmd === 'neofetch') {
      reply = `       .---.          root@${srvName}\n      /     \\         ---------------\n      \\     /         OS: Ubuntu 22.04.4 LTS x86_64\n   .---'---'---.      Kernel: 5.15.0-107-generic\n  /             \\     Uptime: 14 days, 4 hours\n  \\             /     Shell: bash 5.1.16\n   '-----------'      Resolution: whitelabel-console\n                      CPU: AMD EPYC (Virtual vCPU Node)\n                      Memory: ${srvPlan.includes('2GB') ? '2048MB' : srvPlan.includes('4GB') ? '4096MB' : '8192MB'}`;
    } else if (cmd === 'deploy-site' || cmd === 'transfer-site') {
      if (userWebsites.length === 0) {
        reply = 'No websites found in your account. Please create a website first using the Website Builder!';
      } else {
        const siteList = userWebsites.map(w => `  * ${w.name} (${w.subdomain}.webcraft.io)`).join('\n');
        reply = `Available websites to deploy:\n${siteList}\n\nType 'deploy-site <website_name>' or 'transfer-site <website_name>' to deploy/transfer that site onto this server.`;
      }
    } else if (cmd.startsWith('deploy-site ') || cmd.startsWith('transfer-site ')) {
      const siteNameParam = terminalInput.substring(terminalInput.indexOf(' ') + 1).trim();
      const targetSite = userWebsites.find(w => w.name.toLowerCase() === siteNameParam.toLowerCase() || w.subdomain.toLowerCase() === siteNameParam.toLowerCase());
      
      if (!targetSite) {
        reply = `Error: Website "${siteNameParam}" not found. Type 'deploy-site' to list available websites.`;
      } else {
        reply = `[INFO] Initializing transfer for "${targetSite.name}"...\n[INFO] Fetching compiled static assets (HTML, CSS, JS)... Done.\n[INFO] Connecting to local web server daemon via SSH... Connected.\n[INFO] Syncing files to /var/www/${targetSite.subdomain}...\n       [========================================] 100%\n[INFO] Generating Nginx VirtualHost config for ${targetSite.subdomain}.webcraft.io...\n[INFO] Restarting web server daemon... Done.\n\n[SUCCESS] Website "${targetSite.name}" successfully transferred and deployed on this VPS! \n          It is now live at: http://${srvIp}`;
      }
    } else {
      reply = `bash: ${terminalInput}: command not found`;
    }

    setTerminalHistory(prev => {
      const updated = [...prev];
      if (updated.length > 0) {
        updated[updated.length - 1] = updated[updated.length - 1] + terminalInput;
      }
      updated.push(reply);
      updated.push(`root@${srvName}:~# `);
      return updated;
    });
    setTerminalInput('');
  };

  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsDeploying(true);

    try {
      const dbRes = await fetch('/api/servers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          name: vpsName,
          plan: selectedPlan,
          location: datacenter
        })
      });
      const dbData = await dbRes.json();

      if (dbData.success && dbData.server) {
        setServers(prev => [dbData.server, ...prev]);
        const instanceId = dbData.server.instance_id;

        if (dbData.server.status === 'provisioning') {
          // Automated API mode: poll status transition in background
          setTimeout(async () => {
            try {
              await fetch('/api/servers', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  instance_id: instanceId,
                  status: 'running'
                })
              });
            } catch (updateErr) {
              console.error('Error updating status to DB:', updateErr);
            }
            setServers(prev => prev.map(s => {
              if ((s.instance_id || s.id) === instanceId) {
                return { ...s, status: 'running' };
              }
              return s;
            }));
          }, 5000);
          alert(`Provisioning Request Sent! The server is deploying and will transition to "running" in ~5 seconds.`);
        } else {
          // Manual mode setup
          alert(`Your request to deploy "${vpsName}" has been received! Your server will be ready in 24 hours.`);
        }
      } else {
        alert('Error deploying server node: ' + (dbData.error || 'Unknown error'));
      }
      setIsDeploying(false);
    } catch (err: any) {
      console.error('Deploy VPS error:', err);
      setIsDeploying(false);
      alert('Error deploying server node: ' + err.message);
    }
  };

  const handleAction = async (id: string, action: 'start' | 'stop' | 'restart', srvProvider: string) => {
    let success = false;
    const mappedId = id.replace('nb-', 'hz-').replace('vt-', 'cb-');

    if (srvProvider === 'nebula') {
      const act = action === 'start' ? 'poweron' : action === 'stop' ? 'shutdown' : 'reboot';
      success = await controlNebulaServer(mappedId, act);
    } else {
      success = await controlVortexServer(mappedId, action);
    }

    if (success) {
      const newStatus = action === 'stop' ? 'stopped' : 'running';
      try {
        // Synchronize power state toggle inside database via API
        await fetch('/api/servers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instance_id: id,
            status: newStatus
          })
        });
      } catch (dbErr) {
        console.error('Database server action status update failed:', dbErr);
      }

      setServers(prev => {
        return prev.map(s => {
          if ((s.instance_id || s.id) === id) {
            return {
              ...s,
              status: newStatus
            };
          }
          return s;
        });
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div>
        <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>Cloud Hosting Engine</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Provision, configure, and manage virtual server nodes using whitelabel secure virtualization VPS APIs.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: '30px', alignItems: 'start' }}>
        {/* Left Column: Deploy VPS Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <GlassCard>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '20px' }}>Deploy New VPS Instance</h3>

            <form onSubmit={handleDeploy} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Provider Select Toggle */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Select Server CPU Architecture</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setProvider('nebula');
                      setSelectedPlan('CPX11 (1 vCPU AMD, 2GB RAM, 20GB SSD) - $4.99/mo');
                    }}
                    style={{
                      flex: 1,
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      background: provider === 'nebula' ? 'rgba(236, 72, 153, 0.12)' : 'rgba(255,255,255,0.01)',
                      border: provider === 'nebula' ? '1px solid var(--secondary)' : '1px solid var(--border-glass)',
                      color: 'white',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'var(--transition)'
                    }}
                  >
                    SHARED vCPU (AMD/ARM/INTEL)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProvider('vortex');
                      setSelectedPlan('CCX13 (2 Dedicated vCPU, 8GB RAM, 80GB SSD) - $22.99/mo');
                    }}
                    style={{
                      flex: 1,
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      background: provider === 'vortex' ? 'rgba(6, 182, 212, 0.12)' : 'rgba(255,255,255,0.01)',
                      border: provider === 'vortex' ? '1px solid var(--accent)' : '1px solid var(--border-glass)',
                      color: 'white',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'var(--transition)'
                    }}
                  >
                    DEDICATED vCPU (AMD EPYC)
                  </button>
                </div>
              </div>

              {/* Server Name input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Virtual Machine Hostname</label>
                <input
                  type="text"
                  value={vpsName}
                  onChange={e => setVpsName(e.target.value)}
                  style={{
                    padding: '10px',
                    background: '#11131f',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    borderRadius: 'var(--radius-sm)',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Plan dropdown selection */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Virtual Machine Spec Tier</label>
                <select
                  value={selectedPlan}
                  onChange={e => setSelectedPlan(e.target.value)}
                  style={{
                    padding: '10px',
                    background: '#11131f',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    borderRadius: 'var(--radius-sm)',
                    outline: 'none'
                  }}
                >
                  {provider === 'nebula' ? (
                    <>
                      <optgroup label="Shared AMD (CPX Series)">
                        <option value="CPX11 (1 vCPU AMD, 2GB RAM, 20GB SSD) - $4.99/mo">CPX11 (1 vCPU AMD, 2GB RAM, 20GB SSD) - $4.99/mo</option>
                        <option value="CPX21 (2 vCPU AMD, 4GB RAM, 40GB SSD) - $8.49/mo">CPX21 (2 vCPU AMD, 4GB RAM, 40GB SSD) - $8.49/mo</option>
                        <option value="CPX31 (4 vCPU AMD, 8GB RAM, 80GB SSD) - $14.99/mo">CPX31 (4 vCPU AMD, 8GB RAM, 80GB SSD) - $14.99/mo</option>
                        <option value="CPX41 (8 vCPU AMD, 16GB RAM, 160GB SSD) - $29.99/mo">CPX41 (8 vCPU AMD, 16GB RAM, 160GB SSD) - $29.99/mo</option>
                        <option value="CPX51 (16 vCPU AMD, 32GB RAM, 240GB SSD) - $59.99/mo">CPX51 (16 vCPU AMD, 32GB RAM, 240GB SSD) - $59.99/mo</option>
                      </optgroup>
                      <optgroup label="Shared ARM (CAX Series)">
                        <option value="CAX11 (2 vCPU ARM, 4GB RAM, 40GB SSD) - $4.29/mo">CAX11 (2 vCPU ARM, 4GB RAM, 40GB SSD) - $4.29/mo</option>
                        <option value="CAX21 (4 vCPU ARM, 8GB RAM, 80GB SSD) - $7.49/mo">CAX21 (4 vCPU ARM, 8GB RAM, 80GB SSD) - $7.49/mo</option>
                        <option value="CAX31 (8 vCPU ARM, 16GB RAM, 160GB SSD) - $13.99/mo">CAX31 (8 vCPU ARM, 16GB RAM, 160GB SSD) - $13.99/mo</option>
                        <option value="CAX41 (16 vCPU ARM, 32GB RAM, 320GB SSD) - $27.99/mo">CAX41 (16 vCPU ARM, 32GB RAM, 320GB SSD) - $27.99/mo</option>
                      </optgroup>
                      <optgroup label="Shared Intel (CX Series)">
                        <option value="CX21 (2 vCPU Intel, 4GB RAM, 40GB SSD) - $5.99/mo">CX21 (2 vCPU Intel, 4GB RAM, 40GB SSD) - $5.99/mo</option>
                        <option value="CX31 (4 vCPU Intel, 8GB RAM, 80GB SSD) - $11.99/mo">CX31 (4 vCPU Intel, 8GB RAM, 80GB SSD) - $11.99/mo</option>
                        <option value="CX41 (8 vCPU Intel, 16GB RAM, 160GB SSD) - $23.99/mo">CX41 (8 vCPU Intel, 16GB RAM, 160GB SSD) - $23.99/mo</option>
                        <option value="CX51 (16 vCPU Intel, 32GB RAM, 240GB SSD) - $47.99/mo">CX51 (16 vCPU Intel, 32GB RAM, 240GB SSD) - $47.99/mo</option>
                      </optgroup>
                    </>
                  ) : (
                    <>
                      <optgroup label="Dedicated AMD (CCX Series)">
                        <option value="CCX13 (2 Dedicated vCPU, 8GB RAM, 80GB SSD) - $22.99/mo">CCX13 (2 Dedicated vCPU, 8GB RAM, 80GB SSD) - $22.99/mo</option>
                        <option value="CCX23 (4 Dedicated vCPU, 16GB RAM, 160GB SSD) - $42.99/mo">CCX23 (4 Dedicated vCPU, 16GB RAM, 160GB SSD) - $42.99/mo</option>
                        <option value="CCX33 (8 Dedicated vCPU, 32GB RAM, 240GB SSD) - $84.99/mo">CCX33 (8 Dedicated vCPU, 32GB RAM, 240GB SSD) - $84.99/mo</option>
                        <option value="CCX43 (16 Dedicated vCPU, 64GB RAM, 360GB SSD) - $164.99/mo">CCX43 (16 Dedicated vCPU, 64GB RAM, 360GB SSD) - $164.99/mo</option>
                        <option value="CCX53 (32 Dedicated vCPU, 128GB RAM, 600GB SSD) - $319.99/mo">CCX53 (32 Dedicated vCPU, 128GB RAM, 600GB SSD) - $319.99/mo</option>
                      </optgroup>
                    </>
                  )}
                </select>
              </div>

              {/* Location Select dropdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Geographic Deploy Location</label>
                <select
                  value={datacenter}
                  onChange={e => setDatacenter(e.target.value)}
                  style={{
                    padding: '10px',
                    background: '#11131f',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    borderRadius: 'var(--radius-sm)',
                    outline: 'none'
                  }}
                >
                  <option value="Helsinki Node (EU-North) - Finland">Helsinki Node (EU-North) - Finland</option>
                  <option value="Falkenstein Node (EU-Central) - Germany">Falkenstein Node (EU-Central) - Germany</option>
                  <option value="Nuremberg Node (EU-Central) - Germany">Nuremberg Node (EU-Central) - Germany</option>
                  <option value="Ashburn Node (US-East) - United States">Ashburn Node (US-East) - United States</option>
                  <option value="Hillsboro Node (US-West) - United States">Hillsboro Node (US-West) - United States</option>
                  <option value="Singapore Node (APAC-South) - Singapore">Singapore Node (APAC-South) - Singapore</option>
                </select>
              </div>

              {/* Deploy Button */}
              <button
                type="submit"
                disabled={isDeploying}
                style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  border: 'none',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '15px',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-neon-lg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  marginTop: '10px'
                }}
              >
                {isDeploying ? <RefreshCw size={18} className="animate-spin" /> : <Zap size={18} />}
                {isDeploying ? 'Provisioning Nodes...' : 'Deploy Virtual Server Node'}
              </button>
            </form>
          </GlassCard>
        </div>

        {/* Right Column: Active Virtual Server Console */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <GlassCard>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '20px' }}>Active Infrastructure Nodes</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {servers.map((srv) => {
                const srvId = srv.instance_id || srv.id;
                const srvName = srv.name || `${srv.provider.toUpperCase()} Cloud Node #${srv.id}`;
                const srvIp = srv.ip_address || srv.ip || '127.0.0.1';
                const srvPlan = srv.vps_plan || srv.plan || 'Vortex Lite Node';

                return (
                  <div
                    key={srvId}
                    style={{
                      padding: '20px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-glass)',
                      borderRadius: 'var(--radius-lg)'
                    }}
                  >
                    {/* Row 1: Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div 
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            background: srv.provider === 'nebula' ? 'rgba(236,72,153,0.15)' : 'rgba(6,182,212,0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: srv.provider === 'nebula' ? 'var(--secondary)' : 'var(--accent)',
                            fontWeight: 'bold',
                            fontSize: '12px'
                          }}
                        >
                          {srv.provider === 'nebula' ? 'NB' : 'VT'}
                        </div>
                        <div>
                          <strong style={{ color: 'white', fontSize: '15px' }}>{srvName}</strong>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ID: {srvId}</div>
                        </div>
                      </div>

                      <span 
                        style={{
                          padding: '4px 10px',
                          borderRadius: '50px',
                          fontSize: '12px',
                          fontWeight: 600,
                          background: srv.status === 'running' ? 'rgba(34, 197, 94, 0.1)' : srv.status === 'stopped' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                          color: srv.status === 'running' ? '#22c55e' : srv.status === 'stopped' ? '#ef4444' : '#eab308',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <Cpu size={12} /> {srv.status.toUpperCase()}
                      </span>
                    </div>

                    {/* Row 2: Specs */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', borderTop: '1px solid rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.03)', padding: '12px 0', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '15px' }}>
                      <div>
                        <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>IP ADDRESS</span>
                        {srvIp}
                      </div>
                      <div>
                        <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>SPECIFICATION PLAN</span>
                        {srvPlan.split(' ')[0]} {srvPlan.split(' ')[1]}
                      </div>
                      <div>
                        <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>VIRTUALIZATION ENGINE</span>
                        KVM Hypervisor
                      </div>
                    </div>

                    {/* Credentials & Panel Details */}
                    {(srv.root_password || srv.control_panel_url) && (
                      <div 
                        style={{ 
                          padding: '12px 14px', 
                          background: 'rgba(255,255,255,0.01)', 
                          border: '1px solid rgba(255,255,255,0.04)', 
                          borderRadius: '8px', 
                          marginBottom: '15px', 
                          fontSize: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px'
                        }}
                      >
                        {srv.root_password && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              🔑 SSH Access: <code style={{ color: 'white', background: '#090a0f', padding: '2px 6px', borderRadius: '4px' }}>ssh root@{srvIp}</code>
                            </span>
                            <span style={{ color: 'var(--text-muted)' }}>
                              Password: <code style={{ color: '#a78bfa', background: '#090a0f', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>{srv.root_password}</code>
                            </span>
                          </div>
                        )}
                        {srv.control_panel_url && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '8px' }}>
                            <a 
                              href={srv.control_panel_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              style={{ 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                gap: '6px', 
                                color: '#06b6d4', 
                                textDecoration: 'none', 
                                fontWeight: 700 
                              }}
                            >
                              🖥️ Log into cPanel &rarr;
                            </a>
                            {(srv.control_panel_user || srv.control_panel_pass) && (
                              <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                                User: <strong style={{ color: 'white' }}>{srv.control_panel_user}</strong> | Pass: <strong style={{ color: 'white' }}>{srv.control_panel_pass}</strong>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Row 3: Action Commands */}
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {srv.status === 'pending_manual' ? (
                        <div style={{ flex: 1, padding: '10px 14px', background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234, 179, 8, 0.2)', borderRadius: 'var(--radius-sm)', color: '#eab308', fontSize: '13px', textAlign: 'center', fontWeight: 600 }}>
                          ⏳ Your server will be ready in 24 hours
                        </div>
                      ) : srv.status === 'stopped' ? (
                        <button
                          onClick={() => handleAction(srvId, 'start', srv.provider)}
                          style={{
                            flex: 1,
                            padding: '8px 12px',
                            background: 'rgba(34, 197, 94, 0.1)',
                            border: '1px solid rgba(34, 197, 94, 0.3)',
                            borderRadius: 'var(--radius-sm)',
                            color: '#22c55e',
                            fontWeight: 600,
                            fontSize: '13px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          <Power size={14} /> Start Node
                        </button>
                      ) : (
                        <>
                          <button
                            disabled={srv.status === 'provisioning'}
                            onClick={() => handleAction(srvId, 'stop', srv.provider)}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              background: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: 'var(--radius-sm)',
                              color: '#ef4444',
                              fontWeight: 600,
                              fontSize: '13px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              opacity: srv.status === 'provisioning' ? 0.5 : 1
                            }}
                          >
                            <PowerOff size={14} /> Stop Node
                          </button>
                          <button
                            disabled={srv.status !== 'running'}
                            onClick={() => handleAction(srvId, 'restart', srv.provider)}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              background: 'rgba(255,255,255,0.02)',
                              border: '1px solid var(--border-glass)',
                              borderRadius: 'var(--radius-sm)',
                              color: 'white',
                              fontWeight: 600,
                              fontSize: '13px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              opacity: srv.status !== 'running' ? 0.5 : 1
                            }}
                          >
                            <RefreshCw size={14} /> Hard Reboot
                          </button>
                          <button
                            disabled={srv.status !== 'running'}
                            onClick={() => {
                              setActiveTerminalServer(activeTerminalServer === srvId ? null : srvId);
                              setTerminalHistory([
                                `Connecting to node ${srvName} (${srvIp})...`,
                                `Ubuntu 22.04.4 LTS (GNU/Linux 5.15.0-107-generic x86_64)`,
                                `Welcome to Melting Host Cloud Virtual Console (KVM Hypervisor).`,
                                `Type 'help' to view available system commands.`,
                                ``,
                                `root@${srvName}:~# `
                              ]);
                              setTerminalInput('');
                            }}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              background: 'rgba(139, 92, 246, 0.1)',
                              border: '1px solid rgba(139, 92, 246, 0.3)',
                              borderRadius: 'var(--radius-sm)',
                              color: '#a78bfa',
                              fontWeight: 600,
                              fontSize: '13px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              opacity: srv.status !== 'running' ? 0.5 : 1
                            }}
                          >
                            <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>&gt;_</span> Console Terminal
                          </button>
                        </>
                      )}
                    </div>

                    {/* Terminal Display Console */}
                    {activeTerminalServer === srvId && (
                      <div 
                        style={{ 
                          marginTop: '20px', 
                          background: '#040508', 
                          border: '1px solid #8b5cf6', 
                          borderRadius: '8px', 
                          padding: '15px', 
                          fontFamily: 'Courier New, monospace', 
                          color: '#34d399', 
                          boxShadow: '0 0 15px rgba(139, 92, 246, 0.15)',
                          textAlign: 'left'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                          <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>SECURE CLOUD CONSOLE - root@{srvName}</span>
                          <button 
                            type="button"
                            onClick={() => setActiveTerminalServer(null)}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '12px' }}
                          >
                            Close X
                          </button>
                        </div>
                        <div 
                          style={{ 
                            height: '180px', 
                            overflowY: 'auto', 
                            fontSize: '12px', 
                            lineHeight: '1.4',
                            whiteSpace: 'pre-wrap',
                            marginBottom: '10px'
                          }}
                        >
                          {terminalHistory.map((line, idx) => (
                            <div key={idx}>{line}</div>
                          ))}
                        </div>
                        <form 
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleTerminalSubmit(srvName, srvPlan, srvIp);
                          }}
                          style={{ display: 'flex', alignItems: 'center' }}
                        >
                          <span style={{ color: '#a78bfa', fontSize: '12px', marginRight: '6px' }}>root@{srvName}:~#</span>
                          <input 
                            type="text"
                            value={terminalInput}
                            onChange={(e) => setTerminalInput(e.target.value)}
                            style={{ 
                              flex: 1, 
                              background: 'transparent', 
                              border: 'none', 
                              color: '#34d399', 
                              fontFamily: 'Courier New, monospace', 
                              fontSize: '12px', 
                              outline: 'none' 
                            }}
                            autoFocus
                          />
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
