import crypto from "crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  const sbUrl = process.env.SUPABASE_URL;
  const sbServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secret || !sbUrl || !sbServiceKey) {
    return res.status(500).json({ error: "Server webhook environment variables missing." });
  }

  const signature = req.headers["x-paystack-signature"];
  const rawBody = JSON.stringify(req.body || {});
  const hash = crypto.createHmac("sha512", secret).update(rawBody).digest("hex");

  if (!signature || signature !== hash) {
    return res.status(401).json({ error: "Invalid signature" });
  }

  const event = req.body;
  if (event?.event !== "charge.success") {
    return res.status(200).json({ received: true });
  }

  const reference = event.data?.reference;
  const amountZar = (Number(event.data?.amount) || 0) / 100;
  const items = Array.isArray(event.data?.metadata?.items) ? event.data.metadata.items : [];
  const userId = event.data?.metadata?.user_id || null;

  if (!userId || !items.length || !reference) {
    return res.status(200).json({ received: true, note: "Missing metadata user_id/items" });
  }

  const rows = items.map((sku, idx) => ({
    user_id: userId,
    sku,
    amount_zar: amountZar / items.length,
    paystack_reference: idx === 0 ? reference : `${reference}-${idx}`,
    status: "paid"
  }));

  await fetch(`${sbUrl}/rest/v1/purchases`, {
    method: "POST",
    headers: {
      apikey: sbServiceKey,
      Authorization: `Bearer ${sbServiceKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates"
    },
    body: JSON.stringify(rows)
  });

  return res.status(200).json({ received: true });
}

