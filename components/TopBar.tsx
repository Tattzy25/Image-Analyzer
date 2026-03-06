import React from 'react';
import { useDataStore } from '@/lib/store';
import { Sun, Moon, Link as LinkIcon, Settings } from 'lucide-react';

interface TopBarProps {
  onOpenSettings: () => void;
}

export function TopBar({ onOpenSettings }: TopBarProps) {
  const { automationUrl, setAutomationUrl, theme, toggleTheme } = useDataStore();

  return (
    <div className="sticky top-0 z-40 flex items-center justify-between p-4 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 shrink-0 transition-colors">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-mono font-bold text-xl tracking-tight">
          <div className="w-3 h-3 rounded-full bg-black dark:bg-white animate-pulse" />
          NEXUS
        </div>
        
        <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800 mx-2" />
        
        <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 w-96 transition-colors">
          <LinkIcon className="w-4 h-4 text-zinc-400" />
          <input 
            type="url" 
            value={automationUrl}
            onChange={(e) => setAutomationUrl(e.target.value)}
            placeholder="Automation Webhook URL"
            className="bg-transparent border-none outline-none text-sm text-zinc-700 dark:text-zinc-300 w-full placeholder:text-zinc-400"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onOpenSettings}
          className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
        <button
          onClick={toggleTheme}
          className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
          title="Toggle Theme"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
