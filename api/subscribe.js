export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON payload." });
    }
  }

  const { email, first_name = "", consent } = body || {};
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }
  if (!consent) {
    return res.status(400).json({ error: "Consent is required to subscribe." });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!apiKey || !listId) {
    return res.status(503).json({ error: "Newsletter backend is not configured yet." });
  }

  const response = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      attributes: {
        FIRSTNAME: String(first_name || "").trim(),
        CONSENT_DATE: new Date().toISOString(),
        SOURCE: "GlobalBizKit"
      },
      listIds: [listId],
      updateEnabled: true
    })
  });

  if (!response.ok) {
    const details = await response.text();
    return res.status(response.status).json({ error: details || "Subscription failed." });
  }

  return res.status(200).json({ ok: true, message: "Subscribed! Welcome to GlobalBizKit." });
}

