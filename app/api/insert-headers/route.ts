import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile, stat } from 'fs/promises';
import { join } from 'path';

const COLUMNS_FILE = join(process.cwd(), 'lib', 'columns.json');

async function getColumnsFile() {
  try {
    await stat(COLUMNS_FILE);
  } catch {
    await writeFile(COLUMNS_FILE, JSON.stringify([], null, 2));
  }
  const data = await readFile(COLUMNS_FILE, 'utf-8');
  return JSON.parse(data);
}

async function saveColumnsFile(data: any[]) {
  await writeFile(COLUMNS_FILE, JSON.stringify(data, null, 2));
}

export async function POST(request: NextRequest) {
  try {
    const { headers } = await request.json();
    if (
      !Array.isArray(headers) ||
      !headers.every((h) => typeof h === 'string')
    ) {
      return NextResponse.json(
        { error: 'Invalid headers array' },
        { status: 400 }
      );
    }
    const columns = await getColumnsFile();
    const newColumns = headers.map((name, index) => ({
      id: `in-col-${Date.now()}-${index}`,
      name,
      width: 200,
    }));
    const updatedColumns = [...columns, ...newColumns];
    await saveColumnsFile(updatedColumns);
    return NextResponse.json(
      { success: true, columns: updatedColumns },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error inserting headers:', error);
    return NextResponse.json(
      { error: 'Failed to insert headers' },
      { status: 500 }
    );
  }
}
