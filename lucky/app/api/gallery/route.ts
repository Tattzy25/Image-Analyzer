import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const sql = getDb();
    const { searchParams } = new URL(request.url);
    const featured = searchParams.get("featured");
    const limit = parseInt(searchParams.get("limit") || "50");

    let items;
    if (featured === "true") {
      items = await sql`
        SELECT gi.*, w.name as widget_name 
        FROM gallery_items gi 
        LEFT JOIN widgets w ON w.id = gi.widget_id
        WHERE gi.is_featured = true
        ORDER BY gi.created_at DESC LIMIT ${limit}
      `;
    } else {
      items = await sql`
        SELECT gi.*, w.name as widget_name 
        FROM gallery_items gi 
        LEFT JOIN widgets w ON w.id = gi.widget_id
        ORDER BY gi.created_at DESC LIMIT ${limit}
      `;
    }

    return NextResponse.json(items);
  } catch (error) {
    console.error("Failed to fetch gallery:", error);
    return NextResponse.json(
      { error: "Failed to fetch gallery" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const sql = getDb();
    const body = await request.json();
    const {
      title,
      image_url,
      thumbnail_url,
      widget_id,
      tags,
      is_featured,
      is_public,
    } = body;

    const result = await sql`
      INSERT INTO gallery_items (title, image_url, thumbnail_url, widget_id, tags, is_featured, is_public)
      VALUES (${title || ""}, ${image_url}, ${thumbnail_url || image_url}, ${widget_id || null}, ${tags || []}, ${is_featured || false}, ${is_public !== false})
      RETURNING *
    `;
    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create gallery item:", error);
    return NextResponse.json(
      { error: "Failed to create gallery item" },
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

    await sql`DELETE FROM gallery_items WHERE id = ${parseInt(id)}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete gallery item:", error);
    return NextResponse.json(
      { error: "Failed to delete gallery item" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const sql = getDb();
    const body = await request.json();
    const { id, is_featured, is_public, title, tags } = body;

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const result = await sql`
      UPDATE gallery_items SET
        is_featured = COALESCE(${is_featured ?? null}, is_featured),
        is_public = COALESCE(${is_public ?? null}, is_public),
        title = COALESCE(${title || null}, title),
        tags = COALESCE(${tags || null}, tags)
      WHERE id = ${id} RETURNING *
    `;
    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Failed to update gallery item:", error);
    return NextResponse.json(
      { error: "Failed to update gallery item" },
      { status: 500 },
    );
  }
}
