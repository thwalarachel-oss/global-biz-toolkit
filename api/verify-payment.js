import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ ok: false, message: "Method not allowed" });
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return res.status(501).json({ ok: false, message: "PAYSTACK_SECRET_KEY not configured" });
  }

  const reference = req.query?.reference || req.body?.reference;
  if (!reference || typeof reference !== "string") {
    return res.status(400).json({ ok: false, message: "Missing payment reference" });
  }

  try {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${secretKey}` }
    });

    const result = await response.json();
    if (!response.ok || !result.status || result.data?.status !== "success") {
      return res.status(400).json({
        ok: false,
        verified: false,
        message: "Payment could not be verified as successful."
      });
    }

    const tx = result.data;
    const email = tx.customer?.email || "";
    const amountZar = (tx.amount || 0) / 100;
    const metadata = tx.metadata || {};

    // Record paid order idempotently
    await supabase.from("orders").upsert(
      {
        email,
        product_id: metadata.product_id || "shop-bundle",
        amount_zar: amountZar,
        paystack_reference: reference,
        status: "paid"
      },
      { onConflict: "paystack_reference" }
    );

    return res.status(200).json({
      ok: true,
      verified: true,
      reference,
      amount_zar: amountZar,
      email,
      message: "Payment verified successfully."
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Verification request failed" });
  }
}

