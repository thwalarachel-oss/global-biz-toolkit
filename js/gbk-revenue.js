(() => {
  const CONFIG_KEY = "gbk_revenue_config_v1";
  const LOG_KEY = "gbk_telemetry_log_v1";

  // Disabled/inactive by default; never fabricates publisher IDs or affiliate links.
  const DEFAULT_CONFIG = {
    adsenseEnabled: false,
    adsensePublisherId: "",
    affiliates: {
      accounting: { label: "Accounting Software", active: false, url: "" },
      hosting: { label: "Website Hosting", active: false, url: "" },
      builders: { label: "Website Builders", active: false, url: "" },
      email: { label: "Email Marketing", active: false, url: "" },
      productivity: { label: "Business Productivity", active: false, url: "" },
      projectMgmt: { label: "Project Management", active: false, url: "" },
      ecommerce: { label: "E-Commerce Software", active: false, url: "" },
      banking: { label: "Business Banking & Payments", active: false, url: "" },
      marketing: { label: "Marketing Tools", active: false, url: "" },
      freelancing: { label: "Freelancing Platforms", active: false, url: "" }
    }
  };

  function getConfig() {
    try { return { ...DEFAULT_CONFIG, ...(JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}")) }; }
    catch { return DEFAULT_CONFIG; }
  }

  function trackEvent(eventName, params = {}) {
    const entry = { event: eventName, params, at: new Date().toISOString() };
    try {
      const log = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
      log.unshift(entry);
      localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(0, 100)));
    } catch {}
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    }
  }

  window.GBKRevenue = { getConfig, trackEvent };
})();

