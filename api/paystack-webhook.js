// api/paystack/webhook.js
import crypto from "crypto";

const CATALOG_ZAR = {
  "business-in-a-box": 399,
  "starter-pack": 199,
  "doc-bundle": 149,
  "finance-control": 129,
  "growth-kit": 199,
};

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).send("Method not allowed");
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secretKey || !supabaseUrl || !serviceKey) {
    return res.status(500).json({ error: "Missing server environment variables." });
  }

  const rawBody = await readRawBody(req);
  const signature = req.headers["x-paystack-signature"];
  const expected = crypto
    .createHmac("sha512", secretKey)
    .update(rawBody)
    .digest("hex");

  if (!signature || signature !== expected) {
    return res.status(401).json({ error: "Invalid Paystack signature." });
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }

  if (event?.event !== "charge.success") {
    return res.status(200).json({ received: true, ignored: event?.event || "unknown" });
  }

  const tx = event.data || {};
  const sku = tx.metadata?.product_code;
  const expectedZar = CATALOG_ZAR[sku];
  const paidZar = Number(tx.amount || 0) / 100;
  const email = String(tx.customer?.email || "").trim().toLowerCase();

  if (!sku || !expectedZar || tx.currency !== "ZAR" || paidZar < expectedZar) {
    return res.status(400).json({ error: "Amount, currency, or SKU mismatch." });
  }

  const record = {
    buyer_email: email,
    sku,
    amount_zar: paidZar,
    currency: tx.currency,
    provider: "paystack",
    provider_ref: tx.reference,
    status: "paid",
    paid_at: tx.paid_at || new Date().toISOString(),
  };

  const dbRes = await fetch(`${supabaseUrl}/rest/v1/digital_orders?on_conflict=provider_ref`, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(record),
  });

  if (!dbRes.ok) {
    const details = await dbRes.text();
    return res.status(502).json({ error: "Failed to record order.", details });
  }

  return res.status(200).json({ received: true });
}

