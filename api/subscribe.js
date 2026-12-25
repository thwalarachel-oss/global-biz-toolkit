const ALLOWED_TOPICS = new Set(["insights", "tools", "resources", "guides"]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const { email, first_name = "", topics = [], consent = false, website = "" } = body;

  // Silent honeypot drop for automated form bots
  if (String(website).trim()) {
    return res.status(200).json({
      ok: true,
      message: "Subscribed. Your GlobalBizKit Business Starter Pack link is ready."
    });
  }

  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ ok: false, error: "Valid email address is required." });
  }

  if (consent !== true) {
    return res.status(400).json({ ok: false, error: "Consent is required to subscribe." });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID || 0);
  if (!apiKey || !Number.isInteger(listId) || listId <= 0) {
    return res.status(503).json({
      ok: false,
      error: "Newsletter provider is not configured on this deployment."
    });
  }

  const cleanTopics = Array.isArray(topics)
    ? [...new Set(topics.map((t) => String(t).trim().toLowerCase()).filter((t) => ALLOWED_TOPICS.has(t)))]
    : [];

  const attributes = {
    CONSENT_GIVEN: true,
    CONSENT_AT: new Date().toISOString(),
    SOURCE: "globalbiztoolkit_web"
  };

  const cleanFirstName = String(first_name || "").trim();
  if (cleanFirstName) {
    attributes.FIRSTNAME = cleanFirstName;
  }
  if (cleanTopics.length > 0) {
    attributes.TOPICS = cleanTopics.join(",");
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
        attributes,
        listIds: [listId],
        updateEnabled: true
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok && response.status !== 204) {
      const status = response.status >= 400 && response.status < 500 ? response.status : 502;
      return res.status(status).json({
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

