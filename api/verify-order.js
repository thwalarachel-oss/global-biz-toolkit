export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const secretConfigured = Boolean(process.env.PAYMENT_GATEWAY_SECRET);
  if (!secretConfigured) {
    return res.status(501).json({
      ok: false,
      verified: false,
      configured: false,
      message: "Payment gateway credentials are not configured on Vercel yet."
    });
  }

  // TODO: Verify the transaction reference with your gateway API / webhook signature,
  // compute totals from server-side product prices, and return a short-lived download token.
  return res.status(400).json({
    ok: false,
    verified: false,
    message: "Missing or unverified payment reference."
  });
}
