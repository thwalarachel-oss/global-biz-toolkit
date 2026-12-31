// POST /api/paystack/manage (add ?product=freight for Freight Dispatch) : opens Paystack's own page, where a customer changes their card or cancels.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const env = (name) => String(process.env[name] || "").trim();
  const secret = env("PAYSTACK_SECRET_KEY");
  const url = (env("SUPABASE_URL") || env("NEXT_PUBLIC_SUPABASE_URL")).replace(/\/+$/, "");
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!secret || !url || !key) return res.status(503).json({ error: "Subscriptions are not open yet." });
  if (!token) return res.status(401).json({ error: "Please sign in first." });

  try {
    const who = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
    const user = who.ok ? await who.json() : null;
    if (!user?.id) return res.status(401).json({ error: "Please sign in again." });
    const found = await fetch(`${url}/rest/v1/${req.query?.product === "freight" ? "product_access?product=eq.freight&" : "user_entitlements?"}user_id=eq.${encodeURIComponent(user.id)}&select=subscription_code`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }
    });
    const code = (found.ok ? await found.json() : [])?.[0]?.subscription_code;
    if (!code) return res.status(404).json({ error: "We could not find a subscription on this account. Please contact us." });
    const link = await fetch(`https://api.paystack.co/subscription/${encodeURIComponent(code)}/manage/link`, { headers: { Authorization: `Bearer ${secret}` } });
    const out = await link.json().catch(() => ({}));
    if (!link.ok || !out?.data?.link) throw new Error(out?.message || `Paystack ${link.status}`);
    return res.status(200).json({ url: out.data.link });
  } catch (err) {
    console.error("Manage subscription error:", err);
    return res.status(502).json({ error: "Could not open your subscription. Please try again." });
  }
}
