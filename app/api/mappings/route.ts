import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';

const MAPPINGS_FILE = join(process.cwd(), 'lib', 'mappings.json');

export async function GET() {
  try {
    const data = await readFile(MAPPINGS_FILE, 'utf-8');
    const mappings = JSON.parse(data);
    return NextResponse.json(mappings);
  } catch (error) {
    return NextResponse.json([], { status: 200 });
  }
}
