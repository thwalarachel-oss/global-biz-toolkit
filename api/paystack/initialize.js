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

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return res.status(500).json({ error: "PAYSTACK_SECRET_KEY is not configured on the server." });
  }

  try {
    const { items = [], email, userId } = req.body || {};
    const validItems = [...new Set(items)].filter(id => Object.prototype.hasOwnProperty.call(CATALOG_ZAR, id));

    if (!validItems.length) {
      return res.status(400).json({ error: "No valid toolkit items provided." });
    }

    const totalZar = validItems.reduce((sum, id) => sum + CATALOG_ZAR[id], 0);
    const amountKobo = Math.round(totalZar * 100);
    const siteUrl = process.env.SITE_URL || "https://globalbiztoolkit.com";

    const psRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ? email : "orders@globalbiztoolkit.com",
        amount: amountKobo,
        currency: "ZAR",
        callback_url: `${siteUrl}/portal/#purchases`,
        metadata: {
          items: validItems,
          user_id: userId || null
        }
      })
    });

    const data = await psRes.json().catch(() => ({}));
    if (!psRes.ok || !data?.status || !data?.data?.authorization_url) {
      return res.status(502).json({ error: data?.message || "Paystack initialization failed." });
    }

    return res.status(200).json({
      authorization_url: data.data.authorization_url,
      reference: data.data.reference,
      amount_zar: totalZar
    });
  } catch {
    return res.status(500).json({ error: "Could not initialize checkout." });
  }
}

