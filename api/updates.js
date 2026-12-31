// POST /api/updates : saves an email sign-up. Read the list in Supabase > Table Editor > subscribers.
const TOPICS = ["news", "payments-open", "freight-waitlist", "shop-question"];
const text = (v, max) => String(v ?? "").trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const url = String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

  let body = req.body || {};
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  if (body.website) return res.status(200).json({ ok: true }); // hidden box that only robots fill in
  const email = text(body.email, 254).toLowerCase();
  const topic = text(body.topic, 40);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Please check your email address." });
  if (!TOPICS.includes(topic)) return res.status(400).json({ error: "Unknown list." });
  if (body.consent !== true) return res.status(400).json({ error: "Please tick the box so we may email you." });
  if (!url || !key) return res.status(503).json({ error: "Sign-ups are not working right now. Please use our Contact page." });

  const answers = {};
  if (["freight-waitlist", "shop-question"].includes(topic)) for (const k of ["role", "country", "trucks", "uses", "problem"]) if (body.answers?.[k]) answers[k] = text(body.answers[k], 600);
  try {
    const r = await fetch(`${url}/rest/v1/subscribers?on_conflict=email,topic`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: `resolution=${topic === "shop-question" ? "merge" : "ignore"}-duplicates,return=minimal` },
      body: JSON.stringify([{ email, topic, answers }])
    });
    if (!r.ok) throw new Error(`Database ${r.status}`);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Sign-up error:", err);
    return res.status(502).json({ error: "We could not save that. Please try again, or use our Contact page." });
  }
}
