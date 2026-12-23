import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export const config = {
  api: { bodyParser: false }
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, message: "Method not allowed" });
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return res.status(501).json({ ok: false, message: "PAYSTACK_SECRET_KEY not configured" });
  }

  const rawBody = await readRawBody(req);
  const signature = req.headers["x-paystack-signature"];
  const hash = crypto.createHmac("sha512", secretKey).update(rawBody).digest("hex");

  if (!signature || signature !== hash) {
    return res.status(401).json({ ok: false, message: "Invalid webhook signature" });
  }

  const event = JSON.parse(rawBody);
  const data = event?.data || {};

  try {
    if (event.event === "charge.success") {
      const reference = data.reference;
      const email = data.customer?.email;
      const amountZar = (data.amount || 0) / 100;
      const metadata = data.metadata || {};

      // Case A: One-time purchase (e.g., Business-in-a-Box R399)
      if (metadata.product_id === "business-in-a-box" || metadata.items?.some(i => i.id === "business-in-a-box")) {
        await supabase.from("orders").upsert(
          {
            email,
            product_id: "business-in-a-box",
            amount_zar: amountZar,
            paystack_reference: reference,
            status: "paid"
          },
          { onConflict: "paystack_reference" }
        );
      }

      // Case B: Pro subscription initial charge / renewal
      if (metadata.plan === "pro" || data.plan?.plan_code) {
        const nextRenewal = new Date();
        nextRenewal.setDate(nextRenewal.getDate() + (metadata.interval === "annual" ? 365 : 30));

        await supabase
          .from("profiles")
          .update({
            plan: "pro",
            subscription_status: "active",
            paystack_customer_code: data.customer?.customer_code || null,
            renewal_date: nextRenewal.toISOString()
          })
          .eq("business_email", email);
      }
    }

    if (event.event === "subscription.disable" || event.event === "invoice.payment_failed") {
      const customerCode = data.customer?.customer_code;
      if (customerCode) {
        await supabase
          .from("profiles")
          .update({ subscription_status: "cancelled" })
          .eq("paystack_customer_code", customerCode);
      }
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Webhook processing error" });
  }
}

