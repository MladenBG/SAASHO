import React from 'react';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-dark)' }}>
      {/* Persistent Left Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main 
        style={{
          flex: 1,
          marginLeft: '300px', // Matches Sidebar width + gap
          padding: '40px 40px 40px 0',
          minWidth: 0, // Prevents flex shrinking overflow
        }}
      >
        {children}
      </main>
    </div>
  );
}
