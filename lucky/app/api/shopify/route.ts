import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

const SHOPIFY_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN || "";
const SHOPIFY_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN || "";

async function shopifyFetch(endpoint: string) {
  const url = `https://${SHOPIFY_DOMAIN}/admin/api/2024-01/${endpoint}`;
  const res = await fetch(url, {
    headers: {
      "X-Shopify-Access-Token": SHOPIFY_TOKEN,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`Shopify API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const resource = searchParams.get("resource") || "products";
    const limit = searchParams.get("limit") || "50";

    if (!SHOPIFY_DOMAIN || !SHOPIFY_TOKEN) {
      return NextResponse.json(
        {
          error: "Shopify not configured",
          message:
            "Set SHOPIFY_STORE_DOMAIN and SHOPIFY_ACCESS_TOKEN environment variables",
          configured: false,
        },
        { status: 200 },
      );
    }

    let data;
    switch (resource) {
      case "products":
        data = await shopifyFetch(`products.json?limit=${limit}`);
        break;
      case "orders":
        data = await shopifyFetch(`orders.json?limit=${limit}&status=any`);
        break;
      case "customers":
        data = await shopifyFetch(`customers.json?limit=${limit}`);
        break;
      case "pages":
        data = await shopifyFetch(`pages.json?limit=${limit}`);
        break;
      case "shop":
        data = await shopifyFetch("shop.json");
        break;
      default:
        return NextResponse.json(
          { error: "Unknown resource" },
          { status: 400 },
        );
    }

    // Log the sync
    const sql = getDb();
    await sql`
      INSERT INTO shopify_sync_log (sync_type, status, items_synced, completed_at)
      VALUES (${resource}, 'completed', ${Array.isArray(data[resource]) ? data[resource].length : 1}, NOW())
    `;

    return NextResponse.json({ ...data, configured: true });
  } catch (error) {
    console.error("Shopify API error:", error);

    try {
      const sql = getDb();
      await sql`
        INSERT INTO shopify_sync_log (sync_type, status, error_message, completed_at)
        VALUES ('fetch', 'failed', ${error instanceof Error ? error.message : "Unknown error"}, NOW())
      `;
    } catch {
      // silently fail on logging
    }

    return NextResponse.json(
      { error: "Shopify API request failed", configured: true },
      { status: 500 },
    );
  }
}
