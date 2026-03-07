import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const sql = getDb();
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get("days") || "30");

    const analytics = await sql`
      SELECT 
        wa.date,
        wa.views,
        wa.generations,
        wa.errors,
        wa.avg_response_ms,
        w.name as widget_name,
        w.slug as widget_slug
      FROM widget_analytics wa
      JOIN widgets w ON w.id = wa.widget_id
      WHERE wa.date >= CURRENT_DATE - ${days}
      ORDER BY wa.date DESC
    `;

    const totals = await sql`
      SELECT 
        COALESCE(SUM(views), 0) as total_views,
        COALESCE(SUM(generations), 0) as total_generations,
        COALESCE(SUM(errors), 0) as total_errors,
        COALESCE(AVG(avg_response_ms), 0) as avg_response_ms
      FROM widget_analytics
      WHERE date >= CURRENT_DATE - ${days}
    `;

    return NextResponse.json({ analytics, totals: totals[0] });
  } catch (error) {
    console.error("Failed to fetch analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 },
    );
  }
}
