export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { email, topics = [], consent } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (!consent) {
      return res.status(400).json({ error: "Please tick the consent box first." });
    }

    const brevoKey = process.env.BREVO_API_KEY;
    const brevoListId = Number(process.env.BREVO_LIST_ID) || undefined;

    if (brevoKey) {
      const brevoRes = await fetch("https://api.brevo.com/v3/contacts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": brevoKey
        },
        body: JSON.stringify({
          email: cleanEmail,
          attributes: { TOPICS: Array.isArray(topics) ? topics.join(", ") : "" },
          listIds: brevoListId ? [brevoListId] : undefined,
          updateEnabled: true
        })
      });

      if (!brevoRes.ok && brevoRes.status !== 204) {
        const errData = await brevoRes.json().catch(() => ({}));
        if (errData.code !== "duplicate_parameter") {
          return res.status(502).json({ error: errData.message || "Could not register email right now." });
        }
      }
    }

    return res.status(200).json({ message: "✓ Subscribed. Check your inbox for confirmation." });
  } catch {
    return res.status(500).json({ error: "Server error while subscribing." });
  }
}

