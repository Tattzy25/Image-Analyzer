import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/theme-provider';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Data Hub',
  description:
    'Centralized data receiving station with customizable data sheet and visual mapping.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white text-zinc-900 antialiased transition-colors selection:bg-black/10 dark:bg-zinc-950 dark:text-zinc-100 dark:selection:bg-white/10">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
