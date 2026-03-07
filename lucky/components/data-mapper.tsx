import React, { useMemo, useState } from "react";
import { DataTable } from "./data-table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type ParsedRow = Record<string, unknown> & { id?: number | string };

const DEFAULT_TARGET_COLUMNS = [
  "Image URL",
  "Title",
  "Tags",
  "Short Description",
  "Prompt",
  "Dimensions",
  "Image Alt Text",
  "Mood",
  "Style",
  "Color Scheme",
  "Sku",
  "SEO Title",
  "SEO Description",
  "Body",
] as const;

const FIELD_MATCHERS: Record<string, string[]> = {
  "Image URL": ["image", "image_url", "image url", "url", "src"],
  Title: ["title", "name", "product_title"],
  Tags: ["tag", "tags", "labels", "keywords"],
  "Short Description": ["short description", "short_description", "description", "summary"],
  Prompt: ["prompt", "caption", "creative_prompt"],
  Dimensions: ["dimension", "dimensions", "size", "resolution"],
  "Image Alt Text": ["alt", "alt text", "image alt text", "alt_text"],
  Mood: ["mood", "tone", "feeling"],
  Style: ["style", "theme", "look"],
  "Color Scheme": ["color", "colour", "palette", "color scheme"],
  Sku: ["sku", "product_sku", "variant_sku"],
  "SEO Title": ["seo title", "seo_title", "meta title", "metatitle"],
  "SEO Description": ["seo description", "seo_description", "meta description", "metadescription"],
  Body: ["body", "body_html", "content", "full description"],
};

function normalizeFieldName(value: string) {
  return value.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}

function inferMapping(targetColumn: string, fields: string[]) {
  const target = normalizeFieldName(targetColumn);
  const aliases = FIELD_MATCHERS[targetColumn] ?? [targetColumn];

  const exactMatch = fields.find((field) => normalizeFieldName(field) === target);
  if (exactMatch) {
    return exactMatch;
  }

  const aliasMatch = fields.find((field) => {
    const normalized = normalizeFieldName(field);
    return aliases.some((alias) => normalized.includes(normalizeFieldName(alias)));
  });

  return aliasMatch ?? "";
}

