'use client';

import { useState, useEffect } from 'react';
import { TopBar } from '@/components/TopBar';
import { TableSection } from '@/components/TableSection';
import { MappingModal } from '@/components/MappingModal';
import { useDataStore } from '@/lib/store';
import { getNestedValue } from '@/lib/utils';

export default function Page() {
  const [isMappingOpen, setIsMappingOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { mappings, incomingColumns, addRows, clearRows } = useDataStore();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/data');
        if (response.ok) {
          const payloads = await response.json();
          clearRows();
          const processedRows = payloads.map((payload: any, index: number) => {
            const row: any = { id: `payload-${Date.now()}-${index}` };
            // Add timestamp
            row['in-col-2'] = new Date().toISOString(); // Processed At
            // Map data using mappings
            mappings.forEach((mapping) => {
              const value = getNestedValue(payload, mapping.incomingKey);
              row[mapping.columnId] = value ?? '';
            });
            // For unmapped columns, perhaps add raw or skip
            return row;
          });
          addRows(processedRows);
        }
      } catch (error) {
        console.error('Failed to fetch incoming data:', error);
      }
    };

    if (mounted) {
      fetchData();
    }
  }, [mounted, mappings, incomingColumns, clearRows, addRows]);

  if (!mounted) {
    return null; // Prevent hydration mismatch
  }

  return (
    <main className="flex min-h-screen w-full flex-col">
      <TopBar />
      <div className="flex-1 overflow-auto">
        <TableSection
          type="incoming"
          title="Incoming"
          onOpenMapping={() => setIsMappingOpen(true)}
        />
      </div>
      {isMappingOpen && (
        <MappingModal onClose={() => setIsMappingOpen(false)} />
      )}
    </main>
  );
}
