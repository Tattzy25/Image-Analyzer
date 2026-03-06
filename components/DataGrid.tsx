import React, { useState, useEffect } from 'react';
import { useDataStore, Column, TableType } from '@/lib/store';
import { CellModal } from './CellModal';
import { Trash2, GripVertical, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface DataGridProps {
  type: TableType;
}

export function DataGrid({ type }: DataGridProps) {
  const store = useDataStore();
  const columns = type === 'outgoing' ? store.outgoingColumns : store.incomingColumns;
  const rows = type === 'outgoing' ? store.outgoingRows : store.incomingRows;
  
  const [editingCell, setEditingCell] = useState<{ rowId: string, colId: string, value: any } | null>(null);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  const totalPages = Math.ceil(rows.length / rowsPerPage) || 1;
  const paginatedRows = rows.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  // Resizing state
  const [resizingCol, setResizingCol] = useState<string | null>(null);
  const [startX, setStartX] = useState(0);
  const [startWidth, setStartWidth] = useState(0);

  const handleResizeStart = (e: React.MouseEvent, colId: string, currentWidth: number) => {
    e.preventDefault();
    setResizingCol(colId);
    setStartX(e.clientX);
    setStartWidth(currentWidth);
  };

  useEffect(() => {
    if (!resizingCol) return;

    const handleMouseMove = (e: MouseEvent) => {
      const diff = e.clientX - startX;
      store.updateColumnWidth(type, resizingCol, startWidth + diff);
    };

    const handleMouseUp = () => {
      setResizingCol(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingCol, startX, startWidth, store, type]);

  const handleHeaderDoubleClick = (col: Column) => {
    const newName = prompt('Enter new column name:', col.name);
    if (newName && newName.trim() !== '') {
      store.updateColumnName(type, col.id, newName.trim());
    }
  };

  return (
    <div className="flex flex-col relative transition-colors">
      <div className="overflow-x-auto bg-zinc-50 dark:bg-zinc-950">
        <div 
          className="inline-block min-w-full"
          style={{ 
            display: 'grid', 
            gridTemplateColumns: columns.map(c => `${c.width}px`).join(' ') + ' minmax(50px, 1fr)'
          }}
        >
          {/* Headers */}
          <div className="contents">
            {columns.map((col) => (
              <div 
                key={col.id} 
                className="sticky top-0 z-10 bg-zinc-50 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-r border-zinc-200 dark:border-zinc-800 px-4 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center justify-between group select-none transition-colors cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800"
                onClick={() => handleHeaderDoubleClick(col)}
                title="Click to rename column"
              >
                <span className="truncate">{col.name}</span>
                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Remove column "${col.name}"?`)) {
                        store.removeColumn(type, col.id);
                      }
                    }}
                    className="p-1 hover:text-red-500 text-zinc-400 rounded"
                    title="Remove column"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div 
                    className="w-2 h-4 cursor-col-resize ml-1 hover:bg-zinc-300 dark:hover:bg-zinc-600 rounded-full transition-colors flex items-center justify-center"
                    onMouseDown={(e) => handleResizeStart(e, col.id, col.width)}
                  >
                    <GripVertical className="w-2 h-3 text-zinc-400" />
                  </div>
                </div>
              </div>
            ))}
            <div className="sticky top-0 z-10 bg-zinc-50 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800 px-3 py-2" />
          </div>

          {/* Rows */}
          {paginatedRows.map((row) => (
            <div key={row.id} className="contents group">
              {columns.map((col) => {
                const val = row[col.id] || '';
                const isStatus = col.name.toLowerCase() === 'status';
                const isThumbnail = col.name.toLowerCase() === 'thumbnail';
                
                return (
                  <div 
                    key={`${row.id}-${col.id}`}
                    className="border-b border-r border-zinc-100 dark:border-zinc-800/50 px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 truncate hover:bg-zinc-100 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors font-mono flex items-center"
                    onClick={() => !isThumbnail && setEditingCell({ rowId: row.id, colId: col.id, value: val })}
                    title={!isThumbnail ? "Click to edit cell" : ""}
                  >
                    {isStatus ? (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          const nextStatus = val === 'Pending' ? 'Processing...' : 
                                           val === 'Processing...' ? 'Complete' : 
                                           val === 'Complete' ? 'Error' : 'Pending';
                          store.updateCell(type, row.id, col.id, nextStatus);
                        }}
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity ${
                          val === 'Pending' ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-500' :
                          val === 'Processing...' ? 'bg-blue-100 text-blue-800 dark:bg-blue-500/10 dark:text-blue-500' :
                          val === 'Complete' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-500' :
                          val === 'Error' ? 'bg-red-100 text-red-800 dark:bg-red-500/10 dark:text-red-500' :
                          'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}
                      >
                        {val}
                      </button>
                    ) : isThumbnail && val ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={val} alt="thumb" className="w-8 h-8 object-cover rounded border border-zinc-200 dark:border-zinc-700" />
                    ) : (
                      <span className="truncate block w-full">{val}</span>
                    )}
                  </div>
                );
              })}
              <div className="border-b border-zinc-100 dark:border-zinc-800/50 px-3 py-2 flex items-center justify-start opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => store.removeRow(type, row.id)}
                  className="text-zinc-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50 dark:hover:bg-red-500/10"
                  title="Remove row"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          
          {rows.length === 0 && (
            <div className="col-span-full p-8 text-center text-zinc-500 dark:text-zinc-400 text-sm">
              No data available in {type} table.
            </div>
          )}
        </div>
      </div>
      
      {/* Pagination Footer */}
      <div className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-2 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select 
              value={rowsPerPage} 
              onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); }}
              className="bg-transparent border border-zinc-200 dark:border-zinc-700 rounded px-1 py-0.5 outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
          <div>
            {rows.length > 0 ? `${(page - 1) * rowsPerPage + 1}-${Math.min(page * rowsPerPage, rows.length)} of ${rows.length}` : '0 of 0'}
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setPage(1)} 
            disabled={page === 1}
            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-50"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setPage(p => Math.max(1, p - 1))} 
            disabled={page === 1}
            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2">Page {page} of {totalPages}</span>
          <button 
            onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
            disabled={page === totalPages}
            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setPage(totalPages)} 
            disabled={page === totalPages}
            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-50"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {editingCell && (
        <CellModal 
          initialValue={editingCell.value}
          onSave={(val) => {
            store.updateCell(type, editingCell.rowId, editingCell.colId, val);
            setEditingCell(null);
          }}
          onClose={() => setEditingCell(null)}
        />
      )}
    </div>
  );
}
