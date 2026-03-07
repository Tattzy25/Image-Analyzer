import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const sql = getDb();
    const widgets = await sql`SELECT * FROM widgets ORDER BY id ASC`;
    return NextResponse.json(widgets);
  } catch (error) {
    console.error("Failed to fetch widgets:", error);
    return NextResponse.json(
      { error: "Failed to fetch widgets" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const sql = getDb();
    const body = await request.json();
    const {
      name,
      slug,
      subdomain,
      description,
      widget_type,
      shopify_page_handle,
      config,
    } = body;

    const result = await sql`
      INSERT INTO widgets (name, slug, subdomain, description, widget_type, shopify_page_handle, config)
      VALUES (${name}, ${slug}, ${subdomain}, ${description || ""}, ${widget_type || "generator"}, ${shopify_page_handle || ""}, ${JSON.stringify(config || {})})
      RETURNING *
    `;
    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create widget:", error);
    return NextResponse.json(
      { error: "Failed to create widget" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const sql = getDb();
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Widget ID is required" },
        { status: 400 },
      );
    }

    if (updates.status) {
      const result = await sql`
        UPDATE widgets SET status = ${updates.status}, updated_at = NOW() WHERE id = ${id} RETURNING *
      `;
      return NextResponse.json(result[0]);
    }

    if (updates.config) {
      const result = await sql`
        UPDATE widgets SET config = ${JSON.stringify(updates.config)}, updated_at = NOW() WHERE id = ${id} RETURNING *
      `;
      return NextResponse.json(result[0]);
    }

    if (updates.name || updates.subdomain || updates.description) {
      const result = await sql`
        UPDATE widgets SET 
          name = COALESCE(${updates.name || null}, name),
          subdomain = COALESCE(${updates.subdomain || null}, subdomain),
          description = COALESCE(${updates.description || null}, description),
          updated_at = NOW()
        WHERE id = ${id} RETURNING *
      `;
      return NextResponse.json(result[0]);
    }

    return NextResponse.json(
      { error: "No valid updates provided" },
      { status: 400 },
    );
  } catch (error) {
    console.error("Failed to update widget:", error);
    return NextResponse.json(
      { error: "Failed to update widget" },
      { status: 500 },
    );
  }
}
