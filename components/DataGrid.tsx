import React, { useState, useMemo } from 'react';
import { useDataStore, Column, TableType, Row } from '@/lib/store';
import { CellModal } from './CellModal';
import { DataTable, DataTableColumnHeader } from '@/components/ui/data-table';
import { Trash2, MoreHorizontal } from 'lucide-react';

import { ColumnDef, Column } from '@tanstack/react-table';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { Button } from '@/components/ui/button';

interface DataGridProps {}

export function DataGrid({}: DataGridProps) {
  const store = useDataStore();
  const columns = store.incomingColumns;
  const rows = store.incomingRows;

  const [editingCell, setEditingCell] = useState<{
    rowId: string;
    colId: string;
    value: any;
  } | null>(null);

  const tableColumns = useMemo<ColumnDef<Row>[]>(() => {
    const dataColumns = columns.map((col: Column) => {
      const colLower = col.name.toLowerCase();
      let cellRenderer: any;

      if (colLower === 'status') {
        cellRenderer = ({
          row,
        }: {
          row: { getValue: (key: string) => unknown; original: Row };
        }) => {
          const value = row.getValue(col.id) as string;
          const cycleStatus = (e: React.MouseEvent) => {
            e.stopPropagation();
            let nextStatus = 'Received';
            if (value === 'Received') nextStatus = 'Processed';
            else if (value === 'Processed') nextStatus = 'Complete';
            else if (value === 'Complete') nextStatus = 'Error';
            else if (value === 'Error') nextStatus = 'Received';
            store.updateCell(row.original.id, col.id, nextStatus);
          };

          return (
            <button
              onClick={cycleStatus}
              className={`inline-flex cursor-pointer items-center rounded px-2 py-0.5 text-xs font-medium transition-opacity hover:opacity-80 ${
                value === 'Received'
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-500'
                  : value === 'Processed'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-500/10 dark:text-blue-500'
                    : value === 'Complete'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-500'
                      : value === 'Error'
                        ? 'bg-red-100 text-red-800 dark:bg-red-500/10 dark:text-red-500'
                        : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400'
              }`}
            >
              {value || 'Received'}
            </button>
          );
        };
      } else {
        cellRenderer = ({
          row,
        }: {
          row: { getValue: (key: string) => unknown; original: Row };
        }) => {
          const value = row.getValue(col.id);
          const handleEdit = (e: React.MouseEvent) => {
            e.stopPropagation();
            setEditingCell({
              rowId: row.original.id,
              colId: col.id,
              value,
            });
          };
          return (
            <span
              className="block w-full cursor-pointer truncate hover:underline"
              onClick={handleEdit}
              title="Click to edit"
            >
              {String(value) || ''}
            </span>
          );
        };
      }

      return {
        accessorKey: col.id,
        header: ({ column }: { column: Column<Row, unknown> }) => (
          <DataTableColumnHeader column={column} title={col.name} />
        ),
        cell: cellRenderer,
        size: col.width,
        enableHiding: colLower !== 'status', // Don't hide important columns
      };
    });

    const actionsColumn: ColumnDef<Row> = {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100"
              >
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => store.removeRow(row.original.id)}
                className="focus:bg-destructive focus:text-destructive-foreground cursor-pointer"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete row
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      size: 80,
      enableSorting: false,
      enableHiding: false,
    };

    return [...dataColumns, actionsColumn];
  }, [columns, store, setEditingCell]);

  return (
    <div className="relative flex flex-col transition-colors">
      <DataTable columns={tableColumns} data={rows} />
      {editingCell && (
        <CellModal
          initialValue={editingCell.value}
          onSave={(val) => {
            store.updateCell(editingCell.rowId, editingCell.colId, val);
            setEditingCell(null);
          }}
          onClose={() => setEditingCell(null)}
        />
      )}
    </div>
  );
}
