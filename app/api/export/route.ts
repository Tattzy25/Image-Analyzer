import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';

const DATA_FILE = join(process.cwd(), 'lib', 'incoming-data.json');
const MAPPINGS_FILE = join(process.cwd(), 'lib', 'mappings.json');

function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => {
    if (current === undefined || current === null) return undefined;
    return current[key];
  }, obj);
}

async function getDataFile() {
  try {
    const data = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function getMappingsFile() {
  try {
    const data = await readFile(MAPPINGS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function generateCSV(rows: any[], columns: any[]) {
  if (rows.length === 0) return '';
  const headers = columns.map((c) => c.name).join(',');
  const csvRows = rows.map((row) =>
    columns
      .map((c) => JSON.stringify(row[c.id] || '').replace(/"/g, '""'))
      .join(',')
  );
  return [headers, ...csvRows].join('\n');
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');
    if (!['csv', 'json'].includes(format || '')) {
      return NextResponse.json({ error: 'Invalid format' }, { status: 400 });
    }

    const payloads = await getDataFile();
    const mappings = await getMappingsFile();

    // Assume default columns if needed, but for export, use mappings to build rows
    const processedRows = payloads.map((payload: any) => {
      const row: any = {};
      mappings.forEach((m: any) => {
        row[m.columnId] = getNestedValue(payload, m.incomingKey);
      });
      return row;
    });

    if (format === 'json') {
      return new NextResponse(JSON.stringify(processedRows, null, 2), {
        headers: { 'Content-Type': 'application/json' },
      });
    } else {
      // For CSV, need columns for headers. Fetch columns
      const COLUMNS_FILE = join(process.cwd(), 'lib', 'columns.json');
      let columns = [];
      try {
        const colData = await readFile(COLUMNS_FILE, 'utf-8');
        columns = JSON.parse(colData);
      } catch {
        columns = []; // or default
      }
      const csv = generateCSV(processedRows, columns);
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename=data.csv',
        },
      });
    }
  } catch (error) {
    console.error('Error exporting data:', error);
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    );
  }
}
