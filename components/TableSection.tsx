import React, { useRef } from 'react';
import { useDataStore, TableType } from '@/lib/store';
import { DataGrid } from './DataGrid';
import { getUploadUrl } from '@/app/actions/s3';
import { Download, Plus, Settings, Play, Send, Upload, Trash2 } from 'lucide-react';

interface TableSectionProps {
  type: TableType;
  title: string;
  onOpenMapping?: () => void;
}

export function TableSection({ type, title, onOpenMapping }: TableSectionProps) {
  const store = useDataStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSimulatingOut, setIsSimulatingOut] = React.useState(false);

  const columns = type === 'outgoing' ? store.outgoingColumns : store.incomingColumns;
  const rows = type === 'outgoing' ? store.outgoingRows : store.incomingRows;

  const handleExportCSV = () => {
    if (rows.length === 0) return;
    
    // Properly escape header names
    const header = columns.map(c => {
      let name = c.name || '';
      if (name.includes(',') || name.includes('"') || name.includes('\n')) {
        name = `"${name.replace(/"/g, '""')}"`;
      }
      return name;
    }).join(',');

    const csvRows = rows.map(row => {
      return columns.map(col => {
        let val = row[col.id] || '';
        // Convert to string in case it's an object or number
        val = String(val);
        // Escape quotes and wrap in quotes if it contains comma, quote, or newline
        if (val.includes(',') || val.includes('"') || val.includes('\n')) {
          val = `"${val.replace(/"/g, '""')}"`;
        }
        return val;
      }).join(',');
    });
    
    const csv = [header, ...csvRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}_export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    if (rows.length === 0) return;
    const exportData = rows.map(row => {
      const obj: Record<string, any> = {};
      columns.forEach(col => {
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
    a.download = `${type}_export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddColumn = () => {
    const name = prompt('Enter column name:');
    if (name) {
      store.addColumn(type, name);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Ensure required columns exist for image upload
    const requiredCols = [
      { id: 'out-col-0', name: 'Thumbnail', width: 80 },
      { id: 'out-col-1', name: 'ID', width: 100 },
      { id: 'out-col-2', name: 'File Name', width: 200 },
      { id: 'out-col-status', name: 'Status', width: 150 },
      { id: 'out-col-4', name: 'Size', width: 120 },
      { id: 'out-col-image-url', name: 'Image URL', width: 0 }, // Hidden column for S3 URL
    ];

    const currentCols = [...store.outgoingColumns];
    let colsAdded = false;

    requiredCols.forEach(reqCol => {
      // Check if a column with this ID or Name already exists
      if (!currentCols.find(c => c.id === reqCol.id || c.name.toLowerCase() === reqCol.name.toLowerCase())) {
        currentCols.push(reqCol);
        colsAdded = true;
      }
    });

    if (colsAdded) {
      useDataStore.setState({ outgoingColumns: currentCols });
    }

    const statusCol = currentCols.find(c => c.name.toLowerCase() === 'status');
    const statusColId = statusCol ? statusCol.id : 'out-col-status';
    
    const thumbCol = currentCols.find(c => c.name.toLowerCase() === 'thumbnail')?.id || 'out-col-0';
    const idCol = currentCols.find(c => c.name.toLowerCase() === 'id')?.id || 'out-col-1';
    const nameCol = currentCols.find(c => c.name.toLowerCase() === 'file name')?.id || 'out-col-2';
    const sizeCol = currentCols.find(c => c.name.toLowerCase() === 'size')?.id || 'out-col-4';
    const imageUrlCol = currentCols.find(c => c.name.toLowerCase() === 'image url')?.id || 'out-col-image-url';

    // Process files in parallel
    const uploadPromises = Array.from(files).map(async (file) => {
      try {
        const id = Math.floor(Math.random() * 10000).toString();
        const fileName = `${id}-${file.name}`;
        
        // Get signed URL from server action
        const { signedUrl, publicUrl } = await getUploadUrl(fileName, file.type);
        
        // Upload to S3
        const uploadRes = await fetch(signedUrl, {
          method: 'PUT',
          body: file,
          headers: { 'Content-Type': file.type },
        });
        
        if (!uploadRes.ok) {
          throw new Error(`Upload failed: ${uploadRes.status}`);
        }

        // Add row with S3 public URL (for thumbnail and webhook)
        const newRow = {
          [thumbCol]: publicUrl, // Use S3 URL for thumbnail preview
          [imageUrlCol]: publicUrl,
          [idCol]: id,
          [nameCol]: file.name,
          [statusColId]: 'Pending',
          [sizeCol]: `${(file.size / 1024).toFixed(2)} KB`,
        };
        store.addRow('outgoing', newRow);
      } catch (error) {
        console.error('Upload error:', error);
        alert(`Failed to upload ${file.name}: ${error}`);
      }
    });

    await Promise.all(uploadPromises);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSendOut = async () => {
    if (!store.automationUrl) {
      alert('Please enter an automation URL in the top bar first.');
      return;
    }
    setIsSimulatingOut(true);
    await store.processAutomationQueue();
    setIsSimulatingOut(false);
  };

  return (
    <div className="flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
      {/* Header / Toolbar */}
      <div className="flex items-center justify-between p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50">
        <div className="flex items-center gap-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">{title}</h2>
          
          {type === 'outgoing' && (
            <div className="flex items-center gap-2">
              <input 
                type="file" 
                multiple 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-md transition-colors shadow-sm"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Images
              </button>
              <button
                onClick={handleSendOut}
                disabled={isSimulatingOut}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-black dark:bg-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <Send className={`w-3.5 h-3.5 ${isSimulatingOut ? 'animate-bounce' : ''}`} />
                {isSimulatingOut ? 'Processing...' : 'Run Automation'}
              </button>
            </div>
          )}

          {type === 'incoming' && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to clear all ${type} rows?`)) {
                    store.clearRows(type);
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 border border-red-200 dark:border-red-900/50 rounded-md transition-colors shadow-sm"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Data
              </button>
              {onOpenMapping && (
                <button
                  onClick={onOpenMapping}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-md transition-colors shadow-sm"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Mapping
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-1 rounded-lg">
          {type === 'outgoing' && (
            <button
              onClick={() => {
                if (confirm(`Are you sure you want to clear all ${type} rows?`)) {
                  store.clearRows(type);
                }
              }}
              className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-colors"
              title="Clear All Rows"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded transition-colors"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded transition-colors"
            title="Export JSON"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>
          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-700 mx-1" />
          <button
            onClick={() => {
              const newRow: Record<string, any> = {};
              columns.forEach(col => {
                newRow[col.id] = '';
              });
              if (type === 'outgoing') {
                const statusCol = store.outgoingColumns.find(c => c.name.toLowerCase() === 'status');
                const statusColId = statusCol ? statusCol.id : 'out-col-3';
                newRow[statusColId] = 'Pending';
              }
              store.addRow(type, newRow);
            }}
            className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded transition-colors"
            title="Add Row"
          >
            <Plus className="w-3.5 h-3.5" />
            Row
          </button>
          <button
            onClick={handleAddColumn}
            className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded transition-colors"
            title="Add Column"
          >
            <Plus className="w-3.5 h-3.5" />
            Column
          </button>
        </div>
      </div>

      {/* Grid */}
      <DataGrid type={type} />
    </div>
  );
}
