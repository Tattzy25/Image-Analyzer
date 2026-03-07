"use client";

import * as React from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconCircleCheckFilled,
  IconDotsVertical,
  IconGripVertical,
  IconLayoutColumns,
  IconLoader,
  IconPlus,
  IconPencil,
  IconTrendingUp,
  IconBraces,
  IconTable,
} from "@tabler/icons-react";

import {
  ColumnDef,
  ColumnFiltersState,
  ColumnSizingState,
  HeaderContext,
  type RowSelectionState,
  CellContext,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  Row,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { toast } from "sonner";
import { z } from "zod";

import { useIsMobile } from "@/hooks/use-mobile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@/components/ui/button-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type RowData = Record<string, any> & { id: number };

// Create a separate component for the drag handle
function DragHandle({ id }: { id: number }) {
  const { attributes, listeners } = useSortable({
    id,
  });

  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="text-muted-foreground size-7 hover:bg-transparent"
    >
      <IconGripVertical className="text-muted-foreground size-3" />
      <span className="sr-only">Drag to reorder</span>
    </Button>
  );
}

function DraggableRow({ row }: { row: Row<RowData> }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id,
  });

  return (
    <TableRow
      data-dragging={isDragging}
      ref={setNodeRef}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} className="align-top overflow-hidden">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

