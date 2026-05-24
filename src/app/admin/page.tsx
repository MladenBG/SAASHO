import React from 'react';
import { query } from '@/lib/db';
import GlassCard from '@/components/GlassCard';
import Link from 'next/link';
import AdminChatPanel from '@/components/AdminChatPanel';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { 
  ShieldAlert, 
  MessageSquare, 
  Server, 
  TrendingUp, 
  Globe, 
  Wrench, 
  DollarSign, 
  Users, 
  Cpu, 
  ArrowLeft,
  Activity,
  CheckCircle,
  ExternalLink,
  Lock
} from 'lucide-react';

export const revalidate = 0;

export default async function AdminPortal() {
  // 1. Secure Server-Side Authorization Checks
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('auth_session');

  if (!sessionCookie || !sessionCookie.value) {
    redirect('/login');
  }

  const session = JSON.parse(sessionCookie.value);

  if (session.role !== 'admin') {
    // Render a stunning 403 Access Denied page
    return (
      <div 
        style={{
          minHeight: '100vh',
          background: '#040508',
          backgroundImage: 'radial-gradient(circle at 50% 30%, rgba(239, 68, 68, 0.1) 0%, transparent 50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          fontFamily: "'Outfit', sans-serif"
        }}
      >
        <div style={{ width: '100%', maxWidth: '480px', textAlign: 'center' }}>
          <GlassCard glow glowColor="pink" style={{ padding: '40px' }}>
            <div 
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ef4444',
                margin: '0 auto 20px',
                boxShadow: '0 0 20px rgba(239, 68, 68, 0.2)'
              }}
            >
              <Lock size={30} />
            </div>
            
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'white', marginBottom: '10px' }}>
              403 - Access Denied
            </h1>
            
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6, marginBottom: '30px' }}>
              This portal context is restricted exclusively to system administrators. Your account (`{session.email}`) does not possess active credentials for this scope.
            </p>

            <Link
              href="/dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                color: 'white',
                fontWeight: 600,
                textDecoration: 'none',
                boxShadow: 'var(--shadow-neon)',
                transition: 'var(--transition)'
              }}
            >
              <ArrowLeft size={16} /> Return to Dashboard
            </Link>
          </GlassCard>
        </div>
      </div>
    );
  }
  let websitesCount = 0;
  let domainsCount = 0;
  let serversCount = 0;
  let chatThreadsCount = 0;

  let recentWebsites: any[] = [];
  let recentServers: any[] = [];
  let chatThreads: any[] = [];
  let salesData: any[] = [];

  try {
    // 1. Fetch websites
    const webRes = await query('SELECT * FROM websites ORDER BY id DESC LIMIT 5');
    recentWebsites = webRes.rows;
    websitesCount = webRes.rows.length;

    // 2. Fetch domains
    const domRes = await query('SELECT * FROM domains');
    domainsCount = domRes.rows.length;

    // 3. Fetch servers
    const srvRes = await query('SELECT * FROM servers ORDER BY id DESC');
    recentServers = srvRes.rows;
    serversCount = srvRes.rows.length;

    // 4. Fetch chat threads
    const chatRes = await query(
      `SELECT DISTINCT ON (session_id) session_id, message, sender, created_at 
       FROM support_chats 
       ORDER BY session_id, id DESC`
    );
    chatThreads = chatRes.rows;
    chatThreadsCount = chatRes.rows.length;

    // 5. Fetch sales data
    const salesRes = await query('SELECT * FROM sales ORDER BY id ASC');
    salesData = salesRes.rows;
  } catch (error) {
    console.error('Error fetching admin data:', error);
  }

  // Aggregate stats
  const totalRevenue = salesData.reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0);
  const averageSale = salesData.length > 0 ? totalRevenue / salesData.length : 0;

  return (
    <div 
      style={{ 
        minHeight: '100vh', 
        background: '#040509', 
        backgroundImage: 'radial-gradient(circle at 50% -20%, rgba(139, 92, 246, 0.12) 0%, transparent 60%), radial-gradient(circle at 10% 50%, rgba(236, 72, 153, 0.05) 0%, transparent 40%)',
        color: '#f8fafc',
        padding: '40px 60px',
        fontFamily: "'Outfit', sans-serif"
      }}
    >
      {/* Admin Top Header Navigation bar */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '40px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          paddingBottom: '20px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div 
            style={{ 
              width: '45px', 
              height: '45px', 
              borderRadius: '12px', 
              background: 'linear-gradient(135deg, #ef4444, #f59e0b)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(239, 68, 68, 0.3)'
            }}
          >
            <ShieldAlert size={24} style={{ color: 'white' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>
              WebCraft Admin Portal
            </h1>
            <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
              <span style={{ width: '6px', height: '6px', background: '#ef4444', borderRadius: '50%', boxShadow: '0 0 8px #ef4444', display: 'inline-block' }}></span>
              Secure Central Admin Context
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px' }}>
          <Link
            href="/dashboard"
            style={{
              padding: '12px 24px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#94a3b8',
              fontWeight: 600,
              textDecoration: 'none',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s'
            }}
          >
            <ArrowLeft size={16} /> Reseller Dashboard
          </Link>
          <Link
            href="/"
            style={{
              padding: '12px 24px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              color: 'white',
              fontWeight: 600,
              textDecoration: 'none',
              fontSize: '14px',
              boxShadow: 'var(--shadow-neon)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            SaaS Homepage <ExternalLink size={14} />
          </Link>
        </div>
      </div>

      {/* Stats Counter Rows */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(4, 1fr)', 
          gap: '24px',
          marginBottom: '40px' 
        }}
      >
        <GlassCard glow glowColor="purple" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 600 }}>Websites Hosted</span>
            <Wrench size={20} style={{ color: '#8b5cf6' }} />
          </div>
          <div style={{ fontSize: '36px', fontWeight: 800, color: 'white' }}>{websitesCount}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '12px', color: '#10b981' }}>
            <Activity size={12} /> 100% Core Hypervisor Online
          </div>
        </GlassCard>

        <GlassCard glow glowColor="cyan" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 600 }}>Registered Domains</span>
            <Globe size={20} style={{ color: '#06b6d4' }} />
          </div>
          <div style={{ fontSize: '36px', fontWeight: 800, color: 'white' }}>{domainsCount}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '12px', color: '#10b981' }}>
            <CheckCircle size={12} /> Auto Let's Encrypt SSL Active
          </div>
        </GlassCard>

        <GlassCard glow glowColor="pink" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 600 }}>Virtual VPS Nodes</span>
            <Server size={20} style={{ color: '#ec4899' }} />
          </div>
          <div style={{ fontSize: '36px', fontWeight: 800, color: 'white' }}>{serversCount}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '12px', color: '#94a3b8' }}>
            <Cpu size={12} /> Vortex & Nebula Cloud Wrappers
          </div>
        </GlassCard>

        <GlassCard glow glowColor="purple" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 600 }}>Cumulative Billing</span>
            <DollarSign size={20} style={{ color: '#a78bfa' }} />
          </div>
          <div style={{ fontSize: '36px', fontWeight: 800, color: 'white' }}>${totalRevenue.toFixed(2)}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '12px', color: '#06b6d4' }}>
            <TrendingUp size={12} /> Avg ticket: ${averageSale.toFixed(2)}
          </div>
        </GlassCard>
      </div>

      {/* Main Grid Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: '8fr 4fr', gap: '30px' }}>
        
        {/* Left Side: System Metrics, Deployed Sites & Server Fleet */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Deployed client sites */}
          <GlassCard style={{ padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Activity size={18} style={{ color: '#8b5cf6' }} /> Active Client Deployments
              </h3>
              <span style={{ color: '#94a3b8', fontSize: '12px' }}>Showing latest 5 entries</span>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
                  <th style={{ padding: '12px 10px' }}>Client Website</th>
                  <th style={{ padding: '12px 10px' }}>Niche Template</th>
                  <th style={{ padding: '12px 10px' }}>Subdomain URL</th>
                  <th style={{ padding: '12px 10px' }}>Custom Domain</th>
                  <th style={{ padding: '12px 10px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentWebsites.map((site) => (
                  <tr key={site.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', color: '#cbd5e1' }}>
                    <td style={{ padding: '16px 10px', color: 'white', fontWeight: 600 }}>{site.name}</td>
                    <td style={{ padding: '16px 10px', textTransform: 'capitalize' }}>{site.niche.replace('_', ' ')}</td>
                    <td style={{ padding: '16px 10px', color: '#06b6d4' }}>{site.subdomain}.webcraft.io</td>
                    <td style={{ padding: '16px 10px', color: site.custom_domain ? '#a78bfa' : '#64748b' }}>
                      {site.custom_domain || 'None (subdomain only)'}
                    </td>
                    <td style={{ padding: '16px 10px' }}>
                      <span 
                        style={{
                          padding: '3px 10px',
                          borderRadius: '50px',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: site.status === 'published' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                          color: site.status === 'published' ? '#10b981' : '#f59e0b'
                        }}
                      >
                        {site.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>

          {/* Infrastructure VPS Server Fleet */}
          <GlassCard style={{ padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Cpu size={18} style={{ color: '#ec4899' }} /> Virtual Server Hypervisor Nodes
              </h3>
              <Link href="/dashboard/hosting" style={{ color: '#ec4899', textDecoration: 'none', fontSize: '13px', fontWeight: 600 }}>Provisioning Console &rarr;</Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
              {recentServers.map((srv) => {
                const isVortex = srv.provider === 'vortex';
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
                          <div style={{ fontSize: '11px', color: '#64748b' }}>IP: {srv.ip_address}</div>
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

                    <div style={{ fontSize: '12px', color: '#94a3b8', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                      <span style={{ fontWeight: 600 }}>Specs: </span> {srv.vps_plan}
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Support Chat Queue */}
        <AdminChatPanel />
      </div>
    </div>
  );
}
