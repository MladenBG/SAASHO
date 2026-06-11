'use client';

import React, { useState } from 'react';
import { Cpu, Power, Trash2, RefreshCw } from 'lucide-react';
import Link from 'next/link';

interface ServerItem {
  id: number;
  user_id: number;
  provider: string;
  instance_id: string;
  ip_address: string;
  vps_plan: string;
  status: string;
}

interface AdminServerFleetProps {
  initialServers: ServerItem[];
}

export default function AdminServerFleet({ initialServers }: AdminServerFleetProps) {
  const [servers, setServers] = useState<ServerItem[]>(initialServers);
  const [loading, setLoading] = useState<{ [key: number]: boolean }>({});

  const handleCancelServer = async (srvId: number, instanceId: string, provider: string) => {
    const confirmMsg = `⚠️ WARNING: Are you sure you want to PERMANENTLY CANCEL and TERMINATE VPS "${instanceId}" (Client ID #${srvId})?\n\nThis will terminate the VM on the cloud provider (Hetzner/Vortex) and delete it from the database immediately. This action cannot be undone!`;
    
    if (!confirm(confirmMsg)) return;

    setLoading(prev => ({ ...prev, [srvId]: true }));

    try {
      const res = await fetch('/api/servers', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serverId: srvId, instanceId, provider })
      });
      const data = await res.json();
      if (data.success) {
        setServers(prev => prev.filter(s => s.id !== srvId));
        alert(`✓ Server ${instanceId} terminated successfully!`);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (e: any) {
      alert('Network error: ' + e.message);
    } finally {
      setLoading(prev => ({ ...prev, [srvId]: false }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
          <Cpu size={18} style={{ color: '#ec4899' }} /> Virtual Server Hypervisor Nodes ({servers.length})
        </h3>
        <Link href="/dashboard/hosting" style={{ color: '#ec4899', textDecoration: 'none', fontSize: '13px', fontWeight: 600 }}>Provisioning Console &rarr;</Link>
      </div>

      {servers.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '10px 0' }}>No active VPS server nodes found.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
          {servers.map((srv) => {
            const isVortex = srv.provider === 'vortex';
            const isSrvLoading = loading[srv.id];

            return (
              <div
                key={srv.id}
                style={{
                  padding: '20px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.01)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div 
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '6px',
                        background: isVortex ? 'rgba(6, 182, 212, 0.15)' : 'rgba(236, 72, 153, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isVortex ? '#06b6d4' : '#ec4899',
                        fontWeight: 'bold',
                        fontSize: '11px'
                      }}
                    >
                      {isVortex ? 'VT' : 'NB'}
                    </div>
                    <div>
                      <strong style={{ color: 'white', fontSize: '14px' }}>{srv.instance_id}</strong>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>IP: {srv.ip_address} | Client ID: #{srv.user_id}</div>
                    </div>
                  </div>

                  <span 
                    style={{
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: srv.status === 'running' ? 'rgba(16, 185, 129, 0.1)' : srv.status === 'stopped' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      color: srv.status === 'running' ? '#10b981' : srv.status === 'stopped' ? '#ef4444' : '#f59e0b'
                    }}
                  >
                    {srv.status.toUpperCase()}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#94a3b8', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                  <div>
                    <span style={{ fontWeight: 600 }}>Specs: </span> {srv.vps_plan?.split(' ')[0]}
                  </div>
                  
                  <button
                    onClick={() => handleCancelServer(srv.id, srv.instance_id, srv.provider)}
                    disabled={isSrvLoading}
                    style={{
                      padding: '4px 10px',
                      background: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '4px',
                      color: '#ef4444',
                      fontWeight: 600,
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = 'white'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)'; e.currentTarget.style.color = '#ef4444'; }}
                  >
                    {isSrvLoading ? <RefreshCw size={11} className="animate-spin" /> : <Trash2 size={11} />}
                    Cancel Server
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
