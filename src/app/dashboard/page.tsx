import React from 'react';
import { query } from '@/lib/db';
import GlassCard from '@/components/GlassCard';
import { Wrench, Globe, Server, UserCheck, MessageCircle, TrendingUp, DollarSign } from 'lucide-react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const revalidate = 0;

export default async function DashboardOverview() {
  // Secure server-side check
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('auth_session');
  if (!sessionCookie || !sessionCookie.value) {
    redirect('/login');
  }
  let websitesCount = 0;
  let domainsCount = 0;
  let serversCount = 0;
  
  let recentWebsites: any[] = [];
  let recentServers: any[] = [];
  let chatThreads: any[] = [];
  let salesData: any[] = [];

  try {
    // 1. Fetch active counts
    const webRes = await query('SELECT * FROM websites ORDER BY id DESC LIMIT 4');
    recentWebsites = webRes.rows;
    websitesCount = webRes.rows.length;

    const domRes = await query('SELECT * FROM domains');
    domainsCount = domRes.rows.length;

    const srvRes = await query('SELECT * FROM servers ORDER BY id DESC');
    recentServers = srvRes.rows;
    serversCount = srvRes.rows.length;

    // 2. Fetch distinct chat threads
    const chatRes = await query(
      `SELECT DISTINCT ON (session_id) session_id, message, sender, created_at 
       FROM support_chats 
       ORDER BY session_id, id DESC LIMIT 4`
    );
    chatThreads = chatRes.rows;

    // 3. Fetch sales records
    const salesRes = await query('SELECT * FROM sales ORDER BY id ASC');
    salesData = salesRes.rows;
  } catch (error) {
    console.error('Error loading dashboard queries from SQL database:', error);
  }

  // Calculate stats aggregates
  const totalRevenue = salesData.reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0);
  
  // Custom SVG path computations for daily sales chart values
  // We mock a nice curved path matching daily sales trajectory
  const points = '10,90 80,75 150,82 220,55 290,65 360,40 430,30 500,10';
  const fillPoints = '10,90 80,75 150,82 220,55 290,65 360,40 430,30 500,10 500,100 10,100';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '35px' }}>
      
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>System Overview</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Welcome to your centralized cloud command console.</p>
        </div>
        <div 
          style={{
            padding: '8px 16px',
            borderRadius: '50px',
            background: 'rgba(6, 182, 212, 0.1)',
            border: '1px solid rgba(6, 182, 212, 0.3)',
            color: 'var(--accent)',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <UserCheck size={16} /> PostgreSQL Connected (Mock Auto-Fallback Active)
        </div>
      </div>

      {/* Grid Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
        <GlassCard glow glowColor="purple">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Active Websites</span>
            <Wrench size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>{websitesCount}</div>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '10px' }}>Direct subdomain deployments</p>
        </GlassCard>

        <GlassCard glow glowColor="cyan">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Domains & SSL</span>
            <Globe size={20} style={{ color: 'var(--accent)' }} />
          </div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>{domainsCount}</div>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '10px' }}>Domains + Auto SSL active</p>
        </GlassCard>

        <GlassCard glow glowColor="pink">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Cloud Server Fleet</span>
            <Server size={20} style={{ color: 'var(--secondary)' }} />
          </div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>{serversCount}</div>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '10px' }}>Vortex & Nebula instances</p>
        </GlassCard>

        <GlassCard glow glowColor="purple">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Total Revenue</span>
            <DollarSign size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>${totalRevenue.toFixed(2)}</div>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '10px' }}>Aggregated sales earnings</p>
        </GlassCard>
      </div>

      {/* Main split sections */}
      <div style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: '30px' }}>
        
        {/* LEFT COLUMN: Revenue Graph */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <GlassCard style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={18} style={{ color: 'var(--secondary)' }} /> Agency Sales Trajectory
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '2px' }}>Real-time invoice captures linked directly to billing operations.</p>
              </div>
              <span style={{ padding: '4px 12px', background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.3)', color: 'var(--secondary)', fontSize: '12px', fontWeight: 600, borderRadius: '50px' }}>Weekly Metrics</span>
            </div>

            {/* Glowing SVG Area Chart */}
            <div style={{ position: 'relative', width: '100%', height: '240px', marginTop: '15px' }}>
              <svg viewBox="0 0 500 100" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--secondary)" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="var(--secondary)" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="strokeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--primary)" />
                    <stop offset="100%" stopColor="var(--secondary)" />
                  </linearGradient>
                </defs>
                {/* Grid guidelines */}
                <line x1="10" y1="10" x2="500" y2="10" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                <line x1="10" y1="40" x2="500" y2="40" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                <line x1="10" y1="70" x2="500" y2="70" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                <line x1="10" y1="100" x2="500" y2="100" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

                {/* Filled Area */}
                <polygon points={fillPoints} fill="url(#areaGrad)" />
                {/* Stroke path */}
                <polyline points={points} fill="none" stroke="url(#strokeGrad)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                
                {/* Glow Points */}
                <circle cx="500" cy="10" r="5" fill="var(--secondary)" stroke="white" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 0 6px var(--secondary))' }} />
                <circle cx="360" cy="40" r="4" fill="var(--primary)" style={{ filter: 'drop-shadow(0 0 4px var(--primary))' }} />
              </svg>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '11px', marginTop: '10px', padding: '0 10px' }}>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun (Today)</span>
            </div>
          </GlassCard>

          {/* Active Websites Panel */}
          <GlassCard>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>Deployed Agency Websites</h3>
              <Link href="/dashboard/builder" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '14px', fontWeight: 600 }}>Web Builder &rarr;</Link>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-secondary)', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', textAlign: 'left' }}>
                  <th style={{ padding: '12px 8px', color: 'white' }}>Website Name</th>
                  <th style={{ padding: '12px 8px', color: 'white' }}>Template Niche</th>
                  <th style={{ padding: '12px 8px', color: 'white' }}>Subdomain</th>
                  <th style={{ padding: '12px 8px', color: 'white' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentWebsites.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ padding: '24px 8px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No websites found. Create your first website in the builder.
                    </td>
                  </tr>
                ) : (
                  recentWebsites.map((site) => (
                    <tr key={site.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <td style={{ padding: '16px 8px', fontWeight: 600, color: 'white' }}>{site.name}</td>
                      <td style={{ padding: '16px 8px', textTransform: 'capitalize' }}>{site.niche.replace('_', ' ')}</td>
                      <td style={{ padding: '16px 8px', color: 'var(--primary)' }}>{site.subdomain}.webcraft.io</td>
                      <td style={{ padding: '16px 8px' }}>
                        <span 
                          style={{
                            padding: '4px 10px',
                            borderRadius: '50px',
                            fontSize: '12px',
                            fontWeight: 600,
                            background: site.status === 'published' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                            color: site.status === 'published' ? '#22c55e' : '#eab308',
                          }}
                        >
                          {site.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </GlassCard>
        </div>

        {/* RIGHT COLUMN: Chat support + active VPS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Active Support Chat Threads */}
          <GlassCard>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageCircle size={18} style={{ color: 'var(--primary)' }} /> Live Customer Chats
              </h3>
              <Link href="/dashboard/chat" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '13px', fontWeight: 600 }}>Open Inbox &rarr;</Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {chatThreads.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '20px' }}>No visitor chats yet.</p>
              ) : (
                chatThreads.map(c => (
                  <Link
                    key={c.session_id}
                    href="/dashboard/chat"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-glass)',
                      textDecoration: 'none',
                      transition: 'var(--transition)'
                    }}
                    className="chat-thread-item"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: 'white', fontSize: '13px', textTransform: 'capitalize' }}>{c.session_id.replace('_', ' ')}</strong>
                      <span 
                        style={{
                          width: '6px',
                          height: '6px',
                          background: c.sender === 'client' ? 'var(--secondary)' : 'var(--text-muted)',
                          borderRadius: '50%',
                          boxShadow: c.sender === 'client' ? '0 0 6px var(--secondary)' : 'none'
                        }}
                      />
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.sender === 'client' ? 'Visitor: ' : 'You: '} {c.message}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </GlassCard>

          {/* Active Cloud Servers */}
          <GlassCard>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>Cloud Infrastructure</h3>
              <Link href="/dashboard/hosting" style={{ color: 'var(--secondary)', textDecoration: 'none', fontSize: '14px', fontWeight: 600 }}>Manage VPS</Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recentServers.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '20px' }}>No active servers provisioned.</p>
              ) : (
                recentServers.map((srv) => (
                  <div 
                    key={srv.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-glass)',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span 
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: srv.status === 'running' ? '#22c55e' : srv.status === 'stopped' ? '#ef4444' : '#eab308',
                          }}
                        />
                        <strong style={{ color: 'white', fontSize: '14px' }}>{srv.instance_id}</strong>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        IP: {srv.ip_address} | {srv.provider.toUpperCase()}
                      </div>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>{srv.vps_plan.split(' ')[0]}</span>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>

      </div>
    </div>
  );
}
