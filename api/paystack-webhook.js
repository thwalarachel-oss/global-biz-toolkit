import crypto from "crypto";

export const config = {
  api: {
    bodyParser: false,
  },
};

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  const sbUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const sbServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secret || !sbUrl || !sbServiceKey) {
    return res.status(500).json({ error: "Server webhook environment variables missing." });
  }

  let rawBuffer;
  try {
    rawBuffer = await readRawBody(req);
  } catch {
    return res.status(400).json({ error: "Unable to read request body." });
  }

  const signature = req.headers["x-paystack-signature"];
  const expectedHash = crypto
    .createHmac("sha512", secret)
    .update(rawBuffer)
    .digest("hex");

  const sigBuf = Buffer.from(String(signature || ""), "utf8");
  const hashBuf = Buffer.from(expectedHash, "utf8");
  if (sigBuf.length !== hashBuf.length || !crypto.timingSafeEqual(sigBuf, hashBuf)) {
    return res.status(401).json({ error: "Invalid signature" });
  }

  let event;
  try {
    event = JSON.parse(rawBuffer.toString("utf8"));
  } catch {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }

  if (event?.event !== "charge.success") {
    return res.status(200).json({ received: true });
  }

  const data = event.data || {};
  const reference = data.reference;
  const amountZar = (Number(data.amount) || 0) / 100;
  const metadata = data.metadata || {};
  const email = data.customer?.email || null;
  const plan = metadata.plan || null;
  const items = Array.isArray(metadata.items) ? metadata.items : [];

  const sbHeaders = {
    apikey: sbServiceKey,
    Authorization: `Bearer ${sbServiceKey}`,
    "Content-Type": "application/json",
  };

  // Resolve userId from metadata or Supabase Auth by customer email
  let userId = metadata.user_id || null;
  if (!userId && email) {
    const lookupRes = await fetch(
      `${sbUrl}/auth/v1/admin/users?per_page=1000`,
      { headers: sbHeaders }
    );
    if (lookupRes.ok) {
      const lookupData = await lookupRes.json().catch(() => ({}));
      // Exact match only: never fall back to the first account in the list.
      const matched = (Array.isArray(lookupData?.users) ? lookupData.users : [])
        .find((u) => String(u?.email || "").toLowerCase() === String(email).toLowerCase());
      userId = matched?.id || null;
    }
  }

  if (!userId || !reference) {
    return res.status(200).json({ received: true, note: "Missing user_id or reference" });
  }

  const isPro =
    plan === "growing_pro" ||
    plan === "pro_monthly" ||
    plan === "pro_annual" ||
    data.plan_object?.plan_code === process.env.PAYSTACK_GROWING_PRO_PLAN_CODE;

  const hasBox = items.includes("business-in-a-box") || plan === "business_in_a_box";

  // Sync public.user_entitlements (preserves existing plan if only buying a one-time pack)
  const existingRes = await fetch(
    `${sbUrl}/rest/v1/user_entitlements?user_id=eq.${encodeURIComponent(userId)}&select=plan,has_business_in_a_box`,
    { headers: sbHeaders }
  );
  const existingRows = existingRes.ok ? await existingRes.json().catch(() => []) : [];
  const currentRow = existingRows[0] || {};

  const entitlementPayload = {
    user_id: userId,
    plan: isPro ? "growing_pro" : currentRow.plan || "free",
    has_business_in_a_box: Boolean(currentRow.has_business_in_a_box || hasBox),
  };

  const entRes = await fetch(`${sbUrl}/rest/v1/user_entitlements?on_conflict=user_id`, {
    method: "POST",
    headers: {
      ...sbHeaders,
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify([entitlementPayload]),
  });

  if (!entRes.ok) {
    const errText = await entRes.text().catch(() => "");
    console.error("user_entitlements upsert failed:", entRes.status, errText);
    return res.status(500).json({ error: "Failed to sync user_entitlements" });
  }

  // Record purchase rows idempotently
  const purchaseRows = isPro
    ? [
        {
          user_id: userId,
          sku: plan || "growing_pro",
          amount_zar: amountZar,
          paystack_reference: reference,
          status: "paid",
        },
      ]
    : items.map((sku, idx) => ({
        user_id: userId,
        sku,
        amount_zar: items.length ? amountZar / items.length : amountZar,
        paystack_reference: idx === 0 ? reference : `${reference}-${idx}`,
        status: "paid",
      }));

  if (purchaseRows.length) {
    await fetch(`${sbUrl}/rest/v1/purchases`, {
      method: "POST",
      headers: { ...sbHeaders, Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify(purchaseRows),
    }).catch(() => {});
  }

  return res.status(200).json({
    received: true,
    synced: true,
    plan: entitlementPayload.plan,
    has_business_in_a_box: entitlementPayload.has_business_in_a_box,
  });
}

