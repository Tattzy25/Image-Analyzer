import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsedLimit = parseInt(searchParams.get("limit") || "100");
    const parsedOffset = parseInt(searchParams.get("offset") || "0");
    const limit =
      isNaN(parsedLimit) || parsedLimit < 1 ? 100 : Math.min(parsedLimit, 500);
    const offset = isNaN(parsedOffset) || parsedOffset < 0 ? 0 : parsedOffset;

    const sql = getDb();
    const customers = await sql`
      SELECT shopify_id, email, first_name, last_name,
             credits, is_active, created_at, updated_at
      FROM shopify_customers
      ORDER BY updated_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const countResult =
      await sql`SELECT COUNT(*) as total FROM shopify_customers`;
    const total = countResult[0]?.total || 0;

    return NextResponse.json({ customers, total });
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 },
    );
  }
}
