import { NextResponse } from 'next/server';
import { readFile, stat } from 'fs/promises';
import { join } from 'path';

const DATA_FILE = join(process.cwd(), 'lib', 'incoming-data.json');

async function getDataFile() {
  try {
    await stat(DATA_FILE);
  } catch {
    return [];
  }
  const data = await readFile(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

export async function GET() {
  try {
    const data = await getDataFile();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching data:', error);
    return NextResponse.json([], { status: 500 });
  }
}
