export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { email, first_name = "", consent = false } = req.body || {};
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ ok: false, error: "Valid email address is required." });
  }
  if (!consent) {
    return res.status(400).json({ ok: false, error: "Consent is required to subscribe." });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID || 0);
  if (!apiKey || !listId) {
    return res.status(503).json({ ok: false, error: "Newsletter provider is not configured on this deployment." });
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey
      },
      body: JSON.stringify({
        email: cleanEmail,
        attributes: first_name ? { FIRSTNAME: String(first_name).trim() } : undefined,
        listIds: [listId],
        updateEnabled: true
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok && response.status !== 204) {
      return res.status(response.status).json({
        ok: false,
        error: data.message || "Could not save subscription."
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Subscribed. Your GlobalBizKit Business Starter Pack link is ready."
    });
  } catch {
    return res.status(502).json({ ok: false, error: "Upstream newsletter service error." });
  }
}

