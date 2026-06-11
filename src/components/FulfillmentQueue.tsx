'use client';

import React, { useState } from 'react';
import GlassCard from './GlassCard';
import { Server, Globe, ShieldAlert, Check, RefreshCw } from 'lucide-react';

interface ServerItem {
  id: number;
  user_id: number;
  provider: string;
  instance_id: string;
  vps_plan: string;
  status: string;
}

interface DomainItem {
  id: number;
  user_id: number;
  domain_name: string;
  cost: string;
}

interface SslItem {
  id: number;
  domain_name: string;
  order_id: string;
  product_id: number;
  csr_code: string;
  dcv_method: string;
}

interface FulfillmentQueueProps {
  initialServers: ServerItem[];
  initialDomains: DomainItem[];
  initialSsls: SslItem[];
}

export default function FulfillmentQueue({
  initialServers,
  initialDomains,
  initialSsls
}: FulfillmentQueueProps) {
  const [servers, setServers] = useState<ServerItem[]>(initialServers);
  const [domains, setDomains] = useState<DomainItem[]>(initialDomains);
  const [ssls, setSsls] = useState<SslItem[]>(initialSsls);

  const [ips, setIps] = useState<{ [key: number]: string }>({});
  const [crts, setCrts] = useState<{ [key: number]: string }>({});
  const [passwords, setPasswords] = useState<{ [key: number]: string }>({});
  const [panelUrls, setPanelUrls] = useState<{ [key: number]: string }>({});
  const [panelUsers, setPanelUsers] = useState<{ [key: number]: string }>({});
  const [panelPasses, setPanelPasses] = useState<{ [key: number]: string }>({});
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});

  const handleFulfillVps = async (id: number, instanceId: string) => {
    const ip = ips[id];
    if (!ip || !ip.trim()) {
      alert('Please enter a valid IP address.');
      return;
    }

    const key = `vps-${id}`;
    setLoading(prev => ({ ...prev, [key]: true }));

    try {
      const res = await fetch('/api/admin/fulfill', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          type: 'vps', 
          id, 
          ip_address: ip.trim(),
          root_password: passwords[id]?.trim() || '',
          control_panel_url: panelUrls[id]?.trim() || '',
          control_panel_user: panelUsers[id]?.trim() || '',
          control_panel_pass: panelPasses[id]?.trim() || ''
        })
      });
      const data = await res.json();
      if (data.success) {
        setServers(prev => prev.filter(s => s.id !== id));
        alert('✓ VPS activated successfully!');
      } else {
        alert('Error: ' + data.error);
      }
    } catch (e: any) {
      alert('Network error: ' + e.message);
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const handleFulfillDomain = async (id: number, domainName: string) => {
    const key = `domain-${id}`;
    setLoading(prev => ({ ...prev, [key]: true }));

    try {
      const res = await fetch('/api/admin/fulfill', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'domain', id })
      });
      const data = await res.json();
      if (data.success) {
        setDomains(prev => prev.filter(d => d.id !== id));
        alert(`✓ Domain "${domainName}" marked active!`);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (e: any) {
      alert('Network error: ' + e.message);
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const handleFulfillSsl = async (id: number, domainName: string) => {
    const crt = crts[id];
    if (!crt || !crt.trim()) {
      alert('Please paste the certificate CRT content.');
      return;
    }

    const key = `ssl-${id}`;
    setLoading(prev => ({ ...prev, [key]: true }));

    try {
      const res = await fetch('/api/admin/fulfill', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'ssl', id, certificate_crt: crt.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setSsls(prev => prev.filter(s => s.id !== id));
        alert(`✓ SSL Certificate activated for ${domainName}!`);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (e: any) {
      alert('Network error: ' + e.message);
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const totalPending = domains.length + ssls.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', marginTop: '30px' }}>
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldAlert style={{ color: totalPending > 0 ? '#ef4444' : '#10b981' }} size={24} /> 
          Pending Fulfillment Queue ({totalPending} orders awaiting manual setup)
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          When client purchase actions are in manual mode, they queue up here. Input details and activate to provision them.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '35px' }}>
        <GlassCard glow={domains.length > 0} glowColor="cyan">
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Globe size={18} style={{ color: 'var(--accent)' }} /> Domain Registrations ({domains.length})
          </h3>

          {domains.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '10px 0' }}>No pending domain registrations.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {domains.map(d => (
                <div key={d.id} style={{ padding: '16px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                  <div>
                    <strong style={{ color: 'white', fontSize: '14px' }}>Domain: {d.domain_name}</strong>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Client User ID: {d.user_id} | Paid: ${parseFloat(d.cost || '0').toFixed(2)}
                    </div>
                  </div>

                  <button
                    onClick={() => handleFulfillDomain(d.id, d.domain_name)}
                    disabled={loading[`domain-${d.id}`]}
                    style={{
                      padding: '8px 16px',
                      background: 'rgba(6, 182, 212, 0.15)',
                      border: '1px solid rgba(6, 182, 212, 0.3)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--accent)',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    {loading[`domain-${d.id}`] ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
                    Mark Registered (Active)
                  </button>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* 3. SSL Queue */}
        <GlassCard glow={ssls.length > 0} glowColor="pink">
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🔒</span> SSL Certificates ({ssls.length})
          </h3>

          {ssls.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '10px 0' }}>No pending SSL orders.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {ssls.map(s => (
                <div key={s.id} style={{ padding: '20px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                      <strong style={{ color: 'white', fontSize: '15px' }}>Domain: {s.domain_name}</strong>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        Product ID: {s.product_id} | DCV Method: {s.dcv_method.toUpperCase()} | Temp Order ID: {s.order_id}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleFulfillSsl(s.id, s.domain_name)}
                      disabled={loading[`ssl-${s.id}`]}
                      style={{
                        padding: '8px 16px',
                        background: 'rgba(236, 72, 153, 0.15)',
                        border: '1px solid rgba(236, 72, 153, 0.3)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--secondary)',
                        fontWeight: 600,
                        fontSize: '13px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        alignSelf: 'flex-end'
                      }}
                    >
                      {loading[`ssl-${s.id}`] ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
                      Activate & Deploy SSL
                    </button>
                  </div>

                  {/* CSR Block display */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>CLIENT CSR CODE (Copy this to issue certificate):</label>
                    <textarea
                      readOnly
                      value={s.csr_code}
                      onClick={e => (e.target as any).select()}
                      style={{
                        padding: '10px',
                        background: '#090a0f',
                        border: '1px solid var(--border-glass)',
                        borderRadius: '6px',
                        color: '#a78bfa',
                        fontFamily: 'monospace',
                        fontSize: '11px',
                        height: '100px',
                        resize: 'none',
                        outline: 'none'
                      }}
                    />
                  </div>

                  {/* CRT Input */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>PASTE ISSUED CERTIFICATE (CRT):</label>
                    <textarea
                      placeholder="-----BEGIN CERTIFICATE-----\nMIME-Base64-content...\n-----END CERTIFICATE-----"
                      value={crts[s.id] || ''}
                      onChange={e => setCrts({ ...crts, [s.id]: e.target.value })}
                      style={{
                        padding: '10px',
                        background: '#0a0b12',
                        border: '1px solid var(--border-glass)',
                        borderRadius: '6px',
                        color: 'white',
                        fontFamily: 'monospace',
                        fontSize: '11px',
                        height: '120px',
                        outline: 'none',
                        resize: 'vertical'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

      </div>
    </div>
  );
}
