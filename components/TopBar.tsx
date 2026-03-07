import React, { useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon, Upload } from 'lucide-react';
import { BulkPasteModal } from './BulkPasteModal';

export function TopBar() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [bulkPasteOpen, setBulkPasteOpen] = useState(false);

  return (
    <div className="sticky top-0 z-40 flex shrink-0 items-center justify-between border-b border-zinc-200 bg-white p-4 transition-colors dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 font-mono text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
          <div className="h-3 w-3 animate-pulse rounded-full bg-black dark:bg-white" />
          Data Hub
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setBulkPasteOpen(true)}
          className="rounded-md p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white focus-visible:dark:ring-offset-zinc-800"
          title="Bulk Paste Data"
          aria-label="Bulk paste CSV/TSV data"
        >
          <Upload className="h-4 w-4" />
        </button>
        <button
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="rounded-md p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white focus-visible:dark:ring-offset-zinc-800"
          title="Toggle Theme"
          aria-label="Toggle dark mode"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>

      <BulkPasteModal
        isOpen={bulkPasteOpen}
        onClose={() => setBulkPasteOpen(false)}
      />
    </div>
  );
}