export function DataTable({ data: initialData }: { data: RowData[] }) {
  const STATIC_COLUMNS = [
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

  const [data, setData] = React.useState<RowData[]>(() => {
    if (initialData.length > 0) return initialData;
    const emptyRows = [];
    for (let i = 1; i <= 5; i++) {
      const row: RowData = { id: i };
      STATIC_COLUMNS.forEach((col) => {
        row[col] = "";
      });
      emptyRows.push(row);
    }
    return emptyRows;
  });
  const [columnHeaders, setColumnHeaders] = React.useState<{
    [key: string]: string;
  }>(() => {
    const headers: { [key: string]: string } = {};
    STATIC_COLUMNS.forEach((key) => {
      headers[key] = key;
    });
    return headers;
  });
  const [editMode, setEditMode] = React.useState(false);
  const [columnSizing, setColumnSizing] = React.useState<ColumnSizingState>(
    {},
  );
  const headerInputRefs = React.useRef<Record<string, HTMLInputElement | null>>(
    {},
  );
  const cellInputRefs = React.useRef<Record<string, HTMLTextAreaElement | null>>(
    {},
  );
  const [activeEditor, setActiveEditor] = React.useState<{
    key: string;
    kind: "header" | "cell";
    caret: number;
  } | null>(null);

  // Initialize column headers from data keys on mount or data change
  React.useEffect(() => {
    if (initialData.length > 0) {
      const keys = Object.keys(initialData[0]).filter((key) => key !== "id");
      const headers: { [key: string]: string } = {};
      keys.forEach((key) => {
        headers[key] = columnHeaders[key] || key;
      });
      setColumnHeaders(headers);
    }
  }, [initialData]);

  const updateCell = React.useCallback(
    (rowId: number, key: string, value: string) => {
      setData((prev) =>
        prev.map((row) => (row.id === rowId ? { ...row, [key]: value } : row)),
      );
    },
    [],
  );

  const updateHeader = React.useCallback((key: string, value: string) => {
    setColumnHeaders((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleEditMode = () => setEditMode((prev) => !prev);

  React.useLayoutEffect(() => {
    if (!activeEditor) {
      return;
    }

    const target =
      activeEditor.kind === "header"
        ? headerInputRefs.current[activeEditor.key]
        : cellInputRefs.current[activeEditor.key];

    if (!target) {
      return;
    }

    target.focus();
    const caret = Math.min(activeEditor.caret, target.value.length);
    target.setSelectionRange(caret, caret);
  }, [activeEditor, data, columnHeaders]);

  const getDynamicColumns = React.useMemo(() => {
    let dataKeys =
      data.length > 0
        ? Object.keys(data[0]).filter((key) => key !== "id")
        : STATIC_COLUMNS;
    if (dataKeys.length === 0) {
      dataKeys = STATIC_COLUMNS;
    }
    return [
      {
        id: "select",
        size: 48,
        enableResizing: false,
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(Boolean(value))
            }
            aria-label="Select all rows"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
            aria-label={`Select row ${row.original.id}`}
          />
        ),
      },
      {
        id: "drag",
        size: 50,
        enableResizing: false,
        header: () => <div className="sr-only">Drag</div>,
        cell: ({ row }) => <DragHandle id={row.original.id} />,
        enableSorting: false,
        enableHiding: false,
      },
      ...dataKeys.map((key): ColumnDef<RowData> => ({
        accessorKey: key,
        header: ({ column }: HeaderContext<RowData, unknown>) => {
          const headerText = columnHeaders[key] || key;
          if (editMode) {
            return (
              <Input
                value={headerText}
                ref={(node) => {
                  headerInputRefs.current[key] = node;
                }}
                onChange={(e) => {
                  updateHeader(key, e.target.value);
                  setActiveEditor({
                    key,
                    kind: "header",
                    caret: e.target.selectionStart ?? e.target.value.length,
                  });
                }}
                onFocus={(e) => {
                  setActiveEditor({
                    key,
                    kind: "header",
                    caret: e.target.selectionStart ?? e.target.value.length,
                  });
                }}
                onBlur={(e) => {
                  setActiveEditor((current) =>
                    current?.key === key && current.kind === "header"
                      ? null
                      : current,
                  );
                  if (!headerText.trim()) {
                    updateHeader(key, key);
                  }
                }}
                className="h-8 w-full min-w-0 text-xs leading-tight"
              />
            );
          }
          return (
            <span
              className="block overflow-hidden text-ellipsis whitespace-nowrap text-xs leading-tight"
              title={headerText}
            >
              {headerText}
            </span>
          );
        },
        cell: ({ row, column }: CellContext<RowData, unknown>) => {
          const key = column.id;
          const value = row.original[key] || "";
          const cellEditorKey = `${row.original.id}:${key}`;
          return (
            <Textarea
              value={value}
              ref={(node) => {
                cellInputRefs.current[cellEditorKey] = node;
              }}
              onChange={(e) => {
                updateCell(row.original.id, key, e.target.value);
                setActiveEditor({
                  key: cellEditorKey,
                  kind: "cell",
                  caret: e.target.selectionStart ?? e.target.value.length,
                });
              }}
              onFocus={(e) => {
                setActiveEditor({
                  key: cellEditorKey,
                  kind: "cell",
                  caret: e.target.selectionStart ?? e.target.value.length,
                });
              }}
              onBlur={() => {
                setActiveEditor((current) =>
                  current?.key === cellEditorKey && current.kind === "cell"
                    ? null
                    : current,
                );
              }}
              className="min-h-[120px] min-w-0 max-w-full resize-y break-words border-0 bg-transparent p-0 shadow-none whitespace-pre-wrap focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder=""
              aria-label={`${columnHeaders[key] || key} for row ${row.original.id}`}
            />
          );
        },
        size: 150,
        enableHiding: true,
      })),
      {
        id: "actions",
        size: 80,
        enableResizing: false,
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
                size="icon"
              >
                <IconDotsVertical />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-32">
              <DropdownMenuItem
                onClick={() => {
                  /* Edit row logic */
                }}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem>Make a copy</DropdownMenuItem>
              <DropdownMenuItem>Favorite</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() =>
                  setData((prev) =>
                    prev.filter((r) => r.id !== row.original.id),
                  )
                }
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ] as ColumnDef<RowData>[];
  }, [data, editMode, columnHeaders, updateHeader, updateCell]);

  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const sortableId = React.useId();
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  const addRow = () => {
    const nextId = Math.max(...data.map((d) => d.id), 0) + 1;
    const newRow: RowData = { id: nextId };
    const keys =
      data.length > 0 ? Object.keys(data[0]).filter((k) => k !== "id") : [];
    keys.forEach((key) => {
      newRow[key] = "";
    });
    setData((prev) => [...prev, newRow]);
  };

  const addColumn = () => {
    const newKey = `newColumn_${Date.now()}`;
    setColumnHeaders((prev) => ({ ...prev, [newKey]: "New Column" }));
    setData((prev) => prev.map((item) => ({ ...item, [newKey]: "" })));
  };

  const exportToJson = React.useCallback(() => {
    if (data.length === 0) {
      toast.warning("No data to export");
      return;
    }
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "table-data.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Data exported to JSON");
  }, [data]);

  const exportToCsv = React.useCallback(() => {
    if (data.length === 0) {
      toast.warning("No data to export");
      return;
    }
    const headers = Object.keys(data[0] || {});
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const val = row[header];
            const escaped = String(val || "").replace(/"/g, '""');
            return `"${escaped}"`;
          })
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "table-data.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Data exported to CSV");
  }, [data]);

  React.useEffect(() => {
    Object.keys(cellInputRefs.current).forEach((key) => {
      if (!key.includes(":")) {
        return;
      }

      const [rowId] = key.split(":");
      const rowStillExists = data.some((row) => row.id.toString() === rowId);
      if (!rowStillExists) {
        delete cellInputRefs.current[key];
      }
    });
  }, [data]);

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => data?.map(({ id }) => id) || [],
    [data],
  );

  const table = useReactTable({
    data,
    columns: getDynamicColumns,
    state: {
      sorting,
      columnVisibility,
      columnFilters,
      pagination,
      columnSizing,
      rowSelection,
    },
    getRowId: (row) => row.id.toString(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onColumnSizingChange: setColumnSizing,
    onRowSelectionChange: setRowSelection,
    columnResizeMode: "onChange",
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setData((data) => {
        const oldIndex = dataIds.indexOf(active.id);
        const newIndex = dataIds.indexOf(over.id);
        return arrayMove(data, oldIndex, newIndex);
      });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <IconLayoutColumns />
                <span className="hidden lg:inline">Customize Columns</span>
                <span className="lg:hidden">Columns</span>
                <IconChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {table
                .getAllColumns()
                .filter(
                  (column) =>
                    typeof column.accessorFn !== "undefined" &&
                    column.getCanHide(),
                )
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" onClick={addRow}>
            <IconPlus />
            <span className="hidden lg:inline">+ Row</span>
            <span className="lg:hidden">+ Row</span>
          </Button>
          <Button variant="outline" size="sm" onClick={addColumn}>
            <IconPlus />
            <span className="hidden lg:inline">+ Column</span>
            <span className="lg:hidden">+ Column</span>
          </Button>
          <Button variant="outline" size="sm" onClick={toggleEditMode}>
            <IconPencil />
            <span className="hidden lg:inline">Edit Headers</span>
            <span className="lg:hidden">Edit</span>
          </Button>
        </div>
        <ButtonGroup orientation="horizontal">
          <Button variant="outline" size="sm" onClick={exportToJson}>
            <IconBraces className="size-4" />
            <span className="hidden lg:inline">Export JSON</span>
            <span className="lg:hidden">JSON</span>
          </Button>
          <ButtonGroupSeparator orientation="vertical" />
          <Button variant="outline" size="sm" onClick={exportToCsv}>
            <IconTable className="size-4" />
            <span className="hidden lg:inline">Export CSV</span>
            <span className="lg:hidden">CSV</span>
          </Button>
        </ButtonGroup>
      </div>

      <div className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <DndContext
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
            sensors={sensors}
            id={sortableId}
          >
            <Table
              className="table-fixed"
              style={{ width: Math.max(table.getTotalSize(), 1100) }}
            >
              <TableHeader className="bg-muted sticky top-0 z-10">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead
                          key={header.id}
                          colSpan={header.colSpan}
                          style={{ width: header.getSize() }}
                          className="relative overflow-hidden align-top"
                        >
                          <div className="min-w-0 overflow-hidden pr-2">
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                          </div>
                          {header.column.getCanResize() ? (
                            <div
                              onDoubleClick={() => header.column.resetSize()}
                              onMouseDown={header.getResizeHandler()}
                              onTouchStart={header.getResizeHandler()}
                              className="bg-border absolute top-0 right-0 h-full w-1 cursor-col-resize select-none touch-none"
                              aria-hidden="true"
                            />
                          ) : null}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  <SortableContext
                    items={dataIds}
                    strategy={verticalListSortingStrategy}
                  >
                    {table.getRowModel().rows.map((row) => (
                      <DraggableRow key={row.id} row={row} />
                    ))}
                  </SortableContext>
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={table.getAllColumns().length}
                      className="h-24 text-center"
                    >
                      No results.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </DndContext>
        </div>
        <div className="flex items-center justify-between px-4">
          <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
            {table.getFilteredRowModel().rows.length} row(s).
          </div>
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              <Label htmlFor="rows-per-page" className="text-sm font-medium">
                Rows per page
              </Label>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                  <SelectValue
                    placeholder={table.getState().pagination.pageSize}
                  />
                </SelectTrigger>
                <SelectContent side="top">
                  {[10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-fit items-center justify-center text-sm font-medium">
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()}
            </div>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to first page</span>
                <IconChevronsLeft />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to previous page</span>
                <IconChevronLeft />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to next page</span>
                <IconChevronRight />
              </Button>
              <Button
                variant="outline"
                className="hidden size-8 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to last page</span>
                <IconChevronsRight />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--primary)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

function TableCellViewer({
  item,
  onUpdate,
}: {
  item: RowData;
  onUpdate: (updates: Partial<RowData>) => void;
}) {
  const isMobile = useIsMobile();
  const [formData, setFormData] = React.useState(item);

  React.useEffect(() => {
    setFormData(item);
  }, [item]);

  const handleSubmit = () => {
    onUpdate(formData);
  };

  return (
    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild>
        <Button variant="link" className="text-foreground w-fit px-0 text-left">
          {item.header}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="gap-1">
          <DrawerTitle>{item.header}</DrawerTitle>
          <DrawerDescription>
            Showing total visitors for the last 6 months
          </DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
          {!isMobile && (
            <>
              <ChartContainer
                config={chartConfig}
                suppressHydrationWarning={true}
              >
                <AreaChart
                  accessibilityLayer
                  data={chartData}
                  margin={{
                    left: 0,
                    right: 10,
                  }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => value.slice(0, 3)}
                    hide
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Area
                    dataKey="mobile"
                    type="natural"
                    fill="var(--color-mobile)"
                    fillOpacity={0.6}
                    stroke="var(--color-mobile)"
                    stackId="a"
                  />
                  <Area
                    dataKey="desktop"
                    type="natural"
                    fill="var(--color-desktop)"
                    fillOpacity={0.4}
                    stroke="var(--color-desktop)"
                    stackId="a"
                  />
                </AreaChart>
              </ChartContainer>
              <Separator />
              <div className="grid gap-2">
                <div className="flex gap-2 leading-none font-medium">
                  Trending up by 5.2% this month{" "}
                  <IconTrendingUp className="size-4" />
                </div>
              </div>
              <Separator />
            </>
          )}
          <form className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              <Label htmlFor="header">Header</Label>
              <Input
                id="header"
                value={formData.header}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, header: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-3">
                <Label htmlFor="type">Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, type: value }))
                  }
                >
                  <SelectTrigger id="type" className="w-full">
                    <SelectValue placeholder="Select a type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Table of Contents">
                      Table of Contents
                    </SelectItem>
                    <SelectItem value="Executive Summary">
                      Executive Summary
                    </SelectItem>
                    <SelectItem value="Technical Approach">
                      Technical Approach
                    </SelectItem>
                    <SelectItem value="Design">Design</SelectItem>
                    <SelectItem value="Capabilities">Capabilities</SelectItem>
                    <SelectItem value="Focus Documents">
                      Focus Documents
                    </SelectItem>
                    <SelectItem value="Narrative">Narrative</SelectItem>
                    <SelectItem value="Cover Page">Cover Page</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, status: value }))
                  }
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Done">Done</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Not Started">Not Started</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-3">
                <Label htmlFor="target">Target</Label>
                <Input
                  id="target"
                  value={formData.target}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, target: e.target.value }))
                  }
                />
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="limit">Limit</Label>
                <Input
                  id="limit"
                  value={formData.limit}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, limit: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Label htmlFor="reviewer">Reviewer</Label>
              <Select
                value={formData.reviewer}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, reviewer: value }))
                }
              >
                <SelectTrigger id="reviewer" className="w-full">
                  <SelectValue placeholder="Select a reviewer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Eddie Lake">Eddie Lake</SelectItem>
                  <SelectItem value="Jamik Tashpulatov">
                    Jamik Tashpulatov
                  </SelectItem>
                  <SelectItem value="Emily Whalen">Emily Whalen</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </form>
        </div>
        <DrawerFooter>
          <Button type="button" onClick={handleSubmit}>
            Submit
          </Button>
          <DrawerClose asChild>
            <Button variant="outline" type="button">
              Done
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
