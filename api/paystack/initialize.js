// Keep prices and file names in step with PRODUCTS in api/orders/download.js.
const FILES = {
  "price-kit": "baker-caterer-price-kit.xlsx",
  "business-in-a-box": "globalbizkit-business-in-a-box.zip",
  "starter-pack": "complete-small-business-starter-pack.zip",
  "doc-bundle": "professional-business-document-bundle.zip",
  "finance-control": "business-financial-control-spreadsheet.zip",
  "growth-kit": "business-growth-and-marketing-kit.zip"
};

const sbEnv = () => ({
  url: (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, ""),
  key: (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim()
});

// Never take money for a file that is not in private storage.
async function missingFiles(ids) {
  const { url, key } = sbEnv();
  if (!url || !key) return ids;
  const r = await fetch(`${url}/storage/v1/object/list/digital-products`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ prefix: "", limit: 1000 })
  });
  const list = await r.json().catch(() => []);
  const names = new Set(r.ok && Array.isArray(list) ? list.map((f) => f.name) : []);
  return ids.filter((id) => !names.has(FILES[id]));
}

async function signedInUser(req) {
  const token = String(req.headers?.authorization || "").replace(/^Bearer\s+/i, "");
  const { url, key } = sbEnv();
  if (!token || !url || !key) return null;
  const r = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
  return r.ok ? r.json().catch(() => null) : null;
}

// Keep prices in step with PLANS in api/paystack-webhook.js
const PLANS = {
  growing_pro: { monthly: 149, annual: 1490, env: "PAYSTACK_GROWING_PRO", back: "/portal/#purchases" },
  freight_pro: { monthly: 299, annual: 2990, env: "PAYSTACK_FREIGHT", back: "/freight/dispatch.html?paid=1" }
};
const codeFor = (plan, annual) => (process.env[`${plan.env}${annual ? "_ANNUAL" : ""}_PLAN_CODE`] || "").trim();

const CATALOG_ZAR = {
  "price-kit": 129,
  "business-in-a-box": 399,
  "starter-pack": 199,
  "doc-bundle": 149,
  "finance-control": 129,
  "growth-kit": 199
};

export default async function handler(req, res) {
  const secret = (process.env.PAYSTACK_SECRET_KEY || "").trim();
  // With a test key, anyone could "pay" with a test card. So only a live key opens the shop,
  // unless PAYSTACK_ALLOW_TEST=yes is set on a test copy of the site.
  const open = secret.startsWith("sk_live_") || (secret.startsWith("sk_test_") && process.env.PAYSTACK_ALLOW_TEST === "yes");

  // Pages ask this before showing a Pay button
  if (req.method === "GET") {
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      shop: open,
      monthly: open && Boolean(codeFor(PLANS.growing_pro)), annual: open && Boolean(codeFor(PLANS.growing_pro, true)),
      freight: open && Boolean(codeFor(PLANS.freight_pro)), freightAnnual: open && Boolean(codeFor(PLANS.freight_pro, true))
    });
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!open) {
    return res.status(503).json({ error: "Card payments are not open yet. You have not been charged." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const { items = [], plan } = body;
    const isAnnual = body.billingCycle === "annual";
    const user = await signedInUser(req);
    const email = String(user?.email || body.email || "").trim().toLowerCase();

    const validItems = Array.isArray(items)
      ? [...new Set(items)].filter((id) => Object.prototype.hasOwnProperty.call(CATALOG_ZAR, id))
      : [];

    const chosen = Object.hasOwn(PLANS, String(plan)) ? PLANS[plan] : null;
    const isSubscription = Boolean(chosen);
    const planCode = isSubscription ? codeFor(chosen, isAnnual) : "";

    if (!isSubscription && !validItems.length) {
      return res.status(400).json({ error: "No valid toolkit items provided." });
    }

    if (isSubscription && !planCode) {
      return res.status(503).json({ error: `${isAnnual ? "Yearly" : "Monthly"} payment is not open yet. You have not been charged.` });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Please enter your email address so we can send your receipt." });
    }

    if (isSubscription && !user?.id) {
      return res.status(401).json({ error: "Please sign in first, so we know which account to upgrade." });
    }

    if (!isSubscription) {
      const missing = await missingFiles(validItems);
      if (missing.length) {
        return res.status(409).json({ error: `Not available yet: ${missing.join(", ")}. You have not been charged. Please remove it from your cart or ask us on WhatsApp.`, missing });
      }
    }

    const totalZar = isSubscription
      ? chosen[isAnnual ? "annual" : "monthly"]
      : validItems.reduce((sum, id) => sum + CATALOG_ZAR[id], 0);
    const amountKobo = Math.round(totalZar * 100);
    const siteUrl = (process.env.SITE_URL || "https://www.globalbiztoolkit.com").trim().replace(/\/+$/, "");

    const payload = {
      email,
      amount: amountKobo,
      currency: "ZAR",
      callback_url: isSubscription ? `${siteUrl}${chosen.back}` : `${siteUrl}/order.html`,
      metadata: {
        mode: isSubscription ? "subscription" : "shop",
        plan: isSubscription ? plan : null,
        billing_cycle: isSubscription ? (isAnnual ? "annual" : "monthly") : null,
        items: validItems,
        user_id: user?.id || null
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

