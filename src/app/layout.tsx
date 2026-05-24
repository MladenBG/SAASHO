import type { Metadata } from 'next';
import '../styles/globals.css';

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
      <body>
        {children}
      </body>
    </html>
  );
}
