'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Wrench, 
  Package,
  Globe, 
  Server, 
  MessageSquare,
  ArrowLeft 
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Website Builder', path: '/dashboard/builder', icon: Wrench },
    { name: 'Code Packages', path: '/dashboard/marketplace', icon: Package },
    { name: 'Domains & SSL', path: '/dashboard/domains', icon: Globe },
    { name: 'Hosting Reseller', path: '/dashboard/hosting', icon: Server },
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
      {/* Brand logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
        <div 
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '14px',
            color: 'white',
          }}
        >
          ⚡
        </div>
        <span 
          style={{ 
            fontSize: '18px', 
            fontWeight: '800', 
            color: 'var(--text-primary)',
          }}
          className="text-gradient"
        >
          WebCraft SaaS
        </span>
      </div>

      {/* Nav Menu items */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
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
      <Link
        href="/"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 16px',
          borderRadius: 'var(--radius-md)',
          color: 'var(--text-secondary)',
          textDecoration: 'none',
          fontSize: '14px',
          transition: 'var(--transition)',
          marginTop: 'auto',
          border: '1px solid transparent',
        }}
      >
        <ArrowLeft size={16} />
        Back to Site
      </Link>
    </aside>
  );
}
