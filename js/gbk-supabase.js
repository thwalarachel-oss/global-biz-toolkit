import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://jpykiffkzuyvdjmdcttb.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpweWtpZmZrenV5dmRqbWRjdHRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwMzQ3NzMsImV4cCI6MjExMzYxMDc3M30.jUHTts6AdjsHzYTtNu-XBm_CrA3Qkrq8dLph2fruHNY";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function sendMagicLink(email, redirectTo = window.location.origin) {
  return supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo }
  });
}

export async function getVerifiedUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user ?? null;
}

export async function signOutSupabase() {
  return supabase.auth.signOut();
}

export async function loadWorkspaceData(userId) {
  const [bizRes, custRes, docRes, txRes] = await Promise.all([
    supabase.from("businesses").select("*").eq("user_id", userId).order("created_at", { ascending: true }),
    supabase.from("customers").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("documents").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("transactions").select("*").eq("user_id", userId).order("created_at", { ascending: false })
  ]);

  return {
    businesses: bizRes.data ?? [],
    customers: custRes.data ?? [],
    documents: docRes.data ?? [],
    transactions: txRes.data ?? [],
    error: bizRes.error || custRes.error || docRes.error || txRes.error || null
  };
}

export async function createBusinessRecord(userId, biz) {
  return supabase
    .from("businesses")
    .insert({
      user_id: userId,
      name: biz.name,
      type: biz.type,
      country: biz.country,
      currency: biz.currency,
      email: biz.email,
      phone: biz.phone,
      tax: biz.tax
    })
    .select()
    .single();
}

export async function insertTransactionRecord(userId, businessId, tx) {
  return supabase
    .from("transactions")
    .insert({
      user_id: userId,
      business_id: businessId,
      kind: tx.kind,
      note: tx.note,
      amount: tx.amount
    })
    .select()
    .single();
}

export async function insertCustomerRecord(userId, businessId, customer) {
  return supabase
    .from("customers")
    .insert({
      user_id: userId,
      business_id: businessId,
      name: customer.name,
      email: customer.email
    })
    .select()
    .single();
}

export async function insertDocumentRecord(userId, businessId, doc) {
  return supabase
    .from("documents")
    .insert({
      user_id: userId,
      business_id: businessId,
      type: doc.type,
      title: doc.title,
      status: doc.status || "Draft",
      amount: Number(doc.amount || 0)
    })
    .select()
    .single();
}

