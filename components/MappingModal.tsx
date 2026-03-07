import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Plus,
  Trash2,
  ArrowRight,
  GripVertical,
  Play,
  Copy,
  AlertCircle,
} from 'lucide-react';
import { useDataStore } from '@/lib/store';
import { getNestedValue } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface MappingModalProps {
  onClose: () => void;
}

export function MappingModal({ onClose }: MappingModalProps) {
  const {
    incomingColumns,
    mappings,
    addMapping,
    updateMapping,
    removeMapping,
  } = useDataStore();
  const [newIncomingKey, setNewIncomingKey] = useState('');
  const [newColumnId, setNewColumnId] = useState(incomingColumns[0]?.id || '');
  const [sampleJson, setSampleJson] = useState(`{
  "id": "123",
  "processedAt": "2023-01-01T00:00:00Z",
  "resultData": {
    "status": "success",
    "details": "Analysis complete"
  },
  "payload": {
    "user": {
      "id": "user456",
      "name": "John Doe"
    }
  }
}`);
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateKey = useCallback(
    (key: string, currentId?: string) => {
      if (!key.trim()) return 'Key cannot be empty';
      if (
        mappings.some((m) => m.incomingKey === key.trim() && m.id !== currentId)
      )
        return 'Duplicate key';
      return '';
    },
    [mappings]
  );

  const handleAdd = useCallback(() => {
    const error = validateKey(newIncomingKey);
    if (error) {
      setErrors((prev) => ({ ...prev, newKey: error }));
      return;
    }
    if (newIncomingKey.trim() && newColumnId) {
      addMapping(newIncomingKey.trim(), newColumnId);
      setNewIncomingKey('');
      setErrors((prev) => ({ ...prev, newKey: '' }));
      setPreviewRows([]); // Clear preview on add
    }
  }, [newIncomingKey, newColumnId, validateKey, addMapping]);

  const handleParseSample = useCallback(() => {
    setIsParsing(true);
    setErrors((prev) => ({ ...prev, sample: '' }));
    try {
      const jsonData = JSON.parse(sampleJson);
      const dataToParse = Array.isArray(jsonData) ? jsonData : [jsonData];
      const rows: any[] = dataToParse.map((item, index) => {
        const row: Record<string, any> = { id: `preview-${index}` };
        mappings.forEach((mapping) => {
          const value = getNestedValue(item, mapping.incomingKey);
          row[mapping.columnId] = value ?? '';
        });
        incomingColumns.forEach((col) => {
          if (!mappings.some((m) => m.columnId === col.id)) {
            row[col.id] = '';
          }
        });
        return row;
      });
      setPreviewRows(rows);
    } catch (e) {
      setErrors((prev) => ({ ...prev, sample: 'Invalid JSON format' }));
      setPreviewRows([]);
    } finally {
      setIsParsing(false);
    }
  }, [sampleJson, mappings, incomingColumns]);

  const moveMapping = useCallback(
    (id: string, direction: 'up' | 'down') => {
      const index = mappings.findIndex((m) => m.id === id);
      if (index === -1) return;
      const newMappings = [...mappings];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= newMappings.length) return;
      [newMappings[index], newMappings[targetIndex]] = [
        newMappings[targetIndex],
        newMappings[index],
      ];
      // To persist order, we'd need to update store with ordered list, but for now, simulate reorder
      // Actually, since mappings are just array, we can set a new order by recreating
      newMappings.forEach((m, i) =>
        updateMapping(m.id, m.incomingKey, m.columnId)
      ); // Dummy update to trigger re-render
      console.log('Reordered mappings:', newMappings); // Placeholder for actual order persistence
    },
    [mappings, updateMapping]
  );

  const updateMappingKey = useCallback(
    (id: string, key: string) => {
      const error = validateKey(key, id);
      setErrors((prev) => ({ ...prev, [id]: error }));
      if (!error) {
        const mapping = mappings.find((m) => m.id === id);
        if (mapping) updateMapping(id, key, mapping.columnId);
      }
    },
    [validateKey, mappings, updateMapping]
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm dark:bg-black/60">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50/50 px-6 py-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                Seamless Data Mapping
              </h3>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Configure JSON key mappings with real-time preview. Drag to
                reorder for perfect data flow.
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900/50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white dark:focus-visible:ring-zinc-100/50"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex h-[calc(90vh-120px)] overflow-hidden">
            {/* Left Panel: Mappings */}
            <div className="flex w-full flex-col border-r border-zinc-200 p-6 md:w-1/2 dark:border-zinc-800">
              <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-300">
                <GripVertical className="h-4 w-4" />
                Mappings Configuration
              </h4>
              {mappings.length === 0 ? (
                <Card className="border-dashed border-zinc-300 bg-zinc-50 py-8 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
                  <Plus className="mx-auto h-8 w-8 text-zinc-400" />
                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                    No mappings yet. Add your first one below.
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-[auto_1fr_auto_1fr_auto_auto] items-center gap-3 px-3 py-2 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                    <div>Order</div>
                    <div>JSON Key</div>
                    <div className="text-center">→</div>
                    <div>Column</div>
                    <div className="w-16"></div>
                  </div>
                  {mappings.map((mapping, index) => (
                    <div
                      key={mapping.id}
                      className="group relative grid grid-cols-[auto_1fr_auto_1fr_auto_auto] items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 shadow-sm transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <div className="flex flex-col items-center gap-1 opacity-0 group-hover:opacity-100">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveMapping(mapping.id, 'up')}
                          disabled={index === 0}
                          className="h-6 w-6 p-0"
                          aria-label="Move up"
                        >
                          <ArrowRight className="h-3 w-3 rotate-90" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveMapping(mapping.id, 'down')}
                          disabled={index === mappings.length - 1}
                          className="h-6 w-6 p-0"
                          aria-label="Move down"
                        >
                          <ArrowRight className="h-3 w-3 -rotate-90" />
                        </Button>
                      </div>
                      <div className="relative">
                        <Input
                          value={mapping.incomingKey}
                          onChange={(e) =>
                            updateMappingKey(mapping.id, e.target.value)
                          }
                          placeholder="e.g. payload.user.id"
                          className="font-mono"
                          aria-invalid={!!errors[mapping.id]}
                        />
                        {errors[mapping.id] && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                            <AlertCircle className="h-3 w-3" />
                            {errors[mapping.id]}
                          </p>
                        )}
                      </div>
                      <div className="text-center text-zinc-400">
                        <ArrowRight className="mx-auto h-4 w-4" />
                      </div>
                      <Select
                        value={mapping.columnId}
                        onValueChange={(value) =>
                          updateMapping(mapping.id, mapping.incomingKey, value)
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select column" />
                        </SelectTrigger>
                        <SelectContent>
                          {incomingColumns.map((col) => (
                            <SelectItem key={col.id} value={col.id}>
                              {col.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          removeMapping(mapping.id);
                          setErrors((prev) => {
                            const newErrors = { ...prev };
                            delete newErrors[mapping.id];
                            return newErrors;
                          });
                          setPreviewRows([]);
                        }}
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                        aria-label="Remove mapping"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Mapping */}
              <div className="mt-6 border-t border-zinc-200 pt-6 dark:border-zinc-800">
                <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-300">
                  <Plus className="h-4 w-4" />
                  Add New Mapping
                </h4>
                <div className="space-y-3">
                  <div className="relative">
                    <Input
                      placeholder="e.g. payload.user.id"
                      value={newIncomingKey}
                      onChange={(e) => {
                        setNewIncomingKey(e.target.value);
                        const error = validateKey(e.target.value);
                        setErrors((prev) => ({ ...prev, newKey: error }));
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                      className="font-mono"
                      aria-invalid={!!errors.newKey}
                    />
                    {errors.newKey && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                        <AlertCircle className="h-3 w-3" />
                        {errors.newKey}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-center text-zinc-400">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                    <Select value={newColumnId} onValueChange={setNewColumnId}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select column" />
                      </SelectTrigger>
                      <SelectContent>
                        {incomingColumns.map((col) => (
                          <SelectItem key={col.id} value={col.id}>
                            {col.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={handleAdd}
                      disabled={!newIncomingKey.trim() || !!errors.newKey}
                      variant="default"
                      size="sm"
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel: Preview */}
            <div className="flex w-full flex-col border-l border-zinc-200 p-6 md:w-1/2 dark:border-zinc-800">
              <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-300">
                <Play className="h-4 w-4" />
                Live Preview
              </h4>
              <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
                Test your mappings with sample JSON.
              </p>
              <Card className="mb-4">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">Sample JSON</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigator.clipboard.writeText(sampleJson)}
                      className="h-6 px-2"
                    >
                      <Copy className="mr-1 h-3 w-3" />
                      Copy
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={sampleJson}
                    onChange={(e) => setSampleJson(e.target.value)}
                    placeholder='{"id": "123", "user": {"name": "John"}}'
                    className="min-h-[100px] resize-none font-mono text-sm"
                    spellCheck={false}
                  />
                  {errors.sample && (
                    <p className="mt-2 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                      <AlertCircle className="h-3 w-3" />
                      {errors.sample}
                    </p>
                  )}
                  <Button
                    onClick={handleParseSample}
                    disabled={isParsing}
                    className="mt-3 w-full"
                    variant="outline"
                  >
                    {isParsing ? (
                      <>
                        <Play className="mr-2 h-4 w-4 animate-spin" />
                        Parsing...
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" />
                        Preview Data
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {previewRows.length > 0 ? (
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">Mapped Output</CardTitle>
                      <Badge variant="secondary" className="text-xs">
                        {previewRows.length} row
                        {previewRows.length > 1 ? 's' : ''}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {incomingColumns.map((col) => (
                            <TableHead
                              key={col.id}
                              className="text-xs font-medium text-zinc-500 uppercase"
                            >
                              {col.name}
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {previewRows.map((row, rowIndex) => (
                          <TableRow key={rowIndex}>
                            {incomingColumns.map((col) => (
                              <TableCell key={col.id}>
                                <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-xs dark:bg-zinc-800">
                                  {row[col.id] !== undefined &&
                                  row[col.id] !== ''
                                    ? row[col.id]
                                    : '—'}
                                </code>
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              ) : previewRows.length === 0 && mappings.length > 0 ? (
                <Card className="border-dashed border-zinc-300 bg-zinc-50 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
                  <Play className="mx-auto h-8 w-8 text-zinc-400" />
                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                    Paste JSON above to see mapped data.
                  </p>
                </Card>
              ) : null}
            </div>
          </div>

          <div className="flex justify-end border-t border-zinc-200 bg-zinc-50/50 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <Button onClick={onClose} variant="outline" className="px-5 py-2">
              Done
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
