'use client';

import React, { useState } from 'react';
import GlassCard from './GlassCard';
import { Users, ShieldAlert, Trash2, CheckCircle2, AlertOctagon, RefreshCw } from 'lucide-react';

interface ClientItem {
  id: number;
  email: string;
  company_name: string;
  first_name?: string;
  last_name?: string;
  country?: string;
  town?: string;
  role: string;
  plan: string;
  status: string;
  websites_count: string | number;
  servers_count: string | number;
  domains_count: string | number;
  created_at: string;
}

interface ClientManagerProps {
  initialClients: ClientItem[];
}

export default function ClientManager({ initialClients }: ClientManagerProps) {
  const [clients, setClients] = useState<ClientItem[]>(initialClients);
  const [loading, setLoading] = useState<{ [key: number]: boolean }>({});

  const handleToggleSuspend = async (userId: number, currentStatus: string) => {
    const nextStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    const confirmMsg = currentStatus === 'suspended'
      ? `Are you sure you want to unsuspend Client ID #${userId}? They will regain access to their dashboard.`
      : `Are you sure you want to suspend Client ID #${userId}? They will be blocked from logging in immediately.`;

    if (!confirm(confirmMsg)) return;

    setLoading(prev => ({ ...prev, [userId]: true }));

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status: nextStatus })
      });
      const data = await res.json();
      if (data.success) {
        setClients(prev => prev.map(c => c.id === userId ? { ...c, status: nextStatus } : c));
        alert(`✓ Account status updated successfully to: ${nextStatus.toUpperCase()}`);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (e: any) {
      alert('Network error: ' + e.message);
    } finally {
      setLoading(prev => ({ ...prev, [userId]: false }));
    }
  };

  const handleDeleteClient = async (userId: number, email: string) => {
    const confirmMsg = `⚠️ WARNING: Are you sure you want to PERMANENTLY DELETE Client ID #${userId} (${email})?\n\nThis will permanently delete their account and ALL associated websites, domains, and servers. This action CANNOT be undone!`;
    if (!confirm(confirmMsg)) return;

    setLoading(prev => ({ ...prev, [userId]: true }));

    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      const data = await res.json();
      if (data.success) {
        setClients(prev => prev.filter(c => c.id !== userId));
        alert('✓ Client profile and all associated resources deleted.');
      } else {
        alert('Error: ' + data.error);
      }
    } catch (e: any) {
      alert('Network error: ' + e.message);
    } finally {
      setLoading(prev => ({ ...prev, [userId]: false }));
    }
  };

  return (
    <GlassCard glow={clients.some(c => c.status === 'suspended')} glowColor="pink" style={{ padding: '30px', marginTop: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
            <Users size={20} style={{ color: 'var(--primary)' }} /> Client Account Manager
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '4px 0 0 0' }}>
            Manage registered clients, track resource allocations, toggle suspension, or terminate profiles.
          </p>
        </div>
        <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', padding: '4px 10px', borderRadius: '20px', color: 'var(--text-secondary)' }}>
          Total Registered Clients: <strong>{clients.length}</strong>
        </span>
      </div>

      {clients.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '20px 0' }}>No registered client accounts found.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '12px 10px' }}>CLIENT ID</th>
                <th style={{ padding: '12px 10px' }}>EMAIL ADDRESS</th>
                <th style={{ padding: '12px 10px' }}>COMPANY</th>
                <th style={{ padding: '12px 10px' }}>ACTIVE RESOURCES</th>
                <th style={{ padding: '12px 10px' }}>STATUS</th>
                <th style={{ padding: '12px 10px', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {clients.map(c => {
                const isSuspended = c.status === 'suspended';
                const isUserLoading = loading[c.id];

                return (
                  <tr 
                    key={c.id} 
                    style={{ 
                      borderBottom: '1px solid rgba(255,255,255,0.02)', 
                      color: isSuspended ? 'var(--text-muted)' : 'var(--text-primary)',
                      background: isSuspended ? 'rgba(239, 68, 68, 0.02)' : 'transparent'
                    }}
                  >
                    {/* Client ID */}
                    <td style={{ padding: '16px 10px', fontWeight: 700, color: isSuspended ? '#ef4444' : '#8b5cf6' }}>
                      #{c.id}
                    </td>

                    {/* Email */}
                    <td style={{ padding: '16px 10px' }}>
                      <div style={{ fontWeight: 600, color: 'white' }}>{c.email}</div>
                      {(c.first_name || c.last_name) && (
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          👤 {c.first_name} {c.last_name}
                        </div>
                      )}
                      {c.role === 'admin' && (
                        <span style={{ display: 'inline-block', marginTop: '4px', fontSize: '9px', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>
                          ADMIN
                        </span>
                      )}
                    </td>

                    {/* Company */}
                    <td style={{ padding: '16px 10px', color: 'var(--text-secondary)' }}>
                      <div style={{ color: 'white', fontWeight: 600 }}>{c.company_name || 'N/A'}</div>
                      {(c.town || c.country) && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          📍 {c.town}{c.town && c.country ? ', ' : ''}{c.country}
                        </div>
                      )}
                    </td>

                    {/* Resources Count */}
                    <td style={{ padding: '16px 10px', fontSize: '13px' }}>
                      <span style={{ color: 'white', fontWeight: 600 }}>{c.websites_count}</span> <span style={{ color: 'var(--text-muted)' }}>sites</span>
                      <span style={{ margin: '0 6px', color: 'rgba(255,255,255,0.1)' }}>|</span>
                      <span style={{ color: '#ec4899', fontWeight: 600 }}>{c.servers_count}</span> <span style={{ color: 'var(--text-muted)' }}>vps</span>
                      <span style={{ margin: '0 6px', color: 'rgba(255,255,255,0.1)' }}>|</span>
                      <span style={{ color: '#06b6d4', fontWeight: 600 }}>{c.domains_count}</span> <span style={{ color: 'var(--text-muted)' }}>domains</span>
                    </td>

                    {/* Status Badge */}
                    <td style={{ padding: '16px 10px' }}>
                      <span 
                        style={{
                          padding: '3px 8px',
                          borderRadius: '50px',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: isSuspended ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)',
                          color: isSuspended ? '#ef4444' : '#22c55e',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        {isSuspended ? <AlertOctagon size={11} /> : <CheckCircle2 size={11} />}
                        {c.status.toUpperCase()}
                      </span>
                    </td>

                    {/* Actions buttons */}
                    <td style={{ padding: '16px 10px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        {/* Suspend Toggle button */}
                        <button
                          onClick={() => handleToggleSuspend(c.id, c.status)}
                          disabled={isUserLoading}
                          style={{
                            padding: '6px 12px',
                            background: isSuspended ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            border: isSuspended ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: 'var(--radius-sm)',
                            color: isSuspended ? '#22c55e' : '#ef4444',
                            fontWeight: 600,
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            opacity: isUserLoading ? 0.5 : 1
                          }}
                        >
                          {isUserLoading ? <RefreshCw size={12} className="animate-spin" /> : null}
                          {isSuspended ? 'Unsuspend' : 'Suspend'}
                        </button>

                        {/* Delete Client button */}
                        <button
                          onClick={() => handleDeleteClient(c.id, c.email)}
                          disabled={isUserLoading}
                          style={{
                            padding: '6px 10px',
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px solid var(--border-glass)',
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--text-muted)',
                            fontWeight: 600,
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s',
                            opacity: isUserLoading ? 0.5 : 1
                          }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.color = '#ef4444'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-glass)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </GlassCard>
  );
}
