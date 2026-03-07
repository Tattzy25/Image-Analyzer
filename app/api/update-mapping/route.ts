import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile, stat } from 'fs/promises';
import { join } from 'path';

const MAPPINGS_FILE = join(process.cwd(), 'lib', 'mappings.json');

async function getMappingsFile() {
  try {
    await stat(MAPPINGS_FILE);
  } catch {
    await writeFile(MAPPINGS_FILE, JSON.stringify([], null, 2));
  }
  const data = await readFile(MAPPINGS_FILE, 'utf-8');
  return JSON.parse(data);
}

async function saveMappingsFile(data: any[]) {
  await writeFile(MAPPINGS_FILE, JSON.stringify(data, null, 2));
}

export async function POST(request: NextRequest) {
  try {
    const { key, columnId } = await request.json();
    if (typeof key !== 'string' || typeof columnId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid key or columnId' },
        { status: 400 }
      );
    }
    let mappings = await getMappingsFile();
    const existingIndex = mappings.findIndex((m: any) => m.incomingKey === key);
    if (existingIndex > -1) {
      mappings[existingIndex] = {
        ...mappings[existingIndex],
        incomingKey: key,
        columnId,
      };
    } else {
      mappings.push({ id: `map-${Date.now()}`, incomingKey: key, columnId });
    }
    await saveMappingsFile(mappings);
    return NextResponse.json({ success: true, mappings }, { status: 200 });
  } catch (error) {
    console.error('Error updating mapping:', error);
    return NextResponse.json(
      { error: 'Failed to update mapping' },
      { status: 500 }
    );
  }
}
