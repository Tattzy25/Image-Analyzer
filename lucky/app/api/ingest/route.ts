import { NextRequest, NextResponse } from "next/server";
import { writeFileSync, readFileSync, existsSync } from "fs";
import { join } from "path";

const DATA_DIR = join(process.cwd(), "app", "data");
const MAPPINGS_FILE = join(DATA_DIR, "mappings.json");
const TABLE_DATA_FILE = join(DATA_DIR, "table-data.json");

// Ensure data directory exists
if (!existsSync(DATA_DIR)) {
  import("fs").then((fs) => fs.mkdirSync(DATA_DIR, { recursive: true }));
}

// Default mappings if file doesn't exist
function getMappings() {
  if (!existsSync(MAPPINGS_FILE)) {
    const defaultMappings = {};
    writeFileSync(MAPPINGS_FILE, JSON.stringify(defaultMappings, null, 2));
    return defaultMappings;
  }
  return JSON.parse(readFileSync(MAPPINGS_FILE, "utf-8"));
}

// Update or get table data
function getTableData() {
  if (!existsSync(TABLE_DATA_FILE)) {
    const defaultData = [];
    writeFileSync(TABLE_DATA_FILE, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  return JSON.parse(readFileSync(TABLE_DATA_FILE, "utf-8"));
}

function updateTableData(newData: any[]) {
  writeFileSync(TABLE_DATA_FILE, JSON.stringify(newData, null, 2));
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { headers, rows, domain } = body; // domain could be analyze.tattty.com or localhost

    if (!headers || !rows) {
      return NextResponse.json(
        { error: "Missing headers or rows" },
        { status: 400 },
      );
    }

    const mappings = getMappings();
    const tableData = getTableData();

    // Map incoming headers to custom names/columns
    const mappedHeaders = headers.map((header: string) => {
      const customName = mappings[header] || header; // If no mapping, use original
      return customName;
    });

    // For each row, create mapped row
    const mappedRows = rows.map((row: any, rowIndex: number) => {
      const mappedRow: any = { id: tableData.length + rowIndex + 1 }; // Assign ID
      headers.forEach((header: string, index: number) => {
        const customName = mappedHeaders[index];
        mappedRow[customName] = row[header] || "";
      });
      return mappedRow;
    });

    // Append to existing table data
    const updatedData = [...tableData, ...mappedRows];
    updateTableData(updatedData);

    return NextResponse.json({
      success: true,
      mappedHeaders,
      updatedDataLength: updatedData.length,
    });
  } catch (error) {
    console.error("Ingestion error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// Optional GET to fetch current table data
export async function GET() {
  const tableData = getTableData();
  return NextResponse.json({ data: tableData });
}
