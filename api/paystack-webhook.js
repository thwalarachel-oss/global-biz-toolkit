// Paystack calls this address after every payment and subscription change.
// It is the only place that switches Pro on.
import crypto from "crypto";

export const config = { api: { bodyParser: false } };

// Keep prices in step with PLANS in api/paystack/initialize.js
const PLANS = {
  growing_pro: { monthly: 14900, annual: 149000, env: "PAYSTACK_GROWING_PRO", sku: "pro" },
  freight_pro: { monthly: 29900, annual: 299000, env: "PAYSTACK_FREIGHT", sku: "freight" }
};
const GRACE_DAYS = 2; // so Pro does not blink off while a renewal is being processed
// Keep in step with CATALOG_ZAR in api/paystack/initialize.js
const SHOP_ZAR = { "price-kit": 129, "business-in-a-box": 399, "starter-pack": 199, "doc-bundle": 149, "finance-control": 129, "growth-kit": 199 };

const readRawBody = (req) => new Promise((resolve, reject) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
  req.on("end", () => resolve(Buffer.concat(chunks)));
  req.on("error", reject);
});

const env = (name) => String(process.env[name] || "").trim();

function sameText(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// 31 January + 1 month is 28 or 29 February, never 3 March
function addMonths(from, months) {
  const d = new Date(from), day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
  return d;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const secret = env("PAYSTACK_SECRET_KEY");
  const sbUrl = (env("SUPABASE_URL") || env("NEXT_PUBLIC_SUPABASE_URL")).replace(/\/+$/, "");
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!secret || !sbUrl || !key) return res.status(500).json({ error: "Server webhook environment variables missing." });

  let raw;
  try { raw = await readRawBody(req); } catch { return res.status(400).json({ error: "Unable to read request body." }); }
  if (!sameText(req.headers["x-paystack-signature"], crypto.createHmac("sha512", secret).update(raw).digest("hex"))) {
    return res.status(401).json({ error: "Invalid signature" });
  }

  let event;
  try { event = JSON.parse(raw.toString("utf8")); } catch { return res.status(400).json({ error: "Invalid JSON payload." }); }

  const db = async (path, options = {}) => {
    const r = await fetch(`${sbUrl}${path}`, {
      ...options,
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...options.headers }
    });
    const text = await r.text();
    if (!r.ok) throw new Error(`Database ${r.status}: ${text.slice(0, 200)}`);
    return text ? JSON.parse(text) : null;
  };
  const savePlan = (row) => db("/rest/v1/user_entitlements?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ ...row, updated_at: new Date().toISOString() }])
  });

  const saveFreight = (row) => db("/rest/v1/product_access?on_conflict=user_id,product", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ product: "freight", ...row, updated_at: new Date().toISOString() }])
  });

  const data = event?.data || {};
  let metadata = data.metadata;
  if (typeof metadata === "string") { try { metadata = JSON.parse(metadata); } catch { metadata = {}; } }
  if (!metadata || typeof metadata !== "object") metadata = {};
  const customer = data.customer?.customer_code || null;
  const email = String(data.customer?.email || "").toLowerCase();

  // Which plan is this, and is it monthly or yearly? A plan code from Paystack always wins.
  const planCode = data.plan?.plan_code || data.plan_object?.plan_code || (typeof data.plan === "string" ? data.plan : "");
  function whichPlan() {
    for (const [name, p] of Object.entries(PLANS)) {
      if (planCode && planCode === env(`${p.env}_PLAN_CODE`)) return { name, cycle: "monthly" };
      if (planCode && planCode === env(`${p.env}_ANNUAL_PLAN_CODE`)) return { name, cycle: "annual" };
    }
    if (planCode || !Object.hasOwn(PLANS, String(metadata.plan))) return null;
    return { name: metadata.plan, cycle: metadata.billing_cycle === "annual" ? "annual" : "monthly" };
  }

  // Whose payment is this? Our own checkout says so. Renewals only carry the Paystack customer.
  async function findUser() {
    if (metadata.user_id) return metadata.user_id;
    if (customer) {
      for (const table of ["user_entitlements", "product_access"]) {
        const rows = await db(`/rest/v1/${table}?customer_code=eq.${encodeURIComponent(customer)}&select=user_id&limit=1`);
        if (rows?.[0]?.user_id) return rows[0].user_id;
      }
    }
    // Exact match only: never fall back to the first account in the list
    for (let page = 1; email && page <= 20; page++) {
      const users = (await db(`/auth/v1/admin/users?page=${page}&per_page=1000`))?.users || [];
      const match = users.find((u) => String(u?.email || "").toLowerCase() === email);
      if (match) return match.id;
      if (users.length < 1000) break;
    }
    return null;
  }

  try {
    const type = event?.event;

    if (type === "charge.success") {
      if (data.currency && data.currency !== "ZAR") return res.status(200).json({ received: true, note: "Not ZAR" });
      const amount = Number(data.amount) || 0;
      const bought = whichPlan();
      if (planCode && !bought) return res.status(200).json({ received: true, note: "Unknown plan" });

      const userId = await findUser();
      if (!userId || !data.reference) return res.status(200).json({ received: true, note: "No matching account" });
      const [current = {}] = (await db(`/rest/v1/user_entitlements?user_id=eq.${encodeURIComponent(userId)}&select=*`)) || [];

      let rows = [];
      if (bought) {
        const plan = PLANS[bought.name], isFreight = bought.name === "freight_pro";
        if (amount < plan[bought.cycle]) return res.status(200).json({ received: true, note: "Amount too low" });
        const [before = {}] = isFreight
          ? (await db(`/rest/v1/product_access?user_id=eq.${encodeURIComponent(userId)}&product=eq.freight&select=*`)) || []
          : [current];
        const until = addMonths(data.paid_at || data.paidAt || Date.now(), bought.cycle === "annual" ? 12 : 1);
        until.setUTCDate(until.getUTCDate() + GRACE_DAYS);
        const already = before.current_period_end ? new Date(before.current_period_end) : new Date(0);
        const current_period_end = new Date(Math.max(until, already)).toISOString(); // a repeated message changes nothing
        const customer_code = customer || before.customer_code || null;
        if (isFreight) await saveFreight({ user_id: userId, status: "active", customer_code, current_period_end });
        else await savePlan({ user_id: userId, plan: "growing_pro", customer_code, billing_status: "active", current_period_end });
        rows = [{ user_id: userId, sku: `${plan.sku}_${bought.cycle}`, amount_zar: amount / 100, paystack_reference: data.reference, status: "paid" }];
      } else {
        const items = [...new Set(Array.isArray(metadata.items) ? metadata.items : [])].filter((id) => id in SHOP_ZAR);
        if (!items.length || amount < items.reduce((sum, id) => sum + SHOP_ZAR[id] * 100, 0)) return res.status(200).json({ received: true, note: "Not a shop order" });
        if (items.includes("business-in-a-box")) await savePlan({ user_id: userId, plan: current.plan || "free", has_business_in_a_box: true });
        rows = items.map((sku, i) => ({
          user_id: userId, sku, amount_zar: SHOP_ZAR[sku],
          paystack_reference: i === 0 ? data.reference : `${data.reference}-${i}`, status: "paid"
        }));
      }
      await db("/rest/v1/purchases?on_conflict=paystack_reference", {
        method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify(rows)
      });
    } else if (type === "subscription.create") {
      const bought = whichPlan(), userId = bought ? await findUser() : null;
      if (userId && bought.name === "freight_pro") await saveFreight({ user_id: userId, customer_code: customer, subscription_code: data.subscription_code, status: "active" });
      else if (userId) await savePlan({ user_id: userId, customer_code: customer, subscription_code: data.subscription_code, billing_status: "active" });
    } else if (type === "subscription.not_renew" || type === "subscription.disable" || type === "invoice.payment_failed") {
      // Pro stays on until the date already paid for, then stops by itself
      const code = data.subscription_code || data.subscription?.subscription_code;
      if (code) {
        const now = type === "invoice.payment_failed" ? "attention" : "cancelled";
        for (const [table, column] of [["user_entitlements", "billing_status"], ["product_access", "status"]]) {
          await db(`/rest/v1/${table}?subscription_code=eq.${encodeURIComponent(code)}`, {
            method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ [column]: now, updated_at: new Date().toISOString() })
          });
        }
      }
    }
    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return res.status(500).json({ error: "Please send this again." }); // Paystack tries again later
  }
}
