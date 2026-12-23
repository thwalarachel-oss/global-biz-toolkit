export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const hasPayPalConfig = Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
  if (!hasPayPalConfig) {
    return res.status(503).json({
      verified: false,
      message: "Payment gateway credentials are not configured on Vercel yet. No charge was attempted."
    });
  }
  // Verify order ID server-side with PayPal Orders API before returning download tokens.
  return res.status(400).json({ verified: false, message: "Missing verified order_id." });
}
