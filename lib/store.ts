import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Column = { id: string; name: string; width: number };
export type Row = { id: string; [key: string]: any };
export type Mapping = { id: string; incomingKey: string; columnId: string };
export type Header = { id: string; key: string; value: string };
export type TableType = 'incoming';

interface DataStore {
  incomingColumns: Column[];
  incomingRows: Row[];
  mappings: Mapping[];

  loadColumns: () => Promise<void>;
  loadMappings: () => Promise<void>;
  saveColumns: (columns: Column[]) => Promise<void>;
  saveMappings: (mappings: Mapping[]) => Promise<void>;

  addColumn: (name: string) => void;
  updateColumnName: (id: string, name: string) => void;
  updateColumnWidth: (id: string, width: number) => void;
  removeColumn: (id: string) => void;

  addRow: (data: Omit<Row, 'id'>) => void;
  addRows: (dataArray: Omit<Row, 'id'>[]) => void;
  updateCell: (rowId: string, columnId: string, value: any) => void;
  removeRow: (id: string) => void;

  addMapping: (incomingKey: string, columnId: string) => void;
  updateMapping: (id: string, incomingKey: string, columnId: string) => void;
  removeMapping: (id: string) => void;

  clearRows: () => void;
}

export const useDataStore = create<DataStore>()(
  persist(
    (set, get) => ({
      incomingColumns: [] as Column[],
      incomingRows: [] as Row[],
      mappings: [] as Mapping[],

      loadColumns: async () => {
        try {
          const res = await fetch('/api/columns');
          const columns = await res.json();
          set({ incomingColumns: columns });
        } catch (error) {
          console.error('Failed to load columns:', error);
        }
      },

      loadMappings: async () => {
        try {
          const res = await fetch('/api/mappings');
          const mappings = await res.json();
          set({ mappings });
        } catch (error) {
          console.error('Failed to load mappings:', error);
        }
      },

      saveColumns: async (columns: Column[]) => {
        try {
          await fetch('/api/columns', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(columns),
          });
        } catch (error) {
          console.error('Failed to save columns:', error);
        }
      },

      saveMappings: async (mappings: Mapping[]) => {
        try {
          await fetch('/api/mappings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(mappings),
          });
        } catch (error) {
          console.error('Failed to save mappings:', error);
        }
      },

      addColumn: (name: string) =>
        set((state: DataStore) => {
          const newColumn = {
            id: `in-col-${Date.now()}`,
            name,
            width: 200,
          } as Column;
          const newColumns = [...state.incomingColumns, newColumn];
          get().saveColumns(newColumns);
          return { incomingColumns: newColumns };
        }),
      updateColumnName: (id: string, name: string) =>
        set((state: DataStore) => {
          const newColumns = state.incomingColumns.map((c: Column) =>
            c.id === id ? { ...c, name } : c
          );
          get().saveColumns(newColumns);
          return { incomingColumns: newColumns };
        }),
      updateColumnWidth: (id: string, width: number) =>
        set((state: DataStore) => {
          const newColumns = state.incomingColumns.map((c: Column) =>
            c.id === id ? { ...c, width: Math.max(50, width) } : c
          );
          get().saveColumns(newColumns);
          return { incomingColumns: newColumns };
        }),
      removeColumn: (id: string) =>
        set((state: DataStore) => {
          const newColumns = state.incomingColumns.filter(
            (c: Column) => c.id !== id
          );
          const newMappings = state.mappings.filter(
            (m: Mapping) => m.columnId !== id
          );
          get().saveColumns(newColumns);
          get().saveMappings(newMappings);
          return {
            incomingColumns: newColumns,
            mappings: newMappings,
          };
        }),

      addRow: (data: Omit<Row, 'id'>) =>
        set((state: DataStore) => ({
          incomingRows: [
            ...state.incomingRows,
            { id: `in-row-${Date.now()}`, ...data } as Row,
          ],
        })),
      addRows: (dataArray: Omit<Row, 'id'>[]) =>
        set((state: DataStore) => {
          const newRows = dataArray.map(
            (data: Omit<Row, 'id'>, index: number) => ({
              id: `in-row-${Date.now()}-${index}`,
              ...data,
            })
          ) as Row[];
          return { incomingRows: [...state.incomingRows, ...newRows] };
        }),
      updateCell: (rowId: string, columnId: string, value: any) =>
        set((state: DataStore) => ({
          incomingRows: state.incomingRows.map((r: Row) =>
            r.id === rowId ? { ...r, [columnId]: value } : r
          ),
        })),
      removeRow: (id: string) =>
        set((state: DataStore) => ({
          incomingRows: state.incomingRows.filter((r: Row) => r.id !== id),
        })),
      clearRows: () =>
        set((state: DataStore) => ({
          incomingRows: [],
        })),

      addMapping: (incomingKey: string, columnId: string) =>
        set((state: DataStore) => {
          const newMapping = { id: `map-${Date.now()}`, incomingKey, columnId };
          const newMappings = [...state.mappings, newMapping];
          get().saveMappings(newMappings);
          return { mappings: newMappings };
        }),

      updateMapping: (id: string, incomingKey: string, columnId: string) =>
        set((state: DataStore) => {
          const newMappings = state.mappings.map((m: Mapping) =>
            m.id === id ? { ...m, incomingKey, columnId } : m
          );
          get().saveMappings(newMappings);
          return { mappings: newMappings };
        }),
      removeMapping: (id: string) =>
        set((state: DataStore) => {
          const newMappings = state.mappings.filter(
            (m: Mapping) => m.id !== id
          );
          get().saveMappings(newMappings);
          return { mappings: newMappings };
        }),
    }),
    {
      name: 'data-hub-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        incomingColumns: state.incomingColumns,
        mappings: state.mappings,
      }), // Only persist columns and mappings, not rows
    }
  )
);
