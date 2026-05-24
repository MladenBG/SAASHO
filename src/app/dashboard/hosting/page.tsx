'use client';

import React, { useState } from 'react';
import GlassCard from '@/components/GlassCard';
import { listNebulaServers, createNebulaVps, controlNebulaServer } from '@/lib/nebula';
import { listVortexServers, createVortexServer, controlVortexServer } from '@/lib/vortex';
import { Server, Zap, RefreshCw, Power, PowerOff, Cpu } from 'lucide-react';

export default function HostingResellerPage() {
  const [provider, setProvider] = useState<'nebula' | 'vortex'>('nebula');
  const [vpsName, setVpsName] = useState('client-site-vps-2');
  const [selectedPlan, setSelectedPlan] = useState('V2 Plan (2 vCPU, 4GB RAM)');
  const [datacenter, setDatacenter] = useState('Helsinki Node (EU-North)');
  const [isDeploying, setIsDeploying] = useState(false);

  // Active instances whitelabeled state synced initially with db defaults
  const [servers, setServers] = useState([
    { id: 'nb-78219', name: 'customer-site-vps-1', ip: '95.217.12.80', provider: 'nebula', plan: 'V2 Plan (2 vCPU, 4GB RAM)', status: 'running' },
    { id: 'vt-19032', name: 'vortex-reseller-node-s1', ip: '178.238.225.104', provider: 'vortex', plan: 'V3 Plan (4 vCPU, 8GB RAM)', status: 'stopped' }
  ]);

  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsDeploying(true);

    setTimeout(async () => {
      let newSrv;
      if (provider === 'nebula') {
        newSrv = await createNebulaVps(vpsName, selectedPlan);
      } else {
        newSrv = await createVortexServer(vpsName, selectedPlan);
      }

      setServers([
        {
          id: newSrv.id.replace('hz-', 'nb-').replace('cb-', 'vt-'),
          name: newSrv.name,
          ip: newSrv.ip,
          provider: provider,
          plan: selectedPlan,
          status: 'provisioning'
        },
        ...servers
      ]);

      setIsDeploying(false);
      
      const createdId = newSrv.id.replace('hz-', 'nb-').replace('cb-', 'vt-');
      setTimeout(() => {
        setServers(prev => prev.map(s => s.id === createdId ? { ...s, status: 'running' } : s));
      }, 5000);
      
      alert(`Provisioning Request Sent! ${provider === 'nebula' ? 'NEBULA' : 'VORTEX'} is deploying "${vpsName}". It will transition to "running" state in ~5 seconds.`);
    }, 1200);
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
      setServers(prev => prev.map(s => {
        if (s.id === id) {
          return {
            ...s,
            status: action === 'stop' ? 'stopped' : 'running'
          };
        }
        return s;
      }));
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
                <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Select Server Virtualization Type</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setProvider('nebula');
                      setSelectedPlan('V2 Plan (2 vCPU, 4GB RAM)');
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
                    NEBULA CLOUD
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProvider('vortex');
                      setSelectedPlan('V3 Plan (4 vCPU, 8GB RAM)');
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
                    VORTEX COMPUTE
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
                      <option>V1 Plan (1 vCPU, 2GB RAM) - $4.99/mo</option>
                      <option>V2 Plan (2 vCPU, 4GB RAM) - $9.99/mo</option>
                      <option>V3 Plan (4 vCPU, 8GB RAM) - $18.99/mo</option>
                    </>
                  ) : (
                    <>
                      <option>V3 Plan (4 vCPU, 8GB RAM, 50GB SSD) - $6.99/mo</option>
                      <option>V4 Plan (6 vCPU, 16GB RAM, 100GB SSD) - $12.99/mo</option>
                      <option>V5 Plan (8 vCPU, 32GB RAM, 200GB SSD) - $22.99/mo</option>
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
                  {provider === 'nebula' ? (
                    <>
                      <option>Helsinki Node (EU-North) - Finland</option>
                      <option>Falkenstein Node (EU-Central) - Germany</option>
                      <option>Virginia Node (US-East) - United States</option>
                    </>
                  ) : (
                    <>
                      <option>Munich Node (EU-Central) - Germany</option>
                      <option>St. Louis Node (US-Midwest) - United States</option>
                      <option>Singapore Node (APAC-South) - Singapore</option>
                    </>
                  )}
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
              {servers.map((srv) => (
                <div
                  key={srv.id}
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
                        <strong style={{ color: 'white', fontSize: '15px' }}>{srv.name}</strong>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ID: {srv.id}</div>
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
                      {srv.ip}
                    </div>
                    <div>
                      <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>SPECIFICATION PLAN</span>
                      {srv.plan.split(' ')[0]} {srv.plan.split(' ')[1]}
                    </div>
                    <div>
                      <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>VIRTUALIZATION ENGINE</span>
                      KVM Hypervisor
                    </div>
                  </div>

                  {/* Row 3: Action Commands */}
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {srv.status === 'stopped' ? (
                      <button
                        onClick={() => handleAction(srv.id, 'start', srv.provider)}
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
                      <button
                        disabled={srv.status === 'provisioning'}
                        onClick={() => handleAction(srv.id, 'stop', srv.provider)}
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
                    )}
                    <button
                      disabled={srv.status !== 'running'}
                      onClick={() => handleAction(srv.id, 'restart', srv.provider)}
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
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        opacity: srv.status !== 'running' ? 0.5 : 1
                      }}
                    >
                      <RefreshCw size={14} /> Hard Reboot
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