export function DataMapper() {
  const [payload, setPayload] = useState("[]");
  const [parsedData, setParsedData] = useState<ParsedRow[]>([]);
  const [mappedData, setMappedData] = useState<ParsedRow[]>([]);
  const [fieldMappings, setFieldMappings] = useState<Record<string, string>>(() =>
    Object.fromEntries(DEFAULT_TARGET_COLUMNS.map((column) => [column, ""])),
  );

  const [availableFields, setAvailableFields] = useState<string[]>([]);
  const [parseError, setParseError] = useState<string>("");
  const [newColumnName, setNewColumnName] = useState("");
  const [jsonHelperMessage, setJsonHelperMessage] = useState("");

  const mappedPreviewData = useMemo(() => {
    if (parsedData.length === 0) {
      return [];
    }

    return parsedData.map((row, index) => {
      const mappedRow: Record<string, string | number> = {
        id:
          typeof row.id === "number"
            ? row.id
            : typeof row.id === "string" && row.id.trim() !== ""
              ? row.id
              : index + 1,
      };

      Object.keys(fieldMappings).forEach((column) => {
        const sourceField = fieldMappings[column];
        const value = sourceField ? row[sourceField] : "";
        mappedRow[column] =
          typeof value === "string" || typeof value === "number" ? value : "";
      });

      return mappedRow;
    });
  }, [fieldMappings, parsedData]);

  const mappedTargetColumns = useMemo(
    () =>
      Object.entries(fieldMappings)
        .filter(([_, sourceField]) => Boolean(sourceField))
        .map(([column]) => column),
    [fieldMappings],
  );

  const unmappedIncomingFields = useMemo(
    () =>
      availableFields.filter(
        (field) => !Object.values(fieldMappings).includes(field),
      ),
    [availableFields, fieldMappings],
  );

  const renderedTableData = mappedData.length > 0 ? mappedData : mappedPreviewData;

  const normalizeJson = () => {
    try {
      const normalized = JSON.stringify(JSON.parse(payload), null, 2);
      setPayload(normalized);
      setParseError("");
      setJsonHelperMessage("JSON cleaned up and formatted.");
    } catch {
      setJsonHelperMessage("");
      setParseError("Invalid JSON payload. Fix the JSON before formatting it.");
    }
  };

  const handleParsePayload = () => {
    try {
      const jsonData = JSON.parse(payload) as unknown;
      setParseError("");
      setJsonHelperMessage("");

      if (Array.isArray(jsonData) && jsonData.length > 0) {
        const sampleRow = jsonData[0] as ParsedRow;
        const fields = Object.keys(sampleRow);
        setAvailableFields(fields);
        setParsedData(jsonData as ParsedRow[]);
        setMappedData([]);
        setFieldMappings((prev) => {
          const next = { ...prev };

          Object.keys(prev).forEach((column) => {
            if (!next[column]) {
              next[column] = inferMapping(column, fields);
            }
          });

          fields.forEach((field) => {
            const alreadyMapped = Object.values(next).includes(field);
            if (!alreadyMapped) {
              next[field] = field;
            }
          });

          return next;
        });
      } else {
        setParsedData([]);
        setMappedData([]);
        setAvailableFields([]);
        setParseError("Paste a JSON array with at least one object to load it into the table.");
      }
    } catch {
      setParsedData([]);
      setMappedData([]);
      setAvailableFields([]);
      setParseError("Invalid JSON payload. Paste a valid JSON array to continue.");
    }
  };

  const autoMapFields = () => {
    if (availableFields.length === 0) {
      return;
    }

    setFieldMappings((prev) => {
      const next = { ...prev };

      Object.keys(next).forEach((column) => {
        next[column] = inferMapping(column, availableFields) || next[column];
      });

      availableFields.forEach((field) => {
        const alreadyMapped = Object.values(next).includes(field);
        if (!alreadyMapped) {
          next[field] = field;
        }
      });

      return next;
    });
  };

  const handleMappingChange = (column: string, field: string) => {
    setFieldMappings((prev) => ({ ...prev, [column]: field }));
  };

  const addColumnMapping = () => {
    const columnName = newColumnName.trim();
    if (columnName) {
      setFieldMappings((prev) => ({ ...prev, [columnName]: prev[columnName] ?? "" }));
      setNewColumnName("");
    }
  };

  const applyMapping = () => {
    if (mappedPreviewData.length > 0) {
      setMappedData(mappedPreviewData);
      setParseError("");
      setJsonHelperMessage("Mapping applied to the live table.");
    }
  };

  const exportData = () => {
    if (renderedTableData.length === 0) {
      return;
    }
    const jsonString = JSON.stringify(renderedTableData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mapped-data.json";
    link.setAttribute("aria-label", "Download mapped data as JSON");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Data Mapping</CardTitle>
          <CardDescription>
            Left side shows your real target headers. Right side chooses which incoming field feeds each one.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Map incoming fields directly into the real data table. Anything not mapped stays visible so you can decide whether to keep it, map it, or ignore it.
          </p>
          <div className="space-y-4">
            {Object.keys(fieldMappings).length === 0 && (
              <p className="text-muted-foreground">
                No columns defined. Add one to start mapping.
              </p>
            )}
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="min-w-0 border-border/60 shadow-none">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Target Headers</CardTitle>
                  <CardDescription>
                    These are the real columns that should end up in the table.
                  </CardDescription>
                </CardHeader>
                <CardContent className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                  {Object.keys(fieldMappings).map((col) => {
                    const mappedField = fieldMappings[col];
                    return (
                      <div
                        key={col}
                        className="flex items-center justify-between gap-3 rounded-lg border p-3"
                      >
                        <div className="min-w-0">
                          <Label className="block text-sm font-medium">{col}</Label>
                          <p className="truncate text-xs text-muted-foreground">
                            {mappedField ? `Connected to: ${mappedField}` : "Waiting for a source field"}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                            mappedField
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {mappedField ? "Mapped" : "Open"}
                        </span>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              <Card className="min-w-0 border-border/60 shadow-none">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Incoming Fields</CardTitle>
                  <CardDescription>
                    Pick where each incoming field should go.
                  </CardDescription>
                </CardHeader>
                <CardContent className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
                  {Object.keys(fieldMappings).map((col) => (
                    <div key={col} className="space-y-1">
                      <Label htmlFor={`mapping-${col}`} className="block text-sm font-medium">
                        {col}
                      </Label>
                      <Select
                        value={fieldMappings[col] || "__none__"}
                        onValueChange={(value) =>
                          handleMappingChange(col, value === "__none__" ? "" : value)
                        }
                      >
                        <SelectTrigger id={`mapping-${col}`} className="w-full">
                          <SelectValue placeholder="Select field" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">No Mapping</SelectItem>
                          {availableFields.map((field) => (
                            <SelectItem key={field} value={field}>
                              {field}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-lg border p-3 text-sm">
                <p className="font-medium">Mapped target columns</p>
                <p className="mt-1 text-muted-foreground" aria-live="polite">
                  {mappedTargetColumns.length > 0
                    ? mappedTargetColumns.join(", ")
                    : "No target headers have been mapped yet."}
                </p>
              </div>
              <div className="rounded-lg border p-3 text-sm">
                <p className="font-medium">Incoming fields still not mapped</p>
                <p className="mt-1 text-muted-foreground" aria-live="polite">
                  {unmappedIncomingFields.length > 0
                    ? unmappedIncomingFields.join(", ")
                    : availableFields.length > 0
                      ? "Everything detected is assigned somewhere."
                      : "Parse some JSON to see incoming fields here."}
                </p>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="space-y-1">
                <Label htmlFor="new-target-column">New target column</Label>
                <Input
                  id="new-target-column"
                  value={newColumnName}
                  onChange={(e) => setNewColumnName(e.target.value)}
                  placeholder="Add an extra receiving column"
                  autoComplete="off"
                />
              </div>
              <Button onClick={addColumnMapping} className="sm:self-end">
                Add Column
              </Button>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <Button onClick={autoMapFields} className="w-full">
                Auto-Map Fields
              </Button>
              <Button onClick={applyMapping} className="w-full" variant="secondary">
                Send to Table
              </Button>
              <Button onClick={exportData} className="w-full" variant="outline">
                Export JSON
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Incoming Payload</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Paste the incoming JSON array here, clean it up if needed, then push it straight into the actual table.
          </p>

          <div className="flex flex-col gap-4">
            <Card className="min-w-0 border-border/60 shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Payload JSON</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
              <Label htmlFor="incoming-payload">Payload JSON</Label>
              <Textarea
                id="incoming-payload"
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                placeholder='Paste JSON array here, e.g., [{"id":1,"title":"Example","category":"Type"}]'
                className="h-[420px] resize-none overflow-auto font-mono text-sm"
                spellCheck={false}
              />

              <div className="grid gap-2 sm:grid-cols-2">
                <Button onClick={handleParsePayload} className="w-full">
                  Parse JSON
                </Button>
                <Button onClick={normalizeJson} className="w-full" variant="outline">
                  Fix / Format JSON
                </Button>
              </div>

              <div className="rounded-lg border p-3 text-sm">
                <p className="font-medium">Payload status</p>
                <p className="text-muted-foreground" aria-live="polite">
                  {parseError ||
                    jsonHelperMessage ||
                    (parsedData.length > 0
                      ? `${parsedData.length} row(s) ready. ${availableFields.length} field(s) detected.`
                      : "Paste a JSON array and parse it to load the incoming data.")}
                </p>
              </div>
              </CardContent>
            </Card>

          </div>
        </CardContent>
      </Card>
    </div>
  );
}
