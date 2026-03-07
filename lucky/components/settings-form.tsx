"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
type SettingsMap = Record<string, unknown>;

function isBoolean(val: unknown): val is boolean {
  return val === true || val === false;
}

function parseBool(val: unknown): boolean {
  if (typeof val === "boolean") return val;
  if (val === "true" || val === '"true"') return true;
  if (val === "false" || val === '"false"') return false;
  return false;
}

function parseNum(val: unknown): number {
  if (typeof val === "number") return val;
  const n = Number(val);
  return Number.isNaN(n) ? 0 : n;
}

export function SettingsForm() {
  const [settings, setSettings] = useState<SettingsMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = (await res.json()) as SettingsMap;
      setSettings(data);
    } catch {
      toast.error("Failed to load settings");
      setSettings({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSetting = useCallback(
    async (key: string, value: unknown) => {
      if (!settings) return;
      setSaving(true);
      try {
        const res = await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, value }),
        });
        if (!res.ok) throw new Error("Failed to update");
        setSettings((prev) =>
          prev ? { ...prev, [key]: value } : { [key]: value },
        );
        toast.success("Setting saved");
      } catch {
        toast.error("Failed to save setting");
      } finally {
        setSaving(false);
      }
    },
    [settings],
  );

  if (loading || !settings) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const keys = Object.keys(settings).sort();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
        <CardDescription>
          Configure system behavior. Changes are saved automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldSet>
          <FieldGroup>
            {keys.map((key) => {
              const val = settings[key];
              const isBool =
                isBoolean(val) ||
                val === "true" ||
                val === "false" ||
                val === '"true"' ||
                val === '"false"';
              const isNum =
                typeof val === "number" ||
                (typeof val === "string" &&
                  /^\d+$/.test(String(val).replace(/"/g, "")));
              const isStatus = key.toLowerCase().includes("status");

              if (isBool) {
                const checked = parseBool(val);
                return (
                  <Field key={key} orientation="horizontal">
                    <FieldLabel htmlFor={key}>
                      {key.replace(/_/g, " ")}
                    </FieldLabel>
                    <div className="flex items-center gap-2">
                      <Switch
                        id={key}
                        checked={checked}
                        disabled={saving}
                        onCheckedChange={(c) => updateSetting(key, c)}
                      />
                    </div>
                  </Field>
                );
              }

              if (isNum) {
                const numVal = parseNum(val);
                return (
                  <Field key={key} orientation="vertical">
                    <FieldLabel htmlFor={key}>
                      {key.replace(/_/g, " ")}
                    </FieldLabel>
                    <Input
                      id={key}
                      type="number"
                      value={numVal}
                      disabled={saving}
                      onChange={(e) =>
                        updateSetting(key, parseInt(e.target.value, 10) || 0)
                      }
                      onBlur={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v)) updateSetting(key, v);
                      }}
                    />
                  </Field>
                );
              }

              if (isStatus && typeof val === "string") {
                const strVal = String(val).replace(/"/g, "");
                return (
                  <Field key={key} orientation="vertical">
                    <FieldLabel>{key.replace(/_/g, " ")}</FieldLabel>
                    <Select
                      value={strVal}
                      onValueChange={(v) => updateSetting(key, v)}
                      disabled={saving}
                    >
                      <SelectTrigger id={key} className="w-full max-w-xs">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                );
              }

              return (
                <Field key={key} orientation="vertical">
                  <FieldLabel htmlFor={key}>
                    {key.replace(/_/g, " ")}
                  </FieldLabel>
                  <Input
                    id={key}
                    value={String(val ?? "").replace(/"/g, "")}
                    disabled={saving}
                    onChange={(e) => updateSetting(key, e.target.value)}
                    onBlur={(e) => updateSetting(key, e.target.value)}
                  />
                </Field>
              );
            })}
          </FieldGroup>
        </FieldSet>
        {keys.length === 0 && (
          <p className="text-muted-foreground text-sm">No settings found.</p>
        )}
      </CardContent>
    </Card>
  );
}
