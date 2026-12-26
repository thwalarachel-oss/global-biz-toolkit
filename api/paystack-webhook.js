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
  const metadata = event.data?.metadata || {};
  const userId = metadata.user_id || null;
  const plan = metadata.plan || null;
  const items = Array.isArray(metadata.items) ? metadata.items : [];

  if (!userId || !reference) {
    return res.status(200).json({ received: true, note: "Missing metadata user_id or reference" });
  }

  const sbHeaders = {
    apikey: sbServiceKey,
    Authorization: `Bearer ${sbServiceKey}`,
    "Content-Type": "application/json"
  };

  // 1. Handle Growing Business Pro upgrade
  if (plan === "pro_monthly" || plan === "pro_annual") {
    await fetch(`${sbUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
      method: "PATCH",
      headers: sbHeaders,
      body: JSON.stringify({
        plan_tier: "pro",
        updated_at: new Date().toISOString()
      })
    });

    await fetch(`${sbUrl}/rest/v1/purchases`, {
      method: "POST",
      headers: { ...sbHeaders, Prefer: "resolution=ignore-duplicates" },
      body: JSON.stringify([{
        user_id: userId,
        sku: plan,
        amount_zar: amountZar,
        paystack_reference: reference,
        status: "paid"
      }])
    });

    return res.status(200).json({ received: true, upgraded: "pro" });
  }

  // 2. Handle one-time toolkit purchases
  if (items.length) {
    const rows = items.map((sku, idx) => ({
      user_id: userId,
      sku,
      amount_zar: amountZar / items.length,
      paystack_reference: idx === 0 ? reference : `${reference}-${idx}`,
      status: "paid"
    }));

    await fetch(`${sbUrl}/rest/v1/purchases`, {
      method: "POST",
      headers: { ...sbHeaders, Prefer: "resolution=ignore-duplicates" },
      body: JSON.stringify(rows)
    });
  }

  return res.status(200).json({ received: true });
}

