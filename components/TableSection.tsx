import React, { useRef } from 'react';
import { useDataStore, TableType } from '@/lib/store';
import { DataGrid } from './DataGrid';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  Download,
  Plus,
  Settings,
  Play,
  Send,
  Upload,
  Trash2,
} from 'lucide-react';

interface TableSectionProps {
  title: string;
  onOpenMapping?: () => void;
}

export function TableSection({ title, onOpenMapping }: TableSectionProps) {
  const store = useDataStore();
  const columns = store.incomingColumns;
  const rows = store.incomingRows;

  const handleExportCSV = () => {
    if (rows.length === 0) return;

    // Properly escape header names
    const header = columns
      .map((c) => {
        let name = c.name || '';
        if (name.includes(',') || name.includes('"') || name.includes('\n')) {
          name = `"${name.replace(/"/g, '""')}"`;
        }
        return name;
      })
      .join(',');

    const csvRows = rows.map((row) => {
      return columns
        .map((col) => {
          let val = row[col.id] || '';
          // Convert to string in case it's an object or number
          val = String(val);
          // Escape quotes and wrap in quotes if it contains comma, quote, or newline
          if (val.includes(',') || val.includes('"') || val.includes('\n')) {
            val = `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        })
        .join(',');
    });

    const csv = [header, ...csvRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incoming_export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    if (rows.length === 0) return;
    const exportData = rows.map((row) => {
      const obj: Record<string, any> = {};
      columns.forEach((col) => {
        // Try to parse JSON strings back to objects for cleaner export
        let val = row[col.id];
        if (typeof val === 'string') {
          try {
            const parsed = JSON.parse(val);
            if (typeof parsed === 'object' && parsed !== null) {
              val = parsed;
            }
          } catch (e) {
            // Not JSON, keep as string
          }
        }
        obj[col.name] = val;
      });
      return obj;
    });
    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incoming_export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddColumn = () => {
    const name = prompt('Enter column name:');
    if (name) {
      store.addColumn(name);
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {/* Header / Toolbar */}
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex items-center gap-4">
          <h2 className="text-sm font-semibold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
            {title}
          </h2>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                if (confirm(`Are you sure you want to clear all rows?`)) {
                  store.clearRows();
                }
              }}
              variant="destructive"
              size="sm"
              className="flex items-center gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Data
            </Button>
            {onOpenMapping && (
              <Button
                onClick={onOpenMapping}
                variant="outline"
                size="sm"
                className="flex items-center gap-1.5"
              >
                <Settings className="h-3.5 w-3.5" />
                Mapping
              </Button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
          <Button
            onClick={handleExportCSV}
            variant="ghost"
            size="sm"
            className="flex h-auto items-center gap-1.5 p-1"
            title="Export CSV"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </Button>
          <Button
            onClick={handleExportJSON}
            variant="ghost"
            size="sm"
            className="flex h-auto items-center gap-1.5 p-1"
            title="Export JSON"
          >
            <Download className="h-3.5 w-3.5" />
            JSON
          </Button>
          <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-700" />
          <Button
            onClick={() => {
              const newRow: Record<string, any> = {};
              columns.forEach((col) => {
                newRow[col.id] = '';
              });
              store.addRow(newRow);
            }}
            variant="ghost"
            size="sm"
            className="flex h-auto items-center gap-1.5 p-1"
            title="Add Row"
          >
            <Plus className="h-3.5 w-3.5" />
            Row
          </Button>
          <Button
            onClick={handleAddColumn}
            variant="ghost"
            size="sm"
            className="flex h-auto items-center gap-1.5 p-1"
            title="Add Column"
          >
            <Plus className="h-3.5 w-3.5" />
            Column
          </Button>
        </div>
      </div>

      {/* Grid */}
      <DataGrid />
    </div>
  );
}
