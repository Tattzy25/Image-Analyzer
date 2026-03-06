import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Column = { id: string; name: string; width: number; };
export type Row = { id: string; [key: string]: any; };
export type Mapping = { id: string; incomingKey: string; columnId: string; };
export type Header = { id: string; key: string; value: string; };
export type TableType = 'outgoing' | 'incoming';

type DataStore = {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  // Connection config
  automationUrl: string;
  setAutomationUrl: (url: string) => void;
  connectionMode: 'webhook' | 'api';
  setConnectionMode: (mode: 'webhook' | 'api') => void;
  
  headers: Header[];
  addHeader: () => void;
  updateHeader: (id: string, key: string, value: string) => void;
  removeHeader: (id: string) => void;
  
  apiKeyHeader: string;
  setApiKeyHeader: (val: string) => void;
  apiKeyValue: string;
  setApiKeyValue: (val: string) => void;
  
  outgoingColumns: Column[];
  outgoingRows: Row[];
  incomingColumns: Column[];
  incomingRows: Row[];
  mappings: Mapping[];
  
  addColumn: (type: TableType, name: string) => void;
  updateColumnName: (type: TableType, id: string, name: string) => void;
  updateColumnWidth: (type: TableType, id: string, width: number) => void;
  removeColumn: (type: TableType, id: string) => void;
  
  addRow: (type: TableType, data: Omit<Row, 'id'>) => void;
  addRows: (type: TableType, dataArray: Omit<Row, 'id'>[]) => void;
  updateCell: (type: TableType, rowId: string, columnId: string, value: any) => void;
  removeRow: (type: TableType, id: string) => void;
  
  addMapping: (incomingKey: string, columnId: string) => void;
  updateMapping: (id: string, incomingKey: string, columnId: string) => void;
  removeMapping: (id: string) => void;
  
  clearRows: (type: TableType) => void;
  updateOutgoingFromJSON: (jsonString: string) => void;
  processAutomationQueue: () => Promise<void>;
};

