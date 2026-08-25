import type {Metadata, Viewport} from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import PushSubscriber from '@/components/PushSubscriber';

export const metadata: Metadata = {
  title: 'Daily Activity Logger',
  description: 'A private progressive web app (PWA) for logging daily activities.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ActivityLogger'
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover'
};

export const dynamic = 'force-dynamic';

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
