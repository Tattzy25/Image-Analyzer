import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import crypto from "crypto";

const SECRET = process.env.SHOPIFY_CUSTOMER_WEBHOOK_SECRET || "";

async function verifyShopifySignature(request: NextRequest, body: string) {
  const hmac = request.headers.get("x-shopify-hmac-sha256");
  if (!hmac || !SECRET) return false;
  const hash = crypto
    .createHmac("sha256", SECRET)
    .update(body, "utf8")
    .digest("base64");
  return crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(hash));
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();

    const isValid = await verifyShopifySignature(request, rawBody);
    if (!isValid) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const topic = request.headers.get("x-shopify-topic") || "unknown";
    const sql = getDb();

    const { id, email, first_name, last_name, credits, is_active } = payload;

    await sql`
      INSERT INTO shopify_customers (shopify_id, email, first_name, last_name, credits, is_active, created_at, updated_at)
      VALUES (${id}, ${email}, ${first_name || null}, ${last_name || null}, ${credits ?? 0}, ${is_active ?? true}, NOW(), NOW())
      ON CONFLICT (shopify_id)
      DO UPDATE SET
        email = EXCLUDED.email,
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        credits = EXCLUDED.credits,
        is_active = EXCLUDED.is_active,
        updated_at = NOW()
    `;

    // Log the sync
    await sql`
      INSERT INTO shopify_sync_log (sync_type, status, items_synced, completed_at)
      VALUES (${topic}, 'completed', 1, NOW())
    `;

    return NextResponse.json(
      { message: "Customer synced to Neon" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Webhook error:", error);

    try {
      const sql = getDb();
      await sql`
        INSERT INTO shopify_sync_log (sync_type, status, error_message, completed_at)
        VALUES ('webhook', 'failed', ${error instanceof Error ? error.message : "Unknown error"}, NOW())
      `;
    } catch {
      // silently fail on logging
    }

    return NextResponse.json({ error: "Failed to sync" }, { status: 500 });
  }
}
