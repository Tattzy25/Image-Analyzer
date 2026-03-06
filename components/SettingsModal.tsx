import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Trash2, Key, Globe, Code, Link as LinkIcon } from 'lucide-react';
import { useDataStore } from '@/lib/store';

interface SettingsModalProps {
  onClose: () => void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const store = useDataStore();
  const [activeTab, setActiveTab] = useState<'headers' | 'auth' | 'preview'>('headers');

  // Generate preview
  const firstRow = store.outgoingRows[0] || {};
  const initialPayload: Record<string, any> = {};
  
  const statusCol = store.outgoingColumns.find(c => c.name.toLowerCase() === 'status');
  const statusColId = statusCol ? statusCol.id : 'out-col-status';

  store.outgoingColumns.forEach(col => {
    if (col.id !== statusColId) {
      initialPayload[col.name] = firstRow[col.id] || `<Sample ${col.name}>`;
    }
  });

  const [editablePayload, setEditablePayload] = useState(JSON.stringify(initialPayload, null, 2));
  const [payloadError, setPayloadError] = useState('');

  const handleSavePayload = () => {
    try {
      JSON.parse(editablePayload);
      setPayloadError('');
      store.updateOutgoingFromJSON(editablePayload);
      onClose();
    } catch (e) {
      setPayloadError('Invalid JSON format');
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
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Automation Settings</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Configure headers, authentication, and preview payload.</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30">
            {/* Connection mode / URL */}
            <div className="px-6 py-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
              <div className="flex-1 flex items-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 w-full">
                <LinkIcon className="w-4 h-4 text-zinc-400 shrink-0" />
                <input
                  type="url"
                  value={store.automationUrl}
                  onChange={(e) => store.setAutomationUrl(e.target.value)}
                  placeholder="Automation endpoint (webhook or API URL)"
                  className="bg-transparent border-none outline-none text-sm text-zinc-700 dark:text-zinc-300 w-full placeholder:text-zinc-400"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-300 mt-2 md:mt-0 md:justify-end">
                <span className="font-medium">Mode</span>
                <div className="inline-flex items-center rounded-full bg-zinc-100 dark:bg-zinc-800 p-0.5">
                  <button
                    type="button"
                    onClick={() => store.setConnectionMode('webhook')}
                    className={`px-2 py-1 rounded-full text-[11px] font-medium transition-colors ${store.connectionMode === 'webhook' ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}`}
                  >
                    Webhook
                  </button>
                  <button
                    type="button"
                    onClick={() => store.setConnectionMode('api')}
                    className={`px-2 py-1 rounded-full text-[11px] font-medium transition-colors ${store.connectionMode === 'api' ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}`}
                  >
                    API
                  </button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex px-6 overflow-x-auto">
              <button
                onClick={() => setActiveTab('headers')}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'headers' ? 'border-black dark:border-white text-black dark:text-white' : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                <Globe className="w-4 h-4" />
                Headers
              </button>
              <button
                onClick={() => setActiveTab('auth')}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'auth' ? 'border-black dark:border-white text-black dark:text-white' : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                <Key className="w-4 h-4" />
                Authentication
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'preview' ? 'border-black dark:border-white text-black dark:text-white' : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                <Code className="w-4 h-4" />
                Payload Preview
              </button>
            </div>
          </div>

          <div className="p-6 flex-1 overflow-auto max-h-[50vh]">
            {activeTab === 'headers' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Custom Headers</h4>
                  <button
                    onClick={store.addHeader}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-md transition-colors shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Header
                  </button>
                </div>
                
                {store.headers.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500 dark:text-zinc-400 text-sm border border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
                    No custom headers configured.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {store.headers.map(header => (
                      <div key={header.id} className="flex items-center gap-3">
                        <input
                          type="text"
                          placeholder="Header Key (e.g. Content-Type)"
                          value={header.key}
                          onChange={(e) => store.updateHeader(header.id, e.target.value, header.value)}
                          className="flex-1 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white/20 font-mono"
                        />
                        <input
                          type="text"
                          placeholder="Value"
                          value={header.value}
                          onChange={(e) => store.updateHeader(header.id, header.key, e.target.value)}
                          className="flex-1 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white/20 font-mono"
                        />
                        <button
                          onClick={() => store.removeHeader(header.id)}
                          className="p-2 text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'auth' && (
              <div className="space-y-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 p-4 rounded-xl text-sm border border-blue-200 dark:border-blue-800/50">
                  API keys are stored securely in your browser&apos;s local storage and are injected into the headers right before the request is sent. They will not be visible in the table data.
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Header Name</label>
                    <input
                      type="text"
                      value={store.apiKeyHeader}
                      onChange={(e) => store.setApiKeyHeader(e.target.value)}
                      placeholder="e.g. Authorization or x-api-key"
                      className="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white/20 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">API Key Value</label>
                    <input
                      type="password"
                      value={store.apiKeyValue}
                      onChange={(e) => store.setApiKeyValue(e.target.value)}
                      placeholder="Enter your secret API key"
                      className="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white/20 font-mono"
                    />
                    <p className="text-xs text-zinc-500 mt-2">If Header Name is &quot;Authorization&quot; and value doesn&apos;t start with &quot;Bearer &quot;, it will be added automatically.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'preview' && (
              <div className="space-y-4 h-full flex flex-col">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  JSON preview of what will be sent for each row. Editing is temporarily disabled while we finish wiring the live workflow.
                </p>
                <div className="flex-1 flex flex-col relative">
                  <textarea
                    value={editablePayload}
                    readOnly
                    className="flex-1 w-full bg-zinc-950 text-emerald-400 font-mono text-xs p-4 rounded-xl border border-zinc-800 focus:outline-none min-h-[260px] max-h-[60vh] resize-none"
                    spellCheck={false}
                  />
                  {payloadError && (
                    <div className="absolute bottom-4 left-4 text-xs text-red-400 bg-red-950/80 px-2 py-1 rounded border border-red-900/50">
                      {payloadError}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            >
              {activeTab === 'preview' ? 'Cancel' : 'Done'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
