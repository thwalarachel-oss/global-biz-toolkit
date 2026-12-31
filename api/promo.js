// POST /api/promo : adds one to a daily total of promotion views or clicks. Nothing about the visitor is kept.
const PLACEMENTS = ["home", "shop", "home-top", "portal", "academy", "pricing", "freight", "freight-invoice", "getbetterinvoices", "guides", "guide-payments", "guide-playbook", "masterclass", "resources"];

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  let body = req.body || {};
  if (Buffer.isBuffer(body)) body = body.toString("utf8");
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  const url = String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (url && key && PLACEMENTS.includes(body.placement) && ["view", "click"].includes(body.event)) {
    await fetch(`${url}/rest/v1/rpc/count_promo`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_placement: body.placement, p_event: body.event })
    }).catch(() => {});
  }
  return res.status(204).end();
}
