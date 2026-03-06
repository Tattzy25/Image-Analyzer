'use client';

import { useState, useEffect } from 'react';
import { TopBar } from '@/components/TopBar';
import { TableSection } from '@/components/TableSection';
import { MappingModal } from '@/components/MappingModal';
import { SettingsModal } from '@/components/SettingsModal';
import { useDataStore } from '@/lib/store';

export default function Page() {
  const [isMappingOpen, setIsMappingOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const theme = useDataStore((state) => state.theme);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    
    // Apply theme on initial load
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  if (!mounted) {
    return null; // Prevent hydration mismatch due to zustand persist
  }

  return (
    <main className="flex flex-col min-h-screen w-full bg-zinc-50 dark:bg-zinc-950 transition-colors">
      <TopBar onOpenSettings={() => setIsSettingsOpen(true)} />
      <div className="flex flex-col gap-8 p-4">
        <div className="w-full">
          <TableSection type="outgoing" title="Outgoing" />
        </div>
        <div className="w-full">
          <TableSection type="incoming" title="Incoming" onOpenMapping={() => setIsMappingOpen(true)} />
        </div>
      </div>
      {isMappingOpen && <MappingModal onClose={() => setIsMappingOpen(false)} />}
      {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} />}
    </main>
  );
}
