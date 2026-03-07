import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Upload,
  Table as IconTable,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { useDataStore } from '@/lib/store';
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
import { Label } from '@/components/ui/label';

interface BulkPasteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ParsedData {
  headers: string[];
  rows: string[][];
  isTSV: boolean;
}

export function BulkPasteModal({ isOpen, onClose }: BulkPasteModalProps) {
  const { incomingColumns, addColumn, addRows } = useDataStore();
  const [pastedText, setPastedText] = useState('');
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [action, setAction] = useState<'headers' | 'data'>('headers');
  const [errors, setErrors] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const parseCSV = useCallback(
    (text: string, delimiter: ',' | '\t'): ParsedData => {
      const lines = text
        .trim()
        .split('\n')
        .filter((line) => line.trim());
      if (lines.length === 0) throw new Error('No data provided');
      const headers = lines[0]
        .split(delimiter)
        .map((h) => h.trim().replace(/"/g, ''));
      const rows = lines
        .slice(1)
        .map((line) =>
          line.split(delimiter).map((cell) => cell.trim().replace(/"/g, ''))
        );
      return { headers, rows, isTSV: delimiter === '\t' };
    },
    []
  );

  const handleParse = useCallback(async () => {
    if (!pastedText.trim()) {
      setErrors('Please paste some data');
      return;
    }
    setIsParsing(true);
    setErrors('');
    setSuccess('');
    try {
      // Detect delimiter: count commas vs tabs in first line
      const firstLine = pastedText.split('\n')[0];
      const commaCount = (firstLine.match(/,/g) || []).length;
      const tabCount = (firstLine.match(/\t/g) || []).length;
      const delimiter = tabCount > commaCount ? '\t' : ',';
      const data = parseCSV(pastedText, delimiter);
      setParsedData(data);
    } catch (error) {
      setErrors('Invalid format. Please use CSV or TSV.');
    } finally {
      setIsParsing(false);
    }
  }, [pastedText, parseCSV]);

  const handleAddHeaders = useCallback(() => {
    if (!parsedData) return;
    parsedData.headers.forEach((name) => {
      if (name) addColumn(name);
    });
    setSuccess(`Added ${parsedData.headers.length} headers`);
    setParsedData(null);
  }, [parsedData, addColumn]);

  const handleAddData = useCallback(() => {
    if (!parsedData || incomingColumns.length === 0) return;
    const rowsData = parsedData.rows.map((row) => {
      const data: Record<string, any> = {};
      incomingColumns.forEach((col, index) => {
        if (index < row.length) {
          data[col.id] = row[index];
        }
      });
      return data;
    });
    addRows(rowsData);
    setSuccess(`Added ${parsedData.rows.length} rows`);
    setParsedData(null);
  }, [parsedData, incomingColumns, addRows]);

  const handleConfirm = useCallback(() => {
    if (action === 'headers') {
      handleAddHeaders();
    } else {
      handleAddData();
    }
    setPastedText('');
  }, [action, handleAddHeaders, handleAddData]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm dark:bg-black/60">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50/50 px-6 py-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                  Bulk Paste Data
                </h3>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Paste CSV or TSV data to add headers or rows. Like Google
                  Sheets.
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

            <div className="flex-1 overflow-auto p-6">
              {!parsedData ? (
                <>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium">
                        Paste CSV/TSV
                      </Label>
                      <Textarea
                        value={pastedText}
                        onChange={(e) => setPastedText(e.target.value)}
                        placeholder="Paste your data here&#10;e.g.&#10;Name,Email,Age&#10;John,john@example.com,30&#10;Jane,jane@example.com,25"
                        className="min-h-[150px] font-mono text-sm"
                        spellCheck={false}
                      />
                    </div>
                    <Button
                      onClick={handleParse}
                      disabled={isParsing || !pastedText.trim()}
                      className="w-full"
                    >
                      {isParsing ? (
                        <>
                          <IconTable className="mr-2 h-4 w-4 animate-spin" />
                          Parsing...
                        </>
                      ) : (
                        <>
                          <IconTable className="mr-2 h-4 w-4" />
                          Parse Data
                        </>
                      )}
                    </Button>
                  </div>
                  {errors && (
                    <div className="mt-4 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950/30">
                      <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                      <span className="text-sm text-red-700 dark:text-red-300">
                        {errors}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={parsedData.isTSV ? 'secondary' : 'default'}
                      >
                        {parsedData.isTSV ? 'TSV' : 'CSV'}
                      </Badge>
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">
                        Detected {parsedData.headers.length} headers,{' '}
                        {parsedData.rows.length} rows
                      </span>
                    </div>
                    <Select
                      value={action}
                      onValueChange={(value) =>
                        setAction(value as 'headers' | 'data')
                      }
                    >
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Action" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="headers">Add as Headers</SelectItem>
                        <SelectItem value="data">Add as Data Rows</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-sm">
                        <IconTable className="h-4 w-4" />
                        Preview
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {parsedData.headers.map((header, idx) => (
                              <TableHead
                                key={idx}
                                className="text-xs font-medium"
                              >
                                {header || `Col ${idx + 1}`}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {parsedData.rows.slice(0, 5).map((row, rowIdx) => (
                            <TableRow key={rowIdx}>
                              {row.map((cell, cellIdx) => (
                                <TableCell key={cellIdx} className="text-xs">
                                  {cell || ''}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                          {parsedData.rows.length > 5 && (
                            <TableRow>
                              <TableCell
                                colSpan={parsedData.headers.length}
                                className="text-center text-xs text-zinc-500"
                              >
                                ... and {parsedData.rows.length - 5} more rows
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  <Button
                    onClick={handleConfirm}
                    className="w-full"
                    variant="default"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {action === 'headers'
                      ? `Add ${parsedData.headers.length} Headers`
                      : `Add ${parsedData.rows.length} Rows`}
                  </Button>

                  {success && (
                    <div className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-950/30">
                      <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                      <span className="text-sm text-green-700 dark:text-green-300">
                        {success}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-zinc-200 bg-zinc-50/50 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <Button onClick={onClose} variant="outline" className="px-5 py-2">
                Close
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
