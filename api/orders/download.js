// GET /api/orders/download?reference=...
// Checks a payment with Paystack, then returns 5-minute links to the files that were paid for.
// Keep PRODUCTS in step with CATALOG_ZAR in api/paystack/initialize.js.
const PRODUCTS = {
  "price-kit": { name: "Price It Right and Get Paid Kit", zar: 129, file: "baker-caterer-price-kit.xlsx" },
  "business-in-a-box": { name: "Business-in-a-Box", zar: 399, file: "globalbizkit-business-in-a-box.zip" },
  "starter-pack": { name: "Complete Small Business Starter Pack", zar: 199, file: "complete-small-business-starter-pack.zip" },
  "doc-bundle": { name: "Professional Business Document Bundle", zar: 149, file: "professional-business-document-bundle.zip" },
  "finance-control": { name: "Business Financial Control Spreadsheet", zar: 129, file: "business-financial-control-spreadsheet.zip" },
  "growth-kit": { name: "Business Growth and Marketing Kit", zar: 199, file: "business-growth-and-marketing-kit.zip" }
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const secret = (process.env.PAYSTACK_SECRET_KEY || "").trim();
  const sbUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!secret || !sbUrl || !key) return res.status(500).json({ error: "Downloads are not set up on the server yet." });

  const reference = String(req.query?.reference || "").trim();
  if (!/^[A-Za-z0-9._=-]{6,100}$/.test(reference)) return res.status(400).json({ error: "Missing or invalid order reference." });

  try {
    const check = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${secret}` }
    });
    const result = await check.json().catch(() => ({}));
    const tx = result?.data || {};
    if (!check.ok || !result?.status || tx.status !== "success") {
      return res.status(402).json({ error: "This payment has not been confirmed yet.", status: tx.status || "unknown" });
    }

    const wanted = Array.isArray(tx.metadata?.items) ? [...new Set(tx.metadata.items)] : [];
    const items = wanted.filter((id) => Object.prototype.hasOwnProperty.call(PRODUCTS, id));
    const due = items.reduce((sum, id) => sum + PRODUCTS[id].zar * 100, 0);
    if (!items.length || tx.currency !== "ZAR" || Number(tx.amount) < due) {
      return res.status(403).json({ error: "This payment does not match a shop order. Please contact us with your reference." });
    }

    const files = [];
    for (const id of items) {
      const { name, file } = PRODUCTS[id];
      const sign = await fetch(`${sbUrl}/storage/v1/object/sign/digital-products/${encodeURIComponent(file)}`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ expiresIn: 300 })
      });
      const signed = await sign.json().catch(() => ({}));
      files.push(sign.ok && signed?.signedURL
        ? { id, name, url: `${sbUrl}/storage/v1${signed.signedURL}&download=${encodeURIComponent(file)}` }
        : { id, name, url: null });
    }
    return res.status(200).json({ ok: true, reference, files });
  } catch (err) {
    console.error("Order download error:", err);
    return res.status(502).json({ error: "Could not check your order. Please try again." });
  }
}
