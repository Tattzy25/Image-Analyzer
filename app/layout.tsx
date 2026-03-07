import type {Metadata} from 'next';
import {Analytics} from '@vercel/analytics/next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Nexus Data Station',
  description: 'Centralized data receiving and sending station with customizable data sheet and visual mapping.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 antialiased selection:bg-black/10 dark:selection:bg-white/10 transition-colors" suppressHydrationWarning>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
