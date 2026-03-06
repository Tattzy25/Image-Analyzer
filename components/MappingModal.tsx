import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useDataStore } from '@/lib/store';

interface MappingModalProps {
  onClose: () => void;
}

export function MappingModal({ onClose }: MappingModalProps) {
  const { incomingColumns, mappings, addMapping, updateMapping, removeMapping } = useDataStore();
  const [newIncomingKey, setNewIncomingKey] = useState('');
  const [newColumnId, setNewColumnId] = useState(incomingColumns[0]?.id || '');

  const handleAdd = () => {
    if (newIncomingKey.trim() && newColumnId) {
      addMapping(newIncomingKey.trim(), newColumnId);
      setNewIncomingKey('');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 dark:bg-black/60 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
            <div>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Data Mapping</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Map incoming JSON keys to your data sheet columns.</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-6 flex-1 overflow-auto max-h-[60vh]">
            <div className="space-y-4">
              {/* Existing Mappings */}
              {mappings.length === 0 ? (
                <div className="text-center py-10 text-zinc-500 dark:text-zinc-400 text-sm border border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
                  No mappings configured. Add one below.
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-[1fr_auto_1fr_auto] gap-4 px-3 py-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    <div>Incoming Key</div>
                    <div className="w-6"></div>
                    <div>Target Column</div>
                    <div className="w-8"></div>
                  </div>
                  {mappings.map(mapping => (
                    <div key={mapping.id} className="grid grid-cols-[1fr_auto_1fr_auto] gap-4 items-center bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-2 transition-colors">
                      <input
                        type="text"
                        value={mapping.incomingKey}
                        onChange={(e) => updateMapping(mapping.id, e.target.value, mapping.columnId)}
                        className="bg-transparent border-none text-sm text-zinc-900 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white/20 rounded-lg px-3 py-2 font-mono transition-shadow"
                      />
                      <ArrowRight className="w-4 h-4 text-zinc-400 dark:text-zinc-600" />
                      <select
                        value={mapping.columnId}
                        onChange={(e) => updateMapping(mapping.id, mapping.incomingKey, e.target.value)}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white/20 transition-shadow"
                      >
                        {incomingColumns.map(col => (
                          <option key={col.id} value={col.id}>{col.name}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => removeMapping(mapping.id)}
                        className="p-2 text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Mapping */}
              <div className="pt-6 mt-6 border-t border-zinc-200 dark:border-zinc-800">
                <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-300 mb-4">Add New Mapping</h4>
                <div className="grid grid-cols-[1fr_auto_1fr_auto] gap-4 items-center">
                  <input
                    type="text"
                    placeholder="e.g. payload.user.id"
                    value={newIncomingKey}
                    onChange={(e) => setNewIncomingKey(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                    className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white/20 font-mono transition-shadow"
                  />
                  <ArrowRight className="w-4 h-4 text-zinc-400 dark:text-zinc-600" />
                  <select
                    value={newColumnId}
                    onChange={(e) => setNewColumnId(e.target.value)}
                    className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white/20 transition-shadow"
                  >
                    {incomingColumns.map(col => (
                      <option key={col.id} value={col.id}>{col.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleAdd}
                    disabled={!newIncomingKey.trim()}
                    className="p-2.5 text-white bg-black dark:bg-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors shadow-sm"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 text-sm font-medium text-zinc-900 dark:text-white bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 rounded-lg transition-colors shadow-sm"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
