import React from 'react';
import { query } from '@/lib/db';
import GlassCard from '@/components/GlassCard';
import Link from 'next/link';
import AdminChatPanel from '@/components/AdminChatPanel';
import ClientManager from '@/components/ClientManager';
import LogoutButton from '@/components/LogoutButton';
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
  const cookieStore = await cookies();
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
                padding: '8px 16px',
                borderRadius: '20px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-glass)',
                color: 'var(--text-secondary)',
                fontWeight: 600,
                textDecoration: 'none',
                transition: 'all 0.2s ease'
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
  let chatThreadsCount = 0;

  let recentWebsites: any[] = [];
  let chatThreads: any[] = [];
  let salesData: any[] = [];
  let clientsData: any[] = [];

  try {
    // Ensure status, country, and town columns exist (dynamic migration)
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active'`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS country VARCHAR(100)`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS town VARCHAR(100)`);
    
    // Backfill seed users if columns were just added
    await query(`UPDATE users SET country = 'Germany', town = 'Berlin', first_name = 'Admin', last_name = 'User' WHERE email = 'admin@test.com' AND (country IS NULL OR first_name IS NULL)`);
    await query(`UPDATE users SET country = 'Serbia', town = 'Novi Sad', first_name = 'Alpha', last_name = 'Client' WHERE email = 'client@test.com' AND (country IS NULL OR first_name IS NULL)`);

    // Fetch all clients (excluding admin) with resource counts
    const clientsRes = await query(`
      SELECT 
        u.id, 
        u.email, 
        u.company_name, 
        u.first_name,
        u.last_name,
        u.country,
        u.town,
        u.role, 
        u.plan, 
        u.status, 
        u.created_at,
        (SELECT COUNT(*) FROM websites w WHERE w.user_id = u.id) as websites_count,
        (SELECT COUNT(*) FROM sales s WHERE s.user_id = u.id AND s.item_type = 'code_package') as servers_count
      FROM users u
      WHERE u.role != 'admin'
      ORDER BY u.id DESC
    `);
    clientsData = clientsRes.rows;

    // 1. Fetch websites
    const webRes = await query('SELECT * FROM websites ORDER BY id DESC LIMIT 5');
    recentWebsites = webRes.rows;
    websitesCount = webRes.rows.length;

    // 3. Fetch chat threads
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
              Melting Host Admin Portal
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
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-glass)',
              color: 'var(--text-secondary)',
              fontWeight: 600,
              textDecoration: 'none',
              fontSize: '14px',
              transition: 'all 0.2s ease'
            }}
          >
            <ArrowLeft size={16} /> Client Dashboard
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
          <LogoutButton variant="admin" />
        </div>
      </div>

      {/* Stats Counter Rows */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(2, 1fr)', 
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
        
        {/* Left Side: System Metrics, Sales Trajectory & Deployed Sites */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Glowing SVG Area Chart */}
          <GlassCard style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={18} style={{ color: 'var(--secondary, #ec4899)' }} /> Sales Trajectory
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '2px' }}>Real-time invoice captures linked directly to billing operations.</p>
              </div>
              <span style={{ padding: '4px 12px', background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.3)', color: '#ec4899', fontSize: '12px', fontWeight: 600, borderRadius: '50px' }}>Weekly Metrics</span>
            </div>

            <div style={{ position: 'relative', width: '100%', height: '240px', marginTop: '15px' }}>
              <svg viewBox="0 0 500 100" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="strokeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
                <line x1="10" y1="10" x2="500" y2="10" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                <line x1="10" y1="40" x2="500" y2="40" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                <line x1="10" y1="70" x2="500" y2="70" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                <line x1="10" y1="100" x2="500" y2="100" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

                <polygon points="10,90 80,75 150,82 220,55 290,65 360,40 430,30 500,10 500,100 10,100" fill="url(#areaGrad)" />
                <polyline points="10,90 80,75 150,82 220,55 290,65 360,40 430,30 500,10" fill="none" stroke="url(#strokeGrad)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                
                <circle cx="500" cy="10" r="5" fill="#ec4899" stroke="white" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 0 6px #ec4899)' }} />
                <circle cx="360" cy="40" r="4" fill="#8b5cf6" style={{ filter: 'drop-shadow(0 0 4px #8b5cf6)' }} />
              </svg>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '11px', marginTop: '10px', padding: '0 10px' }}>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun (Today)</span>
            </div>
          </GlassCard>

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
                  <th style={{ padding: '12px 10px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentWebsites.map((site) => (
                  <tr key={site.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', color: '#cbd5e1' }}>
                    <td style={{ padding: '16px 10px', color: 'white', fontWeight: 600 }}>{site.name}</td>
                    <td style={{ padding: '16px 10px', textTransform: 'capitalize' }}>{site.niche.replace('_', ' ')}</td>
                    <td style={{ padding: '16px 10px', color: '#06b6d4' }}>{site.subdomain}.webcraft.io</td>
                    <td style={{ padding: '16px 10px' }}>
                      <span 
                        style={{
                          display: 'inline-block',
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

        </div>

        {/* Right Side: Support Chat Queue */}
        <AdminChatPanel />
      </div>

      {/* Client Account Management Panel */}
      <ClientManager initialClients={clientsData} />
    </div>
  );
}
