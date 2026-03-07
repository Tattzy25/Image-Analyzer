import React, { useState } from "react";
import { DataTable } from "./data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DataMapper() {
  const [payload, setPayload] = useState("[]");
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [fieldMappings, setFieldMappings] = useState<Record<string, string>>({
    "Image URL": "",
    Title: "",
    Tags: "",
    "Short Description": "",
    Prompt: "",
    Dimensions: "",
    "Image Alt Text": "",
    Mood: "",
    Style: "",
    "Color Scheme": "",
    Sku: "",
    "SEO Title": "",
    "SEO Description": "",
    Body: "",
  });

  const [availableFields, setAvailableFields] = useState<string[]>([]);

  const handleParsePayload = () => {
    try {
      const jsonData = JSON.parse(payload);
      if (Array.isArray(jsonData) && jsonData.length > 0) {
        const sampleRow = jsonData[0];
        const fields = Object.keys(sampleRow);
        setAvailableFields(fields);
        setParsedData(jsonData);
      } else {
        setParsedData([]);
        setAvailableFields([]);
      }
    } catch (error) {
      alert("Invalid JSON payload");
    }
  };

  const autoMapFields = () => {
    if (availableFields.length === 0) {
      alert("Parse payload first to enable auto-mapping");
      return;
    }
    const autoMap: Record<string, string> = {};
    availableFields.forEach((field) => {
      const lowerField = field.toLowerCase();
      if (lowerField.includes("image") || lowerField.includes("url"))
        autoMap["Image URL"] = field;
      if (lowerField.includes("title")) autoMap["Title"] = field;
      if (lowerField.includes("tag") || lowerField.includes("tags"))
        autoMap["Tags"] = field;
      if (lowerField.includes("short") || lowerField.includes("description"))
        autoMap["Short Description"] = field;
      if (lowerField.includes("prompt")) autoMap["Prompt"] = field;
      if (lowerField.includes("dimension") || lowerField.includes("size"))
        autoMap["Dimensions"] = field;
      if (lowerField.includes("alt") || lowerField.includes("alt text"))
        autoMap["Image Alt Text"] = field;
      if (lowerField.includes("mood")) autoMap["Mood"] = field;
      if (lowerField.includes("style")) autoMap["Style"] = field;
      if (lowerField.includes("color")) autoMap["Color Scheme"] = field;
      if (lowerField.includes("sku")) autoMap["Sku"] = field;
      if (lowerField.includes("seo title")) autoMap["SEO Title"] = field;
      if (lowerField.includes("seo description"))
        autoMap["SEO Description"] = field;
      if (lowerField.includes("body")) autoMap["Body"] = field;
    });
    setFieldMappings((prev) => ({ ...prev, ...autoMap }));
  };

  const handleMappingChange = (column: string, field: string) => {
    setFieldMappings((prev) => ({ ...prev, [column]: field }));
  };

  const addColumnMapping = () => {
    const columnName = prompt("Enter target column name:");
    if (columnName) {
      setFieldMappings((prev) => ({ ...prev, [columnName]: "" }));
    }
  };

  const applyMapping = () => {
    if (parsedData.length === 0) {
      alert("Parse payload first");
      return;
    }

    const mappedData: any[] = parsedData.map((row: any, index: number) => {
      const mappedRow: any = { id: row.id || index + 1 };
      Object.keys(fieldMappings).forEach((col: string) => {
        const sourceField = fieldMappings[col];
        if (sourceField && row[sourceField] !== undefined) {
          mappedRow[col] = row[sourceField];
        } else {
          mappedRow[col] = "";
        }
      });
      return mappedRow;
    });

    setParsedData(mappedData);
  };

  const exportData = () => {
    if (parsedData.length === 0) {
      alert("No data to export");
      return;
    }
    const jsonString = JSON.stringify(parsedData, null, 2);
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
    <div className="flex flex-1 gap-4 p-4">
      {/* Left Panel: Mapping Settings */}
      <Card className="w-1/2">
        <CardHeader>
          <CardTitle>Data Mapping</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Map incoming data fields to table columns. Auto-detection available.
          </p>
          <div className="space-y-4">
            {Object.keys(fieldMappings).length === 0 && (
              <p className="text-muted-foreground">
                No columns defined. Add one to start mapping.
              </p>
            )}
            {Object.keys(fieldMappings).map((col) => (
              <div key={col}>
                <Label className="block text-sm font-medium mb-1 capitalize">
                  {col} Column
                </Label>
                <Select
                  value={
                    fieldMappings[col as keyof typeof fieldMappings] ||
                    "__none__"
                  }
                  onValueChange={(value) =>
                    handleMappingChange(col, value === "__none__" ? "" : value)
                  }
                >
                  <SelectTrigger className="w-full">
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
            <Button onClick={addColumnMapping} className="w-full">
              Add Target Column
            </Button>
            <Button onClick={autoMapFields} className="w-full">
              Auto-Map Fields
            </Button>
            <Button onClick={applyMapping} className="w-full">
              Apply Mapping
            </Button>
            <Button onClick={exportData} className="w-full">
              Export JSON
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Right Panel: Payload Viewer/Editor */}
      <Card className="w-1/2">
        <CardHeader>
          <CardTitle>Incoming Payload</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Paste JSON payload here to parse and preview.
          </p>
          <Textarea
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            placeholder='Paste JSON array here, e.g., [{"id":1,"title":"Example","category":"Type"}]'
            className="h-48 font-mono text-sm resize-none"
          />

          <Button onClick={handleParsePayload} className="w-full">
            Parse & Preview
          </Button>
          {parsedData.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2">Preview Table</h3>
              <DataTable data={parsedData} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
