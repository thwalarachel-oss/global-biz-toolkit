window.GBK_ENTITLEMENTS = (function () {
  const STARTER_LIMITS = {
    invoicesPerMonth: 5,
    customers: 10,
    products: 10
  };

  function getClient() {
    const cfg = window.GBK_CONFIG || {};
    const url = String(cfg.supabaseUrl || "https://jpykiffkzuyvdjmdcttb.supabase.co").trim();
    const key = String(cfg.supabaseAnonKey || "").trim();
    if (!window.supabase?.createClient || !key || key.includes("PASTE_YOUR_")) return null;
    return window.supabase.createClient(url, key);
  }

  async function getState() {
    const sb = getClient();
    if (!sb) return { signedIn: false, planTier: "starter", isPro: false, user: null, limits: STARTER_LIMITS };

    const { data: sessionData } = await sb.auth.getSession();
    const user = sessionData?.session?.user || null;
    if (!user) return { signedIn: false, planTier: "starter", isPro: false, user: null, limits: STARTER_LIMITS };

    const { data: prof } = await sb
      .from("profiles")
      .select("plan_tier, default_currency, full_name")
      .eq("id", user.id)
      .maybeSingle();

    const planTier = String(prof?.plan_tier || "starter").toLowerCase();
    const isPro = planTier === "pro";

    return {
      signedIn: true,
      user,
      planTier,
      isPro,
      currency: prof?.default_currency || "ZAR",
      fullName: prof?.full_name || "",
      limits: isPro ? { invoicesPerMonth: Infinity, customers: Infinity, products: Infinity } : STARTER_LIMITS
    };
  }

  function renderUpgradeBanner(containerId, reason = "Unlock unlimited invoices, custom branding & reports.") {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `
      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div style="font-size:0.88rem;color:#1e3a8a;">
          <strong>Growing Business Pro (R149/mo):</strong> ${reason}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="/pricing.html?plan=pro_monthly&from=studio" style="background:#2563eb;color:#fff;padding:8px 14px;border-radius:8px;text-decoration:none;font-weight:700;font-size:0.84rem;">Upgrade to Pro</a>
          <a href="/portal/#workspace" style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:8px 12px;border-radius:8px;text-decoration:none;font-weight:700;font-size:0.84rem;">Back to Portal</a>
        </div>
      </div>
    `;
  }

  return { getState, renderUpgradeBanner, STARTER_LIMITS };
})();

