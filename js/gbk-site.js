/* Shared pieces: the GetBetterInvoices promotion and the email sign-up forms.
   Change the wording or prices below and every page updates. */
(() => {
  const GBI = {
    url: "https://www.getbetterinvoices.com/",
    title: "GetBetterInvoices – Professional Invoicing Made Easier",
    text: "Spend less time managing paperwork and more time growing your business. Create professional invoices, prepare quotations and manage your business finances with GetBetterInvoices.",
    price: "Free for your first 3 months, then R199 a month.",
    note: "GetBetterInvoices is our sister product, with its own account and subscription."
  };
  const count = (placement, event) => {
    const body = JSON.stringify({ placement, event });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon("/api/promo", new Blob([body], { type: "application/json" }));
      else fetch("/api/promo", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    } catch {}
  };
  const link = (placement) => `${GBI.url}?utm_source=globalbiztoolkit&utm_medium=partner&utm_campaign=${encodeURIComponent(placement)}`;

  const css = document.createElement("style");
  css.textContent = `.gbi-card{background:#10264b;color:#fff;border-radius:16px;padding:24px;display:flex;gap:18px 28px;align-items:center;justify-content:space-between;flex-wrap:wrap;text-align:left;line-height:1.55;margin:24px 0}
.gbi-card>div:first-child{flex:1 1 320px}.gbi-card strong{display:block;font-size:1.2rem;line-height:1.3;margin-bottom:6px;color:#fff}.gbi-card p{margin:0 0 6px;color:#dbe6f7;font-size:.95rem}.gbi-card p:last-child{font-size:.84rem;color:#b9cae6;margin:0}
.gbi-card .gbi-do{display:flex;gap:10px;flex-wrap:wrap}.gbi-card a{display:inline-flex;align-items:center;min-height:44px;padding:10px 18px;border-radius:10px;font-weight:700;text-decoration:none;font-size:.95rem;margin:0}.gbi-card a.go{background:#fff;color:#10264b}.gbi-card a.more{color:#fff;border:1px solid #7f9bc6;background:none}.gbi-card a:focus-visible{outline:3px solid #93c5fd;outline-offset:2px}
.upd{display:grid;gap:10px;max-width:460px}.upd label{display:block;font-size:.88rem;font-weight:700;color:#334155;margin:0}.upd input:not([type=checkbox]),.upd select,.upd textarea{display:block;width:100%;min-height:46px;margin-top:4px;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;font-size:16px;font-weight:400;background:#fff;color:#0f172a}.upd label.tick{display:flex;gap:10px;align-items:flex-start;font-weight:400}.upd label.tick input{width:20px;height:20px;flex:none;margin:1px 0 0}.upd .trap{display:none!important}
.form-msg{margin:0;font-weight:600;font-size:.92rem;color:#334155}.form-msg:empty{display:none}.form-msg.ok{color:#166534}.form-msg.err{color:#991b1b}`;
  document.head.append(css);

  document.querySelectorAll("[data-gbi-card]").forEach((el) => {
    const place = el.dataset.gbiCard;
    const card = document.createElement("aside");
    card.className = "gbi-card";
    card.setAttribute("aria-label", "GetBetterInvoices");
    card.innerHTML = `<div><strong></strong><p></p><p></p><p></p></div><div class="gbi-do"><a class="go" target="_blank" rel="noopener">Start Now</a>${place === "getbetterinvoices" ? "" : '<a class="more" href="/getbetterinvoices.html">Explore GetBetterInvoices</a>'}</div>`;
    card.querySelector("strong").textContent = el.dataset.title || GBI.title;
    const p = card.querySelectorAll("p");
    p[0].textContent = el.dataset.text || GBI.text; p[1].textContent = GBI.price; p[2].textContent = GBI.note;
    card.querySelector("a.go").dataset.gbiLink = place;
    el.replaceWith(card);
  });
  document.querySelectorAll("a[data-gbi-link]").forEach((a) => {
    const place = a.dataset.gbiLink;
    a.href = link(place);
    a.addEventListener("click", () => count(place, "click"));
    if ("IntersectionObserver" in window) {
      const seen = new IntersectionObserver((list) => { if (list.some((x) => x.isIntersecting)) { seen.disconnect(); count(place, "view"); } }, { threshold: 0.5 });
      seen.observe(a);
    }
  });

  document.querySelectorAll("form[data-updates]").forEach((form) => form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const say = form.querySelector("[role=status]"), btn = form.querySelector("[type=submit]"), f = new FormData(form);
    const answers = {};
    for (const [k, v] of f) if (!["email", "consent", "website"].includes(k)) answers[k] = v;
    btn.disabled = true; say.textContent = "Saving…"; say.className = "form-msg";
    try {
      const r = await fetch("/api/updates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: form.dataset.updates, email: f.get("email"), consent: f.get("consent") === "on", website: f.get("website") || "", answers }) });
      const out = await r.json().catch(() => ({}));
      if (!r.ok || !out.ok) throw new Error(out.error || "We could not save that. Please try again.");
      form.reset(); say.textContent = form.dataset.thanks || "Thank you. You are on the list."; say.className = "form-msg ok";
    } catch (err) { say.textContent = err instanceof TypeError ? "Could not reach the server. Check your internet and try again." : err.message; say.className = "form-msg err"; }
    btn.disabled = false;
  }));
})();
