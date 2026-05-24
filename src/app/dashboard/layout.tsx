import React from 'react';
import Sidebar from '@/components/Sidebar';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Secure server-side session check
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('auth_session');

  if (!sessionCookie || !sessionCookie.value) {
    redirect('/login');
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-dark, #07080d)' }}>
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
