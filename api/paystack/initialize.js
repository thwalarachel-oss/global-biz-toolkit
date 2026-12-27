const CATALOG_ZAR = {
  "business-in-a-box": 399,
  "starter-pack": 199,
  "doc-bundle": 149,
  "finance-control": 129,
  "growth-kit": 199
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secret = (process.env.PAYSTACK_SECRET_KEY || "").trim();
  if (!secret) {
    return res.status(500).json({ error: "PAYSTACK_SECRET_KEY is not configured on the server." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const { items = [], email, userId, plan } = body;

    const validItems = Array.isArray(items)
      ? [...new Set(items)].filter((id) => Object.prototype.hasOwnProperty.call(CATALOG_ZAR, id))
      : [];

    const isSubscription = plan === "growing_pro";
    const planCode = (process.env.PAYSTACK_GROWING_PRO_PLAN_CODE || "").trim();

    if (!isSubscription && !validItems.length) {
      return res.status(400).json({ error: "No valid toolkit items provided." });
    }

    if (isSubscription && !planCode) {
      return res.status(500).json({ error: "PAYSTACK_GROWING_PRO_PLAN_CODE is not configured on the server." });
    }

    const totalZar = isSubscription
      ? 149
      : validItems.reduce((sum, id) => sum + CATALOG_ZAR[id], 0);
    const amountKobo = Math.round(totalZar * 100);
    const siteUrl = (process.env.SITE_URL || "https://globalbiztoolkit.com").trim().replace(/\/+$/, "");

    const payload = {
      email: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "orders@globalbiztoolkit.com",
      amount: amountKobo,
      currency: "ZAR",
      callback_url: isSubscription ? `${siteUrl}/portal/#subscription` : `${siteUrl}/portal/#purchases`,
      metadata: {
        mode: isSubscription ? "subscription" : "shop",
        plan: isSubscription ? "growing_pro" : null,
        items: validItems,
        user_id: userId || null
      }
    };

    if (isSubscription) {
      payload.plan = planCode;
    }

    const psRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await psRes.json().catch(() => ({}));
    if (!psRes.ok || !data?.status || !data?.data?.authorization_url) {
      return res.status(502).json({
        error: data?.message || "Paystack initialization failed.",
        paystack_code: data?.code || null
      });
    }

    return res.status(200).json({
      authorization_url: data.data.authorization_url,
      reference: data.data.reference,
      amount_zar: totalZar
    });
  } catch (err) {
    console.error("Paystack initialize error:", err);
    return res.status(500).json({ error: "Could not initialize checkout." });
  }
}

