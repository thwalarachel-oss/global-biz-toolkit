// api/paystack/init.js
// Vercel Serverless Function (Node.js)

const CATALOG = {
  "business-in-a-box": { name: "GlobalBizKit Business-in-a-Box", amountZar: 399 },
  "starter-pack": { name: "Complete Small Business Starter Pack", amountZar: 199 },
  "doc-bundle": { name: "Professional Business Document Bundle", amountZar: 149 },
  "finance-control": { name: "Business Financial Control Spreadsheet", amountZar: 129 },
  "growth-kit": { name: "Business Growth and Marketing Kit", amountZar: 199 },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return res.status(500).json({
      error: "Server is missing PAYSTACK_SECRET_KEY in Vercel Environment Variables.",
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const productCode = String(body.product_code || "").trim();
    const email = String(body.email || "").trim().toLowerCase();

    const product = CATALOG[productCode];
    if (!product) {
      return res.status(400).json({ error: `Unknown product code: ${productCode}` });
    }
    if (!email || !email.includes("@")) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }

    // Never trust client-supplied prices; calculate in cents/kobo from server catalog
    const amountInCents = Math.round(product.amountZar * 100);
    const origin =
      process.env.SITE_URL ||
      (req.headers.origin ? req.headers.origin : "https://www.globalbiztoolkit.com");

    const paystackRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: amountInCents,
        currency: "ZAR",
        callback_url: `${origin}/shop.html?payment=pending#business-in-a-box`,
        metadata: {
          product_code: productCode,
          product_name: product.name,
          expected_amount_zar: product.amountZar,
        },
      }),
    });

    const data = await paystackRes.json().catch(() => ({}));
    if (!paystackRes.ok || !data?.status || !data?.data?.authorization_url) {
      return res.status(paystackRes.status || 502).json({
        error: data?.message || "Paystack failed to initialize the transaction.",
      });
    }

    return res.status(200).json({
      authorization_url: data.data.authorization_url,
      reference: data.data.reference,
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || "Unexpected server error initializing Paystack.",
    });
  }
}

