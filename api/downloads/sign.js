// api/downloads/sign.js
const SKU_TO_OBJECT = {
  "business-in-a-box": "globalbizkit-business-in-a-box.zip",
  "starter-pack": "complete-small-business-starter-pack.zip",
  "doc-bundle": "professional-business-document-bundle.zip",
  "finance-control": "business-financial-control-spreadsheet.zip",
  "growth-kit": "business-growth-and-marketing-kit.zip",
};

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const sku = String(req.query.sku || "").trim();

  if (!supabaseUrl || !serviceKey) {
    return res.status(500).json({ error: "Server storage configuration missing." });
  }
  if (!token) {
    return res.status(401).json({ error: "Sign in required to download purchased files." });
  }
  const objectPath = SKU_TO_OBJECT[sku];
  if (!objectPath) {
    return res.status(400).json({ error: "Invalid SKU." });
  }

  // Verify Supabase JWT and read authenticated user email
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${token}` },
  });
  if (!userRes.ok) {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
  const user = await userRes.json();
  const email = String(user?.email || "").toLowerCase();

  // Confirm verified paid order on server
  const orderUrl =
    `${supabaseUrl}/rest/v1/digital_orders` +
    `?select=id,status&sku=eq.${encodeURIComponent(sku)}` +
    `&or=(user_id.eq.${encodeURIComponent(user.id)},buyer_email.eq.${encodeURIComponent(email)})` +
    `&status=eq.paid&limit=1`;

  const orderRes = await fetch(orderUrl, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  const orders = await orderRes.json().catch(() => []);
  if (!orderRes.ok || !Array.isArray(orders) || orders.length === 0) {
    return res.status(403).json({ error: "No verified paid order found for this account." });
  }

  // Create a 5-minute signed URL from private bucket
  const signRes = await fetch(
    `${supabaseUrl}/storage/v1/object/sign/digital-products/${encodeURIComponent(objectPath)}`,
    {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ expiresIn: 300 }),
    }
  );
  const signed = await signRes.json().catch(() => ({}));
  if (!signRes.ok || !signed?.signedURL) {
    return res.status(502).json({ error: "Could not generate download link." });
  }

  return res.status(200).json({
    download_url: `${supabaseUrl}/storage/v1${signed.signedURL}`,
    expires_in_seconds: 300,
  });
}

