import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';

const COLUMNS_FILE = join(process.cwd(), 'lib', 'columns.json');

export async function GET() {
  try {
    const data = await readFile(COLUMNS_FILE, 'utf-8');
    const columns = JSON.parse(data);
    return NextResponse.json(columns);
  } catch (error) {
    return NextResponse.json([], { status: 200 });
  }
}