export const useDataStore = create<DataStore>()(
  persist(
    (set, get) => ({
      theme: 'light',
      toggleTheme: () => set((state) => {
        const newTheme = state.theme === 'light' ? 'dark' : 'light';
        if (typeof document !== 'undefined') {
          if (newTheme === 'dark') document.documentElement.classList.add('dark');
          else document.documentElement.classList.remove('dark');
        }
        return { theme: newTheme };
      }),
      automationUrl: '',
      setAutomationUrl: (url) => set({ automationUrl: url }),
      connectionMode: 'webhook',
      setConnectionMode: (mode) => set({ connectionMode: mode }),
      
      headers: [{ id: 'hdr-1', key: 'Content-Type', value: 'application/json' }],
      addHeader: () => set((state) => ({ headers: [...state.headers, { id: `hdr-${Date.now()}`, key: '', value: '' }] })),
      updateHeader: (id, key, value) => set((state) => ({
        headers: state.headers.map(h => h.id === id ? { ...h, key, value } : h)
      })),
      removeHeader: (id) => set((state) => ({ headers: state.headers.filter(h => h.id !== id) })),
      
      apiKeyHeader: 'Authorization',
      setApiKeyHeader: (val) => set({ apiKeyHeader: val }),
      apiKeyValue: '',
      setApiKeyValue: (val) => set({ apiKeyValue: val }),
      
      outgoingColumns: [
        { id: 'out-col-0', name: 'Thumbnail', width: 80 },
        { id: 'out-col-1', name: 'ID', width: 100 },
        { id: 'out-col-2', name: 'File Name', width: 200 },
        { id: 'out-col-3', name: 'Status', width: 150 },
        { id: 'out-col-4', name: 'Size', width: 120 },
      ],
      outgoingRows: [],
      
      incomingColumns: [
        { id: 'in-col-1', name: 'ID', width: 100 },
        { id: 'in-col-2', name: 'Processed At', width: 200 },
        { id: 'in-col-3', name: 'Result Data', width: 400 },
      ],
      incomingRows: [],
      
      mappings: [
        { id: 'map-1', incomingKey: 'id', columnId: 'in-col-1' },
      ],
      
      addColumn: (type, name) => set((state) => {
        const key = type === 'outgoing' ? 'outgoingColumns' : 'incomingColumns';
        return { [key]: [...state[key], { id: `${type}-col-${Date.now()}`, name, width: 200 }] };
      }),
      updateColumnName: (type, id, name) => set((state) => {
        const key = type === 'outgoing' ? 'outgoingColumns' : 'incomingColumns';
        return { [key]: state[key].map(c => c.id === id ? { ...c, name } : c) };
      }),
      updateColumnWidth: (type, id, width) => set((state) => {
        const key = type === 'outgoing' ? 'outgoingColumns' : 'incomingColumns';
        return { [key]: state[key].map(c => c.id === id ? { ...c, width: Math.max(50, width) } : c) };
      }),
      removeColumn: (type, id) => set((state) => {
        const key = type === 'outgoing' ? 'outgoingColumns' : 'incomingColumns';
        const updates: any = { [key]: state[key].filter(c => c.id !== id) };
        if (type === 'incoming') updates.mappings = state.mappings.filter(m => m.columnId !== id);
        return updates;
      }),
      
      addRow: (type, data) => set((state) => {
        const key = type === 'outgoing' ? 'outgoingRows' : 'incomingRows';
        return { [key]: [...state[key], { id: `${type}-row-${Date.now()}`, ...data }] };
      }),
      addRows: (type, dataArray) => set((state) => {
        const key = type === 'outgoing' ? 'outgoingRows' : 'incomingRows';
        const newRows = dataArray.map((data, index) => ({ id: `${type}-row-${Date.now()}-${index}`, ...data }));
        return { [key]: [...state[key], ...newRows] };
      }),
      updateCell: (type, rowId, columnId, value) => set((state) => {
        const key = type === 'outgoing' ? 'outgoingRows' : 'incomingRows';
        return { [key]: state[key].map(r => r.id === rowId ? { ...r, [columnId]: value } : r) };
      }),
      removeRow: (type, id) => set((state) => {
        const key = type === 'outgoing' ? 'outgoingRows' : 'incomingRows';
        return { [key]: state[key].filter(r => r.id !== id) };
      }),
      clearRows: (type) => set((state) => {
        const key = type === 'outgoing' ? 'outgoingRows' : 'incomingRows';
        return { [key]: [] };
      }),
      
      addMapping: (incomingKey, columnId) => set((state) => ({ mappings: [...state.mappings, { id: `map-${Date.now()}`, incomingKey, columnId }] })),
      updateMapping: (id, incomingKey, columnId) => set((state) => ({ mappings: state.mappings.map(m => m.id === id ? { ...m, incomingKey, columnId } : m) })),
      removeMapping: (id) => set((state) => ({ mappings: state.mappings.filter(m => m.id !== id) })),
      
      updateOutgoingFromJSON: (jsonString: string) => {
        try {
          const parsed = JSON.parse(jsonString);
          if (typeof parsed !== 'object' || parsed === null) return;
          
          const state = get();
          const newColumns: Column[] = [];
          const newRowData: Record<string, any> = {};
          
          Object.keys(parsed).forEach((key, index) => {
            // Try to find existing column with this name
            const existingCol = state.outgoingColumns.find(c => c.name === key);
            const colId = existingCol ? existingCol.id : `out-col-json-${Date.now()}-${index}`;
            
            if (!existingCol) {
              newColumns.push({ id: colId, name: key, width: 150 });
            } else {
              newColumns.push(existingCol);
            }
            
            newRowData[colId] = typeof parsed[key] === 'object' ? JSON.stringify(parsed[key]) : String(parsed[key]);
          });

          // Ensure Status column exists
          let statusCol = newColumns.find(c => c.name.toLowerCase() === 'status');
          if (!statusCol) {
            statusCol = state.outgoingColumns.find(c => c.name.toLowerCase() === 'status') || { id: `out-col-status-${Date.now()}`, name: 'Status', width: 150 };
            newColumns.push(statusCol);
          }
          newRowData[statusCol.id] = 'Pending';
          
          set({ 
            outgoingColumns: newColumns,
            outgoingRows: state.outgoingRows.length > 0 
              ? state.outgoingRows.map((r, i) => i === 0 ? { ...r, ...newRowData } : r)
              : [{ id: `outgoing-row-${Date.now()}`, ...newRowData }]
          });
        } catch (e) {
          console.error("Failed to parse JSON for updating outgoing data", e);
        }
      },
      
      processAutomationQueue: async () => {
        const state = get();
        
        // Find the status column dynamically
        const statusCol = state.outgoingColumns.find(c => c.name.toLowerCase() === 'status');
        const statusColId = statusCol ? statusCol.id : 'out-col-3'; // fallback
        
        // Check if the column actually exists in the current columns
        const hasStatusCol = state.outgoingColumns.some(c => c.id === statusColId);
        if (!hasStatusCol) {
          alert("A 'Status' column is required to run the automation. Please add a column named 'Status'.");
          return;
        }

        const pendingRows = state.outgoingRows.filter(r => r[statusColId] === 'Pending' || !r[statusColId]);
        
        if (!state.automationUrl) {
          alert("Please set an automation URL in the settings modal.");
          return;
        }

        for (const row of pendingRows) {
          set((s) => ({ outgoingRows: s.outgoingRows.map(r => r.id === row.id ? { ...r, [statusColId]: 'Processing...' } : r) }));
          
          try {
            const reqHeaders: Record<string, string> = {};
            state.headers.forEach(h => { if (h.key.trim()) reqHeaders[h.key.trim()] = h.value; });
            
            if (state.apiKeyHeader.trim() && state.apiKeyValue.trim()) {
              let val = state.apiKeyValue.trim();
              if (state.apiKeyHeader.toLowerCase() === 'authorization' && !val.toLowerCase().startsWith('bearer ')) {
                val = `Bearer ${val}`;
              }
              reqHeaders[state.apiKeyHeader.trim()] = val;
            }

            // Minimal payload: only ID and image_url from S3 (using Thumbnail column for full image URL)
            const idCol = state.outgoingColumns.find(c => c.name.toLowerCase() === 'id');
            if (!idCol) {
              throw new Error("ID column is required for automation.");
            }
            const idValue = row[idCol.id];
            if (!idValue) {
              throw new Error("Row must have an ID value.");
            }

            const imageUrlCol = state.outgoingColumns.find(c => c.name.toLowerCase() === 'thumbnail');
            if (!imageUrlCol) {
              throw new Error("Thumbnail column is required for automation (stores full image URL).");
            }
            const imageUrl = row[imageUrlCol.id];
            if (!imageUrl) {
              throw new Error("Row must have an image URL in Thumbnail column.");
            }

            const minimalPayload = {
              id: idValue,
              image_url: imageUrl
            };

            const res = await fetch('/api/proxy', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                url: state.automationUrl, 
                headers: reqHeaders, 
                body: minimalPayload 
              })
            });

            const result = await res.json();

            const { mappings, addRow } = get();
            const rowData: Omit<Row, 'id'> = {};
            const responseData = result.data || {};
            
            const getNestedValue = (obj: any, path: string) => path.split('.').reduce((acc, part) => acc && acc[part], obj);

            mappings.forEach(m => {
              const val = getNestedValue(responseData, m.incomingKey);
              if (val !== undefined) {
                rowData[m.columnId] = typeof val === 'object' ? JSON.stringify(val) : String(val);
              }
            });

            // Always add a row to show the response came back
            addRow('incoming', rowData);

            // Mark outgoing row complete only AFTER response has been handled
            set((s) => ({ outgoingRows: s.outgoingRows.map(r => r.id === row.id ? { ...r, [statusColId]: 'Complete' } : r) }));
          } catch (err) {
            console.error(err);
            set((s) => ({ outgoingRows: s.outgoingRows.map(r => r.id === row.id ? { ...r, [statusColId]: 'Error' } : r) }));
          }
        }
      }
    }),
    {
      name: 'nexus-data-storage',
      partialize: (state) => ({
        theme: state.theme,
        automationUrl: state.automationUrl,
        connectionMode: state.connectionMode,
        headers: state.headers,
        apiKeyHeader: state.apiKeyHeader,
        apiKeyValue: state.apiKeyValue,
        outgoingColumns: state.outgoingColumns,
        incomingColumns: state.incomingColumns,
        mappings: state.mappings,
        // Exclude rows to prevent localStorage quota issues with large data
      }),
    }
  )
);
