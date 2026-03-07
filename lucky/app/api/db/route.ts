import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const sql = getDb();

    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `;

    const counts: Record<string, number> = {};
    for (const table of tables) {
      const result =
        await sql`SELECT COUNT(*)::int as count FROM ${sql(table.table_name)}`;
      counts[table.table_name] = result[0]?.count || 0;
    }

    return NextResponse.json({
      connected: true,
      tables: tables.map((t) => (t as { table_name: string }).table_name),
      counts,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database health check failed:", error);
    return NextResponse.json(
      {
        connected: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const sql = getDb();
    const body = await request.json();
    const { query } = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Query string is required" },
        { status: 400 },
      );
    }

    // Only allow SELECT for safety
    const trimmed = query.trim().toUpperCase();
    if (!trimmed.startsWith("SELECT")) {
      return NextResponse.json(
        { error: "Only SELECT queries are allowed for safety" },
        { status: 400 },
      );
    }

    const template = Object.assign([query], {
      raw: [query],
    }) as TemplateStringsArray;
    const result = await sql(template);
    return NextResponse.json({ rows: result, count: result.length });
  } catch (error) {
    console.error("Query failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Query failed" },
      { status: 500 },
    );
  }
}
