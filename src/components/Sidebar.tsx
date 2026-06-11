'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from './LogoutButton';
import { 
  LayoutDashboard, 
  Wrench, 
  Package,
  Globe, 
  Server, 
  MessageSquare,
  ArrowLeft,
  ShieldAlert
} from 'lucide-react';
import MeltingLogo from './MeltingLogo';

interface SidebarProps {
  isAdmin?: boolean;
}

export default function Sidebar({ isAdmin = false }: SidebarProps) {
  const pathname = usePathname();
  const [backHover, setBackHover] = useState(false);

  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Website Builder', path: '/dashboard/builder', icon: Wrench },
    { name: 'Code Packages', path: '/dashboard/marketplace', icon: Package },
    { name: 'Domains & SSL', path: '/dashboard/domains', icon: Globe },
    { name: 'Cloud Hosting', path: '/dashboard/hosting', icon: Server },
    { name: 'Support Inbox', path: '/dashboard/chat', icon: MessageSquare },
  ];

  return (
    <aside 
      style={{
        width: '260px',
        height: 'calc(100vh - 40px)',
        position: 'fixed',
        top: '20px',
        left: '20px',
        display: 'flex',
        flexDirection: 'column',
        padding: '30px 20px',
        zIndex: 900,
      }}
      className="glass-panel"
    >
      {/* Brand area */}
      <div 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px', 
          padding: '10px 14px', 
          marginBottom: '20px', 
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)' 
        }}
      >
        <MeltingLogo size={32} />
        <span 
          style={{ 
            fontSize: '18px', 
            fontWeight: '800', 
            color: 'var(--text-primary)',
          }}
          className="text-gradient"
        >
          Melting Host
        </span>
      </div>

      {/* Nav Menu items */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {isAdmin && (
          <Link
            href="/admin"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              color: 'white',
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(245, 158, 11, 0.15))',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '15px',
              transition: 'var(--transition)',
              marginBottom: '10px',
              boxShadow: '0 0 15px rgba(239, 68, 68, 0.15)'
            }}
          >
            <ShieldAlert size={18} style={{ color: '#ef4444' }} />
            ADMIN PORTAL
          </Link>
        )}
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;

          return (
            <Link
              key={item.path}
              href={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                color: isActive ? 'white' : 'var(--text-secondary)',
                background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                border: isActive ? '1px solid rgba(139, 92, 246, 0.3)' : '1px solid transparent',
                textDecoration: 'none',
                fontWeight: 500,
                fontSize: '15px',
                transition: 'var(--transition)',
              }}
            >
              <Icon size={18} style={{ color: isActive ? 'var(--primary)' : 'var(--text-muted)' }} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer item: Back to website */}
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <Link
          href="/"
          onMouseEnter={() => setBackHover(true)}
          onMouseLeave={() => setBackHover(false)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            color: backHover ? 'var(--primary)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontSize: '14px',
            transition: 'all 0.2s ease',
            background: backHover ? 'rgba(139, 92, 246, 0.05)' : 'transparent',
            border: '1px solid transparent',
          }}
        >
          <ArrowLeft size={16} />
          Back to Site
        </Link>
        <LogoutButton variant="sidebar" />
      </div>
    </aside>
  );
}
