import type { Metadata } from 'next';
import '@/styles/globals.css';
export const metadata: Metadata = {
  title: 'WebCraft SaaS - Builder & Reseller Platform',
  description: 'Deploy premium niche websites, reseller VPS hosting on Vortex/Nebula, and automate SSL domain distribution.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: '#07080d', color: '#f3f4f6', margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  );
}
