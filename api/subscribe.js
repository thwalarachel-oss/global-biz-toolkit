const PLANS_ZAR = {
  pro_monthly: 149,
  pro_annual: 1490
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return res.status(500).json({ error: "PAYSTACK_SECRET_KEY is not configured." });
  }

  try {
    const { plan = "pro_monthly", email, userId, from = "studio" } = req.body || {};
    if (!Object.prototype.hasOwnProperty.call(PLANS_ZAR, plan)) {
      return res.status(400).json({ error: "Invalid plan selected." });
    }
    if (!userId) {
      return res.status(400).json({ error: "Please sign in first to upgrade your account." });
    }

    const amountZar = PLANS_ZAR[plan];
    const siteUrl = process.env.SITE_URL || "https://globalbiztoolkit.com";
    const callbackUrl = from === "portal"
      ? `${siteUrl}/portal/?upgraded=1#workspace`
      : `${siteUrl}/invoice-studio.html?upgraded=1`;

    const psRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ? email : "orders@globalbiztoolkit.com",
        amount: Math.round(amountZar * 100),
        currency: "ZAR",
        callback_url: callbackUrl,
        metadata: {
          plan,
          user_id: userId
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
      amount_zar: amountZar
    });
  } catch {
    return res.status(500).json({ error: "Could not initialize Pro upgrade." });
  }
}

