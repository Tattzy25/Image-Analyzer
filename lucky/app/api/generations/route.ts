import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const sql = getDb();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "50");
    const widget_id = searchParams.get("widget_id");

    let generations;
    if (widget_id) {
      generations = await sql`
        SELECT g.*, w.name as widget_name 
        FROM generations g 
        LEFT JOIN widgets w ON w.id = g.widget_id
        WHERE g.widget_id = ${parseInt(widget_id)}
        ORDER BY g.created_at DESC LIMIT ${limit}
      `;
    } else {
      generations = await sql`
        SELECT g.*, w.name as widget_name 
        FROM generations g 
        LEFT JOIN widgets w ON w.id = g.widget_id
        ORDER BY g.created_at DESC LIMIT ${limit}
      `;
    }

    return NextResponse.json(generations);
  } catch (error) {
    console.error("Failed to fetch generations:", error);
    return NextResponse.json(
      { error: "Failed to fetch generations" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const sql = getDb();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    await sql`DELETE FROM generations WHERE id = ${parseInt(id)}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete generation:", error);
    return NextResponse.json(
      { error: "Failed to delete generation" },
      { status: 500 },
    );
  }
}
