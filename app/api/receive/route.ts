import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile, stat } from 'fs/promises';
import { join } from 'path';

const DATA_FILE = join(process.cwd(), 'lib', 'incoming-data.json');

async function getDataFile() {
  try {
    await stat(DATA_FILE);
  } catch {
    await writeFile(DATA_FILE, JSON.stringify([], null, 2));
  }
  const data = await readFile(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

async function saveDataFile(data: any[]) {
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const data = await getDataFile();
    data.push({ ...payload, receivedAt: new Date().toISOString() });
    await saveDataFile(data);
    return NextResponse.json(
      { success: true, message: 'Data received successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error receiving data:', error);
    return NextResponse.json(
      { error: 'Failed to receive data' },
      { status: 500 }
    );
  }
}
