import React from 'react';
import Sidebar from '@/components/Sidebar';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SupportChatWidget from '@/components/SupportChatWidget';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('auth_session');
  
  if (!sessionCookie || !sessionCookie.value) {
    redirect('/login');
  }

  let isAdmin = false;
  try {
    const session = JSON.parse(sessionCookie.value);
    isAdmin = session.role === 'admin';
  } catch (e) {
    redirect('/login');
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-dark, #07080d)' }}>
      {/* Persistent Left Sidebar */}
      <Sidebar isAdmin={isAdmin} />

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

      {/* Live Support Widget for Clients */}
      {!isAdmin && <SupportChatWidget />}
    </div>
  );
}
