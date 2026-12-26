<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GlobalBizKit — Your Business. Your Numbers. Your Growth.</title>
  <meta name="description" content="GlobalBizKit connects Global Business Academy, Markets & Intelligence, Business Action Centre, and Shop with ZAR-default billing." />
  <meta name="theme-color" content="#2563eb" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="apple-touch-icon" href="/logo.png" />
  <link rel="canonical" href="https://globalbiztoolkit.com/" />
  <meta property="og:title" content="GlobalBizKit — Your Business. Your Numbers. Your Growth." />
  <meta property="og:description" content="Free business calculators, Invoice Studio, Global Business Knowledge Academy, and one-time toolkits with ZAR default and multi-currency support." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://globalbiztoolkit.com/" />
  <meta property="og:image" content="https://globalbiztoolkit.com/logo.png" />
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "GlobalBizKit",
      "url": "https://globalbiztoolkit.com/",
      "logo": "https://globalbiztoolkit.com/logo.png",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://globalbiztoolkit.com/?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
  </script>
  <style>
    :root {
      --navy:#0f172a; --slate:#334155; --muted:#64748b; --blue:#2563eb; --blue-dark:#1d4ed8;
      --blue-soft:#eff6ff; --bg:#f8fafc; --surface:#ffffff; --border:#e2e8f0;
      --ok:#166534; --ok-bg:#dcfce7; --err:#991b1b; --err-bg:#fee2e2; --radius:16px;
    }
    * { box-sizing:border-box; }
    html { scroll-behavior:smooth; }
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,Arial,sans-serif; background:var(--bg); color:var(--navy); line-height:1.6; }
    header { position:sticky; top:0; z-index:40; background:rgba(255,255,255,0.96); backdrop-filter:blur(10px); border-bottom:1px solid var(--border); }
    .nav { max-width:1240px; margin:0 auto; padding:12px 20px; display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap; }
    .brand { display:inline-flex; align-items:center; gap:10px; text-decoration:none; color:var(--navy); font-weight:800; font-size:1.08rem; }
    .brand img { width:32px; height:32px; border-radius:8px; object-fit:contain; }
    .brand span b { color:var(--blue); }
    .nav-links { display:flex; align-items:center; gap:4px; flex-wrap:wrap; }
    .nav-links a { text-decoration:none; color:var(--slate); font-weight:600; font-size:0.9rem; padding:8px 10px; border-radius:8px; }
    .nav-links a:hover { background:var(--blue-soft); color:var(--blue); }
    .nav-actions { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
    .user-pill { font-size:0.8rem; font-weight:700; color:var(--blue-dark); background:var(--blue-soft); padding:5px 10px; border-radius:999px; }
    .hidden { display:none !important; }
    .container { max-width:1240px; margin:0 auto; padding:0 20px; }
    .hero { padding:52px 0 32px; display:grid; grid-template-columns:1.15fr 0.85fr; gap:28px; align-items:center; }
    @media (max-width:940px) { .hero { grid-template-columns:1fr; padding-top:32px; } }
    .eyebrow { display:inline-flex; gap:8px; align-items:center; background:var(--blue-soft); color:var(--blue-dark); border:1px solid #bfdbfe; padding:5px 12px; border-radius:999px; font-size:0.78rem; font-weight:700; }
    h1 { font-size:clamp(2.1rem,4.2vw,3.2rem); line-height:1.12; letter-spacing:-0.02em; margin:14px 0 12px; }
    .hero p { color:var(--slate); font-size:1.05rem; margin:0 0 22px; }
    .cta-row { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:20px; }
    .btn { display:inline-flex; align-items:center; justify-content:center; min-height:42px; padding:10px 16px; border-radius:10px; font-weight:700; font-size:0.92rem; text-decoration:none; border:1px solid transparent; cursor:pointer; gap:6px; transition:all 0.15s ease; }
    .btn-primary { background:var(--blue); color:#fff; }
    .btn-primary:hover { background:var(--blue-dark); }
    .btn-secondary { background:#fff; color:var(--navy); border-color:#cbd5e1; }
    .btn-secondary:hover { background:#f1f5f9; }
    .btn-sm { min-height:34px; padding:6px 12px; font-size:0.82rem; }
    .search-box { display:flex; gap:8px; background:#fff; border:1px solid #cbd5e1; border-radius:12px; padding:6px; box-shadow:0 6px 20px rgba(15,23,42,0.04); }
    .search-box input { flex:1; border:none; outline:none; padding:8px 12px; font-size:0.95rem; background:transparent; }
    .hero-card { background:linear-gradient(145deg,#0f172a 0%,#1e3a8a 65%,#2563eb 100%); color:#fff; border-radius:20px; padding:26px; box-shadow:0 16px 38px rgba(15,23,42,0.14); }
    .hero-card h2 { margin:0 0 8px; font-size:1.25rem; }
    .mini-kpis { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:16px; }
    .mini-kpi { background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.2); border-radius:12px; padding:12px; }
    .mini-kpi strong { display:block; font-size:1.2rem; }
    .mini-kpi span { font-size:0.78rem; color:#dbeafe; }
    .pillars { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin:10px 0 40px; }
    @media (max-width:980px) { .pillars { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media (max-width:520px) { .pillars { grid-template-columns:1fr; } }
    .pillar { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:18px; text-decoration:none; color:inherit; transition:border-color 0.15s,transform 0.15s; display:flex; flex-direction:column; gap:4px; }
    .pillar:hover { border-color:var(--blue); transform:translateY(-2px); }
    .pillar .tag { font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--blue); letter-spacing:0.04em; }
    .pillar h3 { margin:2px 0; font-size:1.02rem; }
    .pillar p { margin:0; font-size:0.84rem; color:var(--muted); }
    section.band { padding:26px 0 40px; }
    .sec-head { display:flex; justify-content:space-between; align-items:flex-end; gap:12px; flex-wrap:wrap; margin-bottom:16px; }
    .sec-head h2 { margin:0; font-size:1.5rem; }
    .sec-head p { margin:2px 0 0; color:var(--muted); font-size:0.92rem; }
    .toolbar { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px; }
    .chip { background:#fff; border:1px solid #cbd5e1; color:var(--slate); border-radius:999px; padding:6px 13px; font-size:0.84rem; font-weight:700; cursor:pointer; }
    .chip.active { background:var(--blue); border-color:var(--blue); color:#fff; }
    .grid-3 { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; }
    @media (max-width:980px) { .grid-3 { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media (max-width:620px) { .grid-3 { grid-template-columns:1fr; } }
    .card { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:20px; display:flex; flex-direction:column; justify-content:space-between; gap:12px; transition:border-color 0.15s, box-shadow 0.15s; }
    .card:hover { border-color:#93c5fd; box-shadow:0 8px 24px rgba(15,23,42,0.06); }
    .card-clickable { cursor:pointer; }
    .card-top { display:flex; justify-content:space-between; align-items:center; gap:8px; }
    .fav-btn { background:none; border:1px solid var(--border); border-radius:8px; padding:4px 8px; cursor:pointer; font-size:0.85rem; }
    .fav-btn.active { background:#fef9c3; border-color:#facc15; }
    .calc-box { background:var(--surface); border:1px solid var(--border); border-radius:18px; padding:24px; display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-top:20px; scroll-margin-top:84px; }
    @media (max-width:860px) { .calc-box { grid-template-columns:1fr; } }
    label { display:block; font-size:0.8rem; font-weight:700; color:var(--slate); margin-bottom:4px; }
    input, select { width:100%; padding:9px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:0.92rem; background:#fff; color:var(--navy); }
    .field-row { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:10px; }
    @media (max-width:520px) { .field-row { grid-template-columns:1fr; } }
    .result-card { background:var(--bg); border:1px solid var(--border); border-radius:14px; padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:12px; }
    .pricing-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; }
    @media (max-width:900px) { .pricing-grid { grid-template-columns:1fr; } }
    .price-card { background:var(--surface); border:1px solid var(--border); border-radius:18px; padding:24px; display:flex; flex-direction:column; justify-content:space-between; gap:14px; }
    .price-card.featured { border:2px solid var(--blue); box-shadow:0 12px 28px rgba(37,99,235,0.08); }
    .price-num { font-size:2rem; font-weight:900; margin:6px 0; }
    .price-card ul { margin:0; padding-left:18px; color:var(--slate); font-size:0.9rem; display:grid; gap:6px; }
    .newsletter { background:var(--surface); border:1px solid var(--border); border-radius:20px; padding:28px; display:grid; grid-template-columns:1.1fr 0.9fr; gap:20px; align-items:center; }
    @media (max-width:860px) { .newsletter { grid-template-columns:1fr; } }
    .topic-checks { display:flex; flex-wrap:wrap; gap:10px 16px; margin:10px 0 14px; font-size:0.86rem; color:var(--slate); }
    .topic-checks label { display:inline-flex; align-items:center; gap:6px; margin:0; font-weight:600; cursor:pointer; }
    .topic-checks input[type="checkbox"] { width:auto; }
    .toast { padding:10px 14px; border-radius:10px; font-size:0.88rem; margin-top:10px; display:none; font-weight:600; }
    .toast.ok { display:block; background:var(--ok-bg); color:var(--ok); }
    .toast.err { display:block; background:var(--err-bg); color:var(--err); }
    .modal-backdrop { display:none; position:fixed; inset:0; z-index:100; background:rgba(15,23,42,0.58); padding:20px; overflow-y:auto; }
    .modal-backdrop.open { display:block; }
    .modal-panel { max-width:700px; margin:36px auto; background:#fff; border-radius:18px; padding:26px; box-shadow:0 24px 60px rgba(15,23,42,0.28); position:relative; }
    .modal-close { position:absolute; top:16px; right:16px; border:1px solid #cbd5e1; background:#f8fafc; border-radius:8px; padding:6px 10px; cursor:pointer; font-weight:700; }
    footer { border-top:1px solid var(--border); background:#fff; padding:28px 0 40px; margin-top:24px; color:var(--slate); font-size:0.88rem; }
    .foot-grid { display:grid; grid-template-columns:1.3fr repeat(3,1fr); gap:20px; }
    @media (max-width:860px) { .foot-grid { grid-template-columns:1fr 1fr; } }
    footer a { color:var(--slate); text-decoration:none; display:block; padding:3px 0; }
    footer a:hover { color:var(--blue); }
    .muted { color:var(--muted); font-size:0.84rem; }
  </style>
</head>
<body>
  <header>
    <div class="nav">
      <a class="brand" href="/index.html"><img src="/logo.png" alt="GlobalBizKit logo" onerror="this.style.display='none'" /><span>Global<b>BizKit</b></span></a>
      <nav class="nav-links" aria-label="Primary navigation">
        <a href="/academy/index.html">Academy</a>
        <a href="/markets/">Markets</a>
        <a href="/invoice-studio.html">Action Centre</a>
        <a href="/shop.html">Shop</a>
        <a href="#pricing">Pricing</a>
        <a href="/contact.html">Contact</a>
      </nav>
      <div class="nav-actions">
        <select id="globalCurrency" aria-label="Display currency" style="width:auto;padding:7px 10px;font-size:0.84rem;">
          <option value="ZAR" selected>ZAR (R)</option>
          <option value="USD">USD ($)</option>
          <option value="GBP">GBP (£)</option>
          <option value="EUR">EUR (€)</option>
        </select>
        <span id="navUserEmail" class="user-pill hidden"></span>
        <a class="btn btn-primary btn-sm" id="portalNavBtn" href="/portal/">Enter Portal</a>
        <button class="btn btn-secondary btn-sm hidden" id="navSignOutBtn" type="button">Sign Out</button>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <div>
        <span class="eyebrow">GLOBAL BUSINESS PORTAL · ZAR DEFAULT · PWA READY</span>
        <h1>Your Business. Your Numbers. Your Growth.</h1>
        <p>One connected platform for structured business education, verified market intelligence, practical calculators and Invoice Studio, and one-time toolkits.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/portal/">Enter GlobalBizKit Portal</a>
          <a class="btn btn-secondary" href="/invoice-studio.html">Open Action Centre</a>
          <a class="btn btn-secondary" href="/academy/index.html">Global Business Academy</a>
        </div>
        <div class="search-box">
          <input id="heroSearch" type="search" placeholder="Search calculators, generators, academy guides or toolkits..." aria-label="Search GlobalBizKit" />
          <button class="btn btn-primary btn-sm" type="button" id="heroSearchBtn">Search</button>
        </div>
        <div class="muted" style="margin-top:8px;">Recently used: <span id="recentList">None yet</span></div>
      </div>

      <aside class="hero-card" aria-label="Platform highlights">
        <div class="muted" style="color:#bfdbfe;">CONNECTED PORTAL &amp; MARKETPLACE</div>
        <h2>Academy · Markets · Action Centre · Shop</h2>
        <p style="color:#dbeafe;margin:0;font-size:0.92rem;">Start free with browser calculators, manage invoices in Action Centre, or buy once-off toolkits in ZAR with no auto-subscriptions.</p>
        <div class="mini-kpis">
          <div class="mini-kpi"><strong>19 + 1</strong><span>Calculators &amp; Invoice Studio</span></div>
          <div class="mini-kpi" data-price-zar="149" data-price-suffix="/mo"><strong>R149/mo</strong><span>Growing Business Pro</span></div>
          <div class="mini-kpi" data-price-zar="399" data-price-suffix=" once"><strong>R399 once</strong><span>Business-in-a-Box</span></div>
          <div class="mini-kpi"><strong>7 Depts</strong><span>9 Flagship Programmes</span></div>
        </div>
      </aside>
    </section>

    <nav class="pillars" aria-label="Four core pillars">
      <a class="pillar" href="/academy/index.html">
        <div class="tag">01 · Academy</div>
        <h3>Global Business Academy</h3>
        <p>7 core departments, 9 flagship tracks &amp; completion records.</p>
      </a>
      <a class="pillar" href="/markets/">
        <div class="tag">02 · Intelligence</div>
        <h3>Markets &amp; Intelligence</h3>
        <p>Attributed briefings, indices, FX, commodities &amp; calendar.</p>
      </a>
      <a class="pillar" href="/invoice-studio.html">
        <div class="tag">03 · Action Centre</div>
        <h3>Business Action Centre</h3>
        <p>Invoice Studio, quotes, receipts &amp; 19 browser calculators.</p>
      </a>
      <a class="pillar" href="/shop.html">
        <div class="tag">04 · Shop</div>
        <h3>GlobalBizKit Shop</h3>
        <p>Curated workbooks &amp; toolkits in ZAR with no auto-renew.</p>
      </a>
    </nav>

    <section class="band" id="tools">
      <div class="sec-head">
        <div>
          <h2>Business Tools Directory</h2>
          <p>Filter by category, save favourites, and calculate directly in your browser.</p>
        </div>
        <span class="muted" id="toolCountLabel">Showing tools</span>
      </div>

      <div class="toolbar" id="toolFilters">
        <button class="chip active" type="button" data-cat="all">All</button>
        <button class="chip" type="button" data-cat="favorites">Favourites</button>
        <button class="chip" type="button" data-cat="Finance">Finance</button>
        <button class="chip" type="button" data-cat="Pricing">Pricing</button>
        <button class="chip" type="button" data-cat="Growth">Growth &amp; HR</button>
        <button class="chip" type="button" data-cat="Documents">Documents</button>
      </div>

      <div class="grid-3" id="toolsGrid"></div>

      <div class="calc-box" id="liveCalcPanel">
        <div>
          <div class="muted" style="font-weight:700;color:var(--blue);text-transform:uppercase;">Interactive Calculator</div>
          <h3 id="calcTitle" style="margin:4px 0 12px;">Profit Margin &amp; Markup Calculator</h3>
          <div id="calcInputs"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button class="btn btn-primary btn-sm" type="button" id="calcRunBtn">Calculate</button>
            <button class="btn btn-secondary btn-sm" type="button" id="calcResetBtn">Reset</button>
            <button class="btn btn-secondary btn-sm" type="button" id="calcCopyBtn">Copy Summary</button>
          </div>
        </div>
        <div class="result-card">
          <div>
            <div class="muted">CALCULATED RESULT (ESTIMATE)</div>
            <div id="calcOutput" style="font-size:1.15rem;font-weight:800;margin-top:8px;color:var(--navy);">Enter values and click Calculate.</div>
            <p class="muted" id="calcExplain" style="margin:8px 0 0;"></p>
            <p class="muted" id="calcNote" style="margin-top:10px;">Informational estimate only — verify tax and statutory rules with a qualified advisor.</p>
          </div>
          <a class="btn btn-secondary btn-sm" href="/invoice-studio.html">Use Figures in Invoice Studio</a>
        </div>
      </div>
    </section>

    <section class="band" id="guides">
      <div class="sec-head">
        <div>
          <h2>Featured Academy Briefs</h2>
          <p>Practical Knowledge. Real Business Skills. Better Decisions. Click any brief or open the full Academy.</p>
        </div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <span class="muted" id="guideCountLabel">8 guides</span>
          <a class="btn btn-secondary btn-sm" href="/academy/index.html">All 15 Courses →</a>
        </div>
      </div>
      <div class="toolbar" id="guideFilters">
        <button class="chip active" type="button" data-gcat="all">All Categories</button>
        <button class="chip" type="button" data-gcat="Starting a Business">Starting</button>
        <button class="chip" type="button" data-gcat="Business Finance">Finance</button>
        <button class="chip" type="button" data-gcat="Marketing">Marketing</button>
        <button class="chip" type="button" data-gcat="Sales">Sales</button>
        <button class="chip" type="button" data-gcat="Business Operations">Operations</button>
        <button class="chip" type="button" data-gcat="Human Resources">HR</button>
        <button class="chip" type="button" data-gcat="International Business">International</button>
        <button class="chip" type="button" data-gcat="Business Technology">Technology</button>
      </div>
      <div class="grid-3" id="guidesGrid"></div>
    </section>

    <section class="band" id="pricing">
      <div class="sec-head">
        <div>
          <h2>Plans &amp; One-Time Purchases (ZAR Default)</h2>
          <p>Business-in-a-Box remains a separate once-off purchase and never auto-enrols into subscriptions. Display conversions are indicative; Paystack checkout bills in ZAR.</p>
        </div>
      </div>
      <div class="pricing-grid">
        <article class="price-card">
          <div>
            <div class="muted" style="font-weight:700;">STARTER</div>
            <div class="price-num">Free</div>
            <ul>
              <li>19 free calculators &amp; converters</li>
              <li>Selected Academy briefs &amp; public market views</li>
              <li>Basic Invoice Studio access</li>
            </ul>
          </div>
          <a class="btn btn-secondary" href="/invoice-studio.html">Start Free</a>
        </article>
        <article class="price-card featured">
          <div>
            <div class="muted" style="font-weight:700;color:var(--blue);">GROWING BUSINESS PRO</div>
            <div class="price-num" id="proPriceDisplay">R149<span class="muted" style="font-size:0.95rem;font-weight:600;">/month ZAR</span></div>
            <ul>
              <li>Enhanced workspace &amp; reporting</li>
              <li>Saved customers, products &amp; history</li>
              <li>Subscription management portal</li>
            </ul>
          </div>
          <a class="btn btn-primary" href="/pricing.html">Manage Subscription</a>
        </article>
        <article class="price-card">
          <div>
            <div class="muted" style="font-weight:700;">BUSINESS-IN-A-BOX</div>
            <div class="price-num" id="boxPriceDisplay">R399<span class="muted" style="font-size:0.95rem;font-weight:600;"> once-off ZAR</span></div>
            <ul>
              <li>Separate one-time payment</li>
              <li>Editable Excel, Sheets &amp; DOC packs</li>
              <li>No recurring subscription attached</li>
            </ul>
          </div>
          <a class="btn btn-secondary" href="/shop.html#business-in-a-box">Buy Once-Off in Shop</a>
        </article>
      </div>
    </section>

    <section class="band">
      <div class="newsletter">
        <div>
          <div class="muted" style="font-weight:700;color:var(--blue);">NEWSLETTER &amp; UPDATES</div>
          <h2 style="margin:4px 0 6px;">Get Weekly Business Insights &amp; New Tools</h2>
          <p class="muted" style="margin:0;">Choose what you want to receive. Unsubscribe anytime; privacy notice applies.</p>
          <div class="topic-checks">
            <label><input type="checkbox" value="insights" checked /> Weekly insights</label>
            <label><input type="checkbox" value="tools" checked /> New tools</label>
            <label><input type="checkbox" value="resources" /> New downloads</label>
            <label><input type="checkbox" value="guides" /> Growth guides</label>
          </div>
          <label><input type="checkbox" id="nlConsent" style="width:auto;" /> I consent to receive GlobalBizKit emails under the privacy policy.</label>
        </div>
        <div>
          <form id="newsletterForm" style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="nlEmail" type="email" required placeholder="you@business.co.za" aria-label="Email address" style="flex:1;min-width:220px;" />
            <button class="btn btn-primary" type="submit">Subscribe</button>
          </form>
          <div id="nlStatus" class="toast" role="status"></div>
        </div>
      </div>
    </section>
  </main>

  <div id="guideModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="gmTitle">
    <div class="modal-panel">
      <button id="gmClose" class="modal-close" type="button" aria-label="Close guide">✕</button>
      <div id="gmMeta" class="muted" style="font-weight:700;color:var(--blue);text-transform:uppercase;margin-bottom:4px;"></div>
      <h2 id="gmTitle" style="margin:0 0 10px;font-size:1.4rem;"></h2>
      <p id="gmSummary" style="color:var(--slate);margin:0 0 14px;"></p>
      <div id="gmBody" style="color:var(--navy);font-size:0.95rem;line-height:1.65;"></div>
      <div id="gmExample" style="margin-top:14px;padding:12px 14px;background:#f8fafc;border:1px solid var(--border);border-radius:10px;font-size:0.88rem;color:var(--slate);"></div>
      <div id="gmCountry" style="margin-top:12px;padding:12px 14px;background:var(--blue-soft);border:1px solid #bfdbfe;border-radius:10px;font-size:0.86rem;color:#1e3a8a;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">
        <button id="gmToolBtn" type="button" class="btn btn-primary btn-sm">Open Related Tool</button>
        <a class="btn btn-secondary btn-sm" href="/academy/index.html">Open Full Academy</a>
        <button id="gmDoneBtn" type="button" class="btn btn-secondary btn-sm">Close</button>
      </div>
    </div>
  </div>

  <footer>
    <div class="container foot-grid">
      <div>
        <strong>GlobalBizKit</strong>
        <p class="muted">Global productivity &amp; knowledge platform · ZAR default billing. Calculated figures are estimates unless reconciled in accounting.</p>
      </div>
      <div>
        <strong>Platform</strong>
        <a href="/academy/index.html">Global Business Academy</a>
        <a href="/markets/">Markets &amp; Intelligence</a>
        <a href="/invoice-studio.html">Action Centre &amp; Invoice Studio</a>
        <a href="/resources/index.html">Resource Library</a>
        <a href="/shop.html">Shop &amp; Toolkits</a>
      </div>
      <div>
        <strong>Company</strong>
        <a href="/portal/">GlobalBizKit Portal</a>
        <a href="/pricing.html">Pricing &amp; Billing</a>
        <a href="/contact.html">Contact &amp; Support</a>
      </div>
      <div>
        <strong>Trust</strong>
        <a href="/sitemap.xml">Sitemap</a>
        <a href="/robots.txt">Robots.txt</a>
        <a href="/contact.html#privacy">Privacy &amp; Unsubscribe</a>
      </div>
    </div>
  </footer>

  <script src="/js/gbk-config.js"></script>
  <script>
    const TOOLS = [
      { id:"margin", title:"Profit Margin & Markup Calculator", cat:"Pricing", popular:true, desc:"Compute gross margin %, markup %, and profit from cost and selling price." },
      { id:"breakeven", title:"Break-Even Calculator", cat:"Finance", popular:true, desc:"Find units and revenue required to cover fixed costs." },
      { id:"cashflow", title:"Cash Flow Calculator", cat:"Finance", popular:true, desc:"Estimate net cash movement and closing balance from opening cash, inflows, and outflows." },
      { id:"hourly", title:"Freelance Hourly Rate Calculator", cat:"Pricing", popular:true, desc:"Convert target income, overhead, and billable hours into a sustainable rate." },
      { id:"vat", title:"VAT / Tax Calculator", cat:"Finance", popular:true, desc:"Add or extract a configurable tax rate for any country." },
      { id:"roi", title:"Return on Investment (ROI) Calculator", cat:"Finance", popular:true, desc:"Measure percentage return and net gain on any campaign or investment." },
      { id:"netprofit", title:"Net Profit Calculator", cat:"Finance", popular:false, desc:"Estimate bottom-line net profit and net margin after all expenses and tax." },
      { id:"grossprofit", title:"Gross Profit Calculator", cat:"Finance", popular:false, desc:"Calculate revenue minus cost of goods sold (COGS) and gross margin %." },
      { id:"startup-cost", title:"Startup Cost Estimator", cat:"Finance", popular:false, desc:"Combine one-off setup costs with monthly operating runway." },
      { id:"dti", title:"Debt-to-Income Calculator", cat:"Finance", popular:false, desc:"Check monthly debt obligations as a percentage of monthly income." },
      { id:"loan", title:"Loan Affordability Calculator", cat:"Finance", popular:false, desc:"Estimate monthly repayment and total interest on a business loan." },
      { id:"clv", title:"Customer Lifetime Value (CLV) Calculator", cat:"Growth", popular:true, desc:"Estimate total revenue value a repeat customer brings over their relationship." },
      { id:"cac", title:"Customer Acquisition Cost (CAC) Calculator", cat:"Growth", popular:false, desc:"Divide sales and marketing spend by new customers acquired." },
      { id:"growth", title:"Business Growth Calculator", cat:"Growth", popular:false, desc:"Project future revenue over multiple periods using compound growth rate." },
      { id:"forecast", title:"Sales Forecasting Calculator", cat:"Growth", popular:false, desc:"Estimate monthly sales from leads, conversion rate, and average deal value." },
      { id:"emp-cost", title:"Employee Cost Calculator", cat:"Growth", popular:false, desc:"Estimate total employer cost including base salary and statutory on-costs." },
      { id:"overtime", title:"Overtime Calculator", cat:"Growth", popular:false, desc:"Calculate regular pay, overtime hours, and total gross pay." },
      { id:"commission", title:"Commission Calculator", cat:"Growth", popular:false, desc:"Compute sales commission earnings from base pay, sales, and rate %." },
      { id:"reorder", title:"Stock Reorder Calculator", cat:"Growth", popular:false, desc:"Find your reorder point from daily sales, lead time, and safety stock." },
      { id:"invoice-gen", title:"Invoice Studio (Invoices, Quotes & Receipts)", cat:"Documents", popular:true, desc:"Draft, brand, export PDF/Excel, and manage customer billing in Invoice Studio." }
    ];

    const GUIDES = [
      { id:"starting", cat:"Starting a Business", date:"Reviewed 2026-12", title:"Structuring Your First Business Plan", summary:"Validate demand, unit economics, and launch milestones before committing capital.", steps:["Define your target customer and specific problem solved.","Estimate startup costs, fixed overhead, and break-even units.","Set 30-, 60-, and 90-day milestones with clear revenue targets."], example:"A mobile workshop with R15,000 fixed monthly costs selling R800 jobs at R300 variable cost needs 30 jobs/month to break even.", country:"Registration bodies vary: CIPC/SARS (South Africa), Companies House/HMRC (UK), LLC/IRS EIN (US), CRA (Canada), ASIC/ABN (Australia).", toolId:"breakeven" },
      { id:"finance", cat:"Business Finance", date:"Reviewed 2026-12", title:"Cash Flow vs. Profit for Small Teams", summary:"Track receivables, payment terms, and tax obligations separately from bank balance.", steps:["Calculate gross and net margin separately from cash on hand.","Follow up unpaid invoices at 7, 14, and 30 days.","Keep statutory tax/VAT collected in a separate reserve."], example:"Invoicing R60,000 shows profit on paper, but if clients pay in 60 days, cash flow still needs operating buffer.", country:"VAT/GST/sales tax thresholds differ across SA, UK, US (state-level), Canada, and Australia. Verify current rules with a qualified advisor.", toolId:"cashflow" },
      { id:"marketing", cat:"Marketing", date:"Reviewed 2026-12", title:"Measuring Campaign ROI & Acquisition Cost", summary:"Know which channels actually pay back before scaling your ad budget.", steps:["Track total spend per channel including tools and creative.","Divide spend by new paying customers for CAC.","Compare CAC against Customer Lifetime Value (CLV)."], example:"Spending R4,500 to win 6 customers gives a CAC of R750. If average CLV is R3,750, your CLV:CAC ratio is 5:1.", country:"Ensure ad tracking and email marketing follow local privacy laws: POPIA (SA), UK GDPR (UK), CAN-SPAM (US), CASL (Canada), Privacy Act (AU).", toolId:"roi" },
      { id:"sales", cat:"Sales", date:"Reviewed 2026-12", title:"Building a Simple Sales Forecast", summary:"Turn lead volume and conversion rates into predictable monthly revenue.", steps:["Measure average monthly leads from referrals, web, and outreach.","Track your percentage of leads that become paying clients.","Multiply leads × conversion rate × average invoice value."], example:"80 leads × 15% conversion × R1,800 average job = R21,600 projected monthly sales.", country:"Use default ZAR or local currency and standard billing terms (EFT/Paystack/card).", toolId:"forecast" },
      { id:"operations", cat:"Business Operations", date:"Reviewed 2026-12", title:"Preventing Stockouts with Reorder Points", summary:"Order inventory at the right time so cash isn't trapped in slow-moving stock.", steps:["Calculate average daily units sold for each top item.","Multiply by supplier lead time in days.","Add a safety stock buffer for unexpected demand spikes."], example:"Selling 4 units/day with a 7-day lead time and 10 safety units gives a reorder point of 38 units.", country:"Factor in customs and shipping lead times for imported stock across SA, UK, US, Canada, and Australia.", toolId:"reorder" },
      { id:"hr", cat:"Human Resources", date:"Reviewed 2026-12", title:"Budgeting True Employee Costs", summary:"Look beyond base salary to include statutory contributions and overtime.", steps:["Start with gross base salary or hourly wage.","Add employer on-costs (UIF/levies/benefits/pension) as a percentage.","Model expected overtime hours for busy seasons."], example:"A R18,000/month salary plus 15% employer on-costs requires R20,700/month in payroll budget.", country:"Payroll levies, minimum wages, and overtime multipliers are statutory and differ by country.", toolId:"emp-cost" },
      { id:"international", cat:"International Business", date:"Reviewed 2026-12", title:"Cross-Border Invoicing & Currency Basics", summary:"Handle multi-currency quotes, bank references, and export documentation cleanly.", steps:["State the billing currency, invoice number, and due date clearly.","Include SWIFT/BIC or local clearing codes and reference instructions.","Record FX conversion fees separately upon receipt."], example:"Quoting USD $500 to an overseas client should clearly state who covers intermediary bank transfer fees.", country:"Export VAT/GST zero-rating and withholding tax rules vary by buyer and seller jurisdiction.", toolId:"vat" },
      { id:"technology", cat:"Business Technology", date:"Reviewed 2026-12", title:"Setting Up a Paperless Admin Stack", summary:"Connect calculators, cloud invoicing, and structured document archives.", steps:["Use standardised invoice numbering and customer records.","Export PDFs for clients and CSV/Excel for monthly reconciliation.","Back up financial records and keep customer data isolated."], example:"Moving from manual Word invoices to Invoice Studio cuts quote-to-invoice time and reduces numbering errors.", toolId:"invoice-gen" }
    ];

    const FAV_KEY = "gbk_fav_tools_v1";
    const REC_KEY = "gbk_recent_tools_v1";
    const FX_FROM_ZAR = { ZAR:1, USD:0.055, GBP:0.0435, EUR:0.0505 };
    const SYM = { ZAR:"R", USD:"$", GBP:"£", EUR:"€" };

    let activeCat = "all", activeGuideCat = "all", activeTool = "margin", activeGuideTool = "margin";
    const esc = v => String(v ?? "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
    const getFavs = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); } catch { return []; } };
    const setFavs = v => { try { localStorage.setItem(FAV_KEY, JSON.stringify(v)); } catch {} };
    const getRecs = () => { try { return JSON.parse(localStorage.getItem(REC_KEY) || "[]"); } catch { return []; } };
    const curr = () => document.getElementById("globalCurrency").value || "ZAR";
    const sym = () => SYM[curr()] || "R";
    const num = id => { const v = Number(document.getElementById(id)?.value); return Number.isFinite(v) ? v : 0; };

    function syncPricingDisplay() {
      const c = curr(), s = sym(), rate = FX_FROM_ZAR[c] || 1;
      const fmt = zar => c === "ZAR" ? `${s}${zar}` : `${s}${(zar * rate).toFixed(2)}`;
      document.getElementById("proPriceDisplay").innerHTML = `${fmt(149)}<span class="muted" style="font-size:0.95rem;font-weight:600;">/month ${esc(c)}</span>`;
      document.getElementById("boxPriceDisplay").innerHTML = `${fmt(399)}<span class="muted" style="font-size:0.95rem;font-weight:600;"> once-off ${esc(c)}</span>`;
      document.querySelectorAll("[data-price-zar]").forEach(el => {
        const zar = Number(el.dataset.priceZar) || 0;
        const suffix = el.dataset.priceSuffix || "";
        const strong = el.querySelector("strong");
        if (strong) strong.textContent = `${fmt(zar)}${suffix}`;
      });
    }

    function recordRecent(id) {
      const next = [id, ...getRecs().filter(x => x !== id)].slice(0, 4);
      try { localStorage.setItem(REC_KEY, JSON.stringify(next)); } catch {}
      renderRecent();
    }

    function renderRecent() {
      const recs = getRecs().map(id => TOOLS.find(t => t.id === id)?.title).filter(Boolean);
      document.getElementById("recentList").textContent = recs.length ? recs.join(" · ") : "None yet";
    }

    function renderTools() {
      const q = document.getElementById("heroSearch").value.trim().toLowerCase();
      const favs = getFavs();
      const list = TOOLS.filter(t => {
        if (activeCat === "favorites" && !favs.includes(t.id)) return false;
        if (activeCat !== "all" && activeCat !== "favorites" && t.cat !== activeCat) return false;
        return !q || `${t.title} ${t.cat} ${t.desc}`.toLowerCase().includes(q);
      });
      document.getElementById("toolCountLabel").textContent = `${list.length} tool${list.length === 1 ? "" : "s"}`;
      document.getElementById("toolsGrid").innerHTML = list.map(t => `
        <article class="card">
          <div>
            <div class="card-top">
              <span class="muted" style="font-weight:700;color:var(--blue);">${esc(t.cat.toUpperCase())}${t.popular ? " · POPULAR" : ""}</span>
              <button class="fav-btn ${favs.includes(t.id) ? "active" : ""}" type="button" data-fav="${esc(t.id)}" aria-label="Favourite ${esc(t.title)}">★</button>
            </div>
            <h3 style="margin:6px 0 4px;font-size:1.06rem;">${esc(t.title)}</h3>
            <p class="muted" style="margin:0;">${esc(t.desc)}</p>
          </div>
          <div>
            ${t.id === "invoice-gen"
              ? `<a class="btn btn-primary btn-sm" href="/invoice-studio.html">Open Invoice Studio</a>`
              : `<button class="btn btn-primary btn-sm" type="button" data-open-calc="${esc(t.id)}">Open Calculator</button>`}
          </div>
        </article>
      `).join("") || `<p class="muted">No matching tools found.</p>`;
    }

    function renderGuides() {
      const q = document.getElementById("heroSearch").value.trim().toLowerCase();
      const list = GUIDES.filter(g => {
        if (activeGuideCat !== "all" && g.cat !== activeGuideCat) return false;
        return !q || `${g.title} ${g.cat} ${g.summary}`.toLowerCase().includes(q);
      });
      document.getElementById("guideCountLabel").textContent = `${list.length} guide${list.length === 1 ? "" : "s"}`;
      document.getElementById("guidesGrid").innerHTML = list.map(g => `
        <article class="card card-clickable" data-guide="${esc(g.id)}" tabindex="0" role="button" aria-label="Open guide: ${esc(g.title)}">
          <div>
            <div class="muted" style="font-weight:700;color:var(--blue);">${esc(g.cat.toUpperCase())} · ${esc(g.date)}</div>
            <h3 style="margin:6px 0 4px;font-size:1.06rem;">${esc(g.title)}</h3>
            <p class="muted" style="margin:0;">${esc(g.summary)}</p>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="muted">ZA, UK, US, CA, AU</span>
            <span style="font-weight:700;color:var(--blue);font-size:0.86rem;">Read Brief →</span>
          </div>
        </article>
      `).join("") || `<p class="muted">No matching guides found.</p>`;
    }

    const CALC_FORMS = {
      margin: s => `<div class="field-row"><div><label for="cCost">Cost (${s})</label><input id="cCost" type="number" min="0" value="600"/></div><div><label for="cPrice">Selling Price (${s})</label><input id="cPrice" type="number" min="0" value="1000"/></div></div>`,
      breakeven: s => `<div class="field-row"><div><label for="cFixed">Fixed Costs (${s})</label><input id="cFixed" type="number" min="0" value="15000"/></div><div><label for="cPrice">Price / Unit (${s})</label><input id="cPrice" type="number" min="0.01" value="800"/></div></div><div><label for="cVar">Variable Cost / Unit (${s})</label><input id="cVar" type="number" min="0" value="300"/></div>`,
      cashflow: s => `<div class="field-row"><div><label for="cOpen">Opening Cash (${s})</label><input id="cOpen" type="number" value="20000"/></div><div><label for="cIn">Cash Inflows (${s})</label><input id="cIn" type="number" min="0" value="85000"/></div></div><div><label for="cOut">Cash Outflows &amp; Tax (${s})</label><input id="cOut" type="number" min="0" value="74000"/></div>`,
      hourly: s => `<div class="field-row"><div><label for="cTarget">Target Annual Income (${s})</label><input id="cTarget" type="number" min="0" value="420000"/></div><div><label for="cOverhead">Annual Overhead (${s})</label><input id="cOverhead" type="number" min="0" value="60000"/></div></div><div><label for="cHours">Billable Hours / Year</label><input id="cHours" type="number" min="1" value="1200"/></div>`,
      vat: s => `<div class="field-row"><div><label for="cAmt">Amount (${s})</label><input id="cAmt" type="number" min="0" value="1000"/></div><div><label for="cRate">Tax Rate (%)</label><input id="cRate" type="number" min="0" max="100" step="0.5" value="15"/></div></div><div><label for="cMode">Mode</label><select id="cMode"><option value="add">Add Tax (Exclusive)</option><option value="extract">Extract Tax (Inclusive)</option></select></div>`,
      roi: s => `<div class="field-row"><div><label for="cInv">Amount Invested (${s})</label><input id="cInv" type="number" min="0.01" value="10000"/></div><div><label for="cRet">Amount Returned (${s})</label><input id="cRet" type="number" min="0" value="14500"/></div></div>`,
      netprofit: s => `<div class="field-row"><div><label for="cRev">Total Revenue (${s})</label><input id="cRev" type="number" min="0" value="100000"/></div><div><label for="cExp">Total Expenses &amp; Tax (${s})</label><input id="cExp" type="number" min="0" value="72000"/></div></div>`,
      grossprofit: s => `<div class="field-row"><div><label for="cRev">Revenue (${s})</label><input id="cRev" type="number" min="0" value="100000"/></div><div><label for="cCogs">Cost of Goods Sold (${s})</label><input id="cCogs" type="number" min="0" value="58000"/></div></div>`,
      "startup-cost": s => `<div class="field-row"><div><label for="cOne">One-Off Setup Costs (${s})</label><input id="cOne" type="number" min="0" value="25000"/></div><div><label for="cMon">Monthly Operating Cost (${s})</label><input id="cMon" type="number" min="0" value="12000"/></div></div><div><label for="cMos">Runway Months</label><input id="cMos" type="number" min="1" value="6"/></div>`,
      dti: s => `<div class="field-row"><div><label for="cDebt">Monthly Debt Payments (${s})</label><input id="cDebt" type="number" min="0" value="6000"/></div><div><label for="cInc">Monthly Gross Income (${s})</label><input id="cInc" type="number" min="1" value="25000"/></div></div>`,
      loan: s => `<div class="field-row"><div><label for="cPrin">Loan Amount (${s})</label><input id="cPrin" type="number" min="1" value="100000"/></div><div><label for="cApr">Annual Interest Rate (%)</label><input id="cApr" type="number" min="0" step="0.1" value="11.5"/></div></div><div><label for="cTerm">Term (Months)</label><input id="cTerm" type="number" min="1" value="36"/></div>`,
      clv: s => `<div class="field-row"><div><label for="cAvg">Avg Purchase Value (${s})</label><input id="cAvg" type="number" min="0" value="850"/></div><div><label for="cFreq">Purchases / Year</label><input id="cFreq" type="number" min="0" value="4"/></div></div><div><label for="cYrs">Customer Lifespan (Years)</label><input id="cYrs" type="number" min="0" step="0.5" value="3"/></div>`,
      cac: s => `<div class="field-row"><div><label for="cSpend">Marketing &amp; Sales Spend (${s})</label><input id="cSpend" type="number" min="0" value="6000"/></div><div><label for="cCust">New Customers Acquired</label><input id="cCust" type="number" min="1" value="12"/></div></div>`,
      growth: s => `<div class="field-row"><div><label for="cStart">Current Revenue (${s})</label><input id="cStart" type="number" min="0" value="50000"/></div><div><label for="cRate">Growth Rate / Period (%)</label><input id="cRate" type="number" step="0.5" value="10"/></div></div><div><label for="cPer">Number of Periods</label><input id="cPer" type="number" min="1" value="12"/></div>`,
      forecast: s => `<div class="field-row"><div><label for="cLeads">Monthly Leads</label><input id="cLeads" type="number" min="0" value="80"/></div><div><label for="cConv">Conversion Rate (%)</label><input id="cConv" type="number" min="0" max="100" step="0.5" value="15"/></div></div><div><label for="cDeal">Average Deal Value (${s})</label><input id="cDeal" type="number" min="0" value="1800"/></div>`,
      "emp-cost": s => `<div class="field-row"><div><label for="cSal">Base Monthly Salary (${s})</label><input id="cSal" type="number" min="0" value="18000"/></div><div><label for="cOn">Employer On-Costs (%)</label><input id="cOn" type="number" min="0" value="15"/></div></div>`,
      overtime: s => `<div class="field-row"><div><label for="cHr">Hourly Rate (${s})</label><input id="cHr" type="number" min="0" value="180"/></div><div><label for="cOt">Overtime Hours</label><input id="cOt" type="number" min="0" value="10"/></div></div><div><label for="cMult">Overtime Multiplier</label><input id="cMult" type="number" min="1" step="0.25" value="1.5"/></div>`,
      commission: s => `<div class="field-row"><div><label for="cBase">Base Pay (${s})</label><input id="cBase" type="number" min="0" value="8000"/></div><div><label for="cSales">Total Sales (${s})</label><input id="cSales" type="number" min="0" value="65000"/></div></div><div><label for="cCom">Commission Rate (%)</label><input id="cCom" type="number" min="0" max="100" step="0.5" value="8"/></div>`,
      reorder: () => `<div class="field-row"><div><label for="cDay">Avg Daily Units Sold</label><input id="cDay" type="number" min="0" value="4"/></div><div><label for="cLead">Supplier Lead Time (Days)</label><input id="cLead" type="number" min="0" value="7"/></div></div><div><label for="cSafe">Safety Stock (Units)</label><input id="cSafe" type="number" min="0" value="10"/></div>`
    };

    function renderCalcForm() {
      const t = TOOLS.find(x => x.id === activeTool) || TOOLS[0];
      document.getElementById("calcTitle").textContent = t.title;
      document.getElementById("calcInputs").innerHTML = (CALC_FORMS[activeTool] || CALC_FORMS.margin)(esc(sym()));
      runCalc();
    }

    function runCalc() {
      const s = sym();
      let text = "", explain = "";
      if (activeTool === "breakeven") {
        const cm = num("cPrice") - num("cVar");
        if (cm <= 0) { text = "Contribution margin must be above 0."; }
        else { const u = Math.ceil(num("cFixed") / cm); text = `${u} units (${s}${(u * num("cPrice")).toFixed(2)} revenue)`; explain = `Each unit contributes ${s}${cm.toFixed(2)} toward fixed costs.`; }
      } else if (activeTool === "cashflow") {
        const net = num("cIn") - num("cOut"), close = num("cOpen") + net;
        text = `Net Cash Flow: ${s}${net.toFixed(2)} · Closing: ${s}${close.toFixed(2)}`;
        explain = net >= 0 ? "Positive operating cash movement for the period." : "Outflows exceed inflows; review receivables and timing.";
      } else if (activeTool === "hourly") {
        const r = (num("cTarget") + num("cOverhead")) / Math.max(1, num("cHours"));
        text = `${s}${r.toFixed(2)} / billable hour`; explain = `Covers target income plus annual overhead across ${Math.max(1, num("cHours"))} hours.`;
      } else if (activeTool === "vat") {
        const amt = num("cAmt"), rate = num("cRate") / 100, mode = document.getElementById("cMode")?.value || "add";
        if (mode === "extract") { const net = amt / (1 + rate); text = `Net: ${s}${net.toFixed(2)} · Tax: ${s}${(amt - net).toFixed(2)}`; }
        else { const tax = amt * rate; text = `Tax: ${s}${tax.toFixed(2)} · Total: ${s}${(amt + tax).toFixed(2)}`; }
      } else if (activeTool === "roi") {
        const inv = Math.max(0.01, num("cInv")), gain = num("cRet") - inv;
        text = `${((gain / inv) * 100).toFixed(1)}% ROI (${s}${gain.toFixed(2)} net gain)`;
      } else if (activeTool === "netprofit") {
        const rev = num("cRev"), np = rev - num("cExp");
        text = `Net Profit: ${s}${np.toFixed(2)} (${rev > 0 ? ((np / rev) * 100).toFixed(1) : "0.0"}% margin)`;
      } else if (activeTool === "grossprofit") {
        const rev = num("cRev"), gp = rev - num("cCogs");
        text = `Gross Profit: ${s}${gp.toFixed(2)} (${rev > 0 ? ((gp / rev) * 100).toFixed(1) : "0.0"}% margin)`;
      } else if (activeTool === "startup-cost") {
        const total = num("cOne") + num("cMon") * Math.max(1, num("cMos"));
        text = `Total Capital Needed: ${s}${total.toFixed(2)}`;
      } else if (activeTool === "dti") {
        text = `DTI Ratio: ${((num("cDebt") / Math.max(1, num("cInc"))) * 100).toFixed(1)}%`;
      } else if (activeTool === "loan") {
        const p = num("cPrin"), r = (num("cApr") / 100) / 12, n = Math.max(1, num("cTerm"));
        const pmt = r === 0 ? p / n : (p * r) / (1 - Math.pow(1 + r, -n));
        text = `${s}${pmt.toFixed(2)} / month · Total: ${s}${(pmt * n).toFixed(2)}`;
      } else if (activeTool === "clv") {
        text = `Estimated CLV: ${s}${(num("cAvg") * num("cFreq") * num("cYrs")).toFixed(2)}`;
      } else if (activeTool === "cac") {
        text = `CAC: ${s}${(num("cSpend") / Math.max(1, num("cCust"))).toFixed(2)} / customer`;
      } else if (activeTool === "growth") {
        const future = num("cStart") * Math.pow(1 + num("cRate") / 100, Math.max(1, num("cPer")));
        text = `Projected Revenue: ${s}${future.toFixed(2)}`;
      } else if (activeTool === "forecast") {
        const deals = num("cLeads") * (num("cConv") / 100);
        text = `${deals.toFixed(1)} deals · ${s}${(deals * num("cDeal")).toFixed(2)} projected`;
      } else if (activeTool === "emp-cost") {
        const total = num("cSal") * (1 + num("cOn") / 100);
        text = `Total Employer Cost: ${s}${total.toFixed(2)} / month`;
      } else if (activeTool === "overtime") {
        const ot = num("cHr") * num("cOt") * num("cMult");
        text = `Overtime Pay: ${s}${ot.toFixed(2)}`;
      } else if (activeTool === "commission") {
        const comm = num("cSales") * (num("cCom") / 100);
        text = `Commission: ${s}${comm.toFixed(2)} · Total Pay: ${s}${(num("cBase") + comm).toFixed(2)}`;
      } else if (activeTool === "reorder") {
        text = `Reorder Point: ${Math.ceil(num("cDay") * num("cLead") + num("cSafe"))} units`;
      } else {
        const cost = num("cCost"), price = num("cPrice"), profit = price - cost;
        text = `Profit: ${s}${profit.toFixed(2)} · Margin: ${price > 0 ? ((profit / price) * 100).toFixed(1) : "0.0"}% · Markup: ${cost > 0 ? ((profit / cost) * 100).toFixed(1) : "0.0"}%`;
      }
      document.getElementById("calcOutput").textContent = text;
      document.getElementById("calcExplain").textContent = explain;
    }

    const modal = document.getElementById("guideModal");
    function openGuide(id) {
      const g = GUIDES.find(x => x.id === id);
      if (!g) return;
      activeGuideTool = g.toolId;
      document.getElementById("gmMeta").textContent = `${g.cat} · ${g.date}`;
      document.getElementById("gmTitle").textContent = g.title;
      document.getElementById("gmSummary").textContent = g.summary;
      document.getElementById("gmBody").innerHTML = `<strong>Step-by-step:</strong><ol style="margin:8px 0 0;padding-left:20px;">${g.steps.map(s => `<li style="margin-bottom:6px;">${esc(s)}</li>`).join("")}</ol>`;
      document.getElementById("gmExample").textContent = g.example ? `Example: ${g.example}` : "";
      document.getElementById("gmExample").style.display = g.example ? "block" : "none";
      document.getElementById("gmCountry").textContent = `Country-aware note: ${g.country}`;
      modal.classList.add("open");
    }
    const closeGuide = () => { modal.classList.remove("open"); };

    document.getElementById("toolFilters").addEventListener("click", e => {
      const chip = e.target.closest("[data-cat]"); if (!chip) return;
      activeCat = chip.dataset.cat;
      document.querySelectorAll("#toolFilters .chip").forEach(c => c.classList.toggle("active", c === chip));
      renderTools();
    });

    document.getElementById("guideFilters").addEventListener("click", e => {
      const chip = e.target.closest("[data-gcat]"); if (!chip) return;
      activeGuideCat = chip.dataset.gcat;
      document.querySelectorAll("#guideFilters .chip").forEach(c => c.classList.toggle("active", c === chip));
      renderGuides();
    });

    document.getElementById("toolsGrid").addEventListener("click", e => {
      const fav = e.target.closest("[data-fav]");
      if (fav) {
        const id = fav.dataset.fav, favs = getFavs();
        setFavs(favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id]);
        renderTools(); return;
      }
      const open = e.target.closest("[data-open-calc]");
      if (open) {
        activeTool = open.dataset.openCalc;
        recordRecent(activeTool);
        renderCalcForm();
        document.getElementById("liveCalcPanel").scrollIntoView({ behavior:"smooth", block:"nearest" });
      }
    });

    document.getElementById("guidesGrid").addEventListener("click", e => {
      const card = e.target.closest("[data-guide]");
      if (card) openGuide(card.dataset.guide);
    });
    document.getElementById("guidesGrid").addEventListener("keydown", e => {
      const card = e.target.closest("[data-guide]");
      if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openGuide(card.dataset.guide); }
    });
    document.getElementById("gmClose").addEventListener("click", closeGuide);
    document.getElementById("gmDoneBtn").addEventListener("click", closeGuide);
    modal.addEventListener("click", e => { if (e.target === modal) closeGuide(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("open")) closeGuide(); });

    document.getElementById("gmToolBtn").addEventListener("click", () => {
      closeGuide();
      if (activeGuideTool === "invoice-gen") { window.location.href = "/invoice-studio.html"; return; }
      activeTool = activeGuideTool;
      recordRecent(activeTool);
      renderCalcForm();
      document.getElementById("liveCalcPanel").scrollIntoView({ behavior:"smooth", block:"nearest" });
    });

    document.getElementById("heroSearch").addEventListener("input", () => { renderTools(); renderGuides(); });
    document.getElementById("heroSearchBtn").addEventListener("click", () => { renderTools(); renderGuides(); document.getElementById("tools").scrollIntoView({ behavior:"smooth" }); });
    document.getElementById("globalCurrency").addEventListener("change", () => { syncPricingDisplay(); renderCalcForm(); });
    document.getElementById("calcRunBtn").addEventListener("click", runCalc);
    document.getElementById("calcResetBtn").addEventListener("click", renderCalcForm);
    document.getElementById("calcCopyBtn").addEventListener("click", async () => {
      const summary = `${document.getElementById("calcTitle").textContent}: ${document.getElementById("calcOutput").textContent}`;
      try {
        await navigator.clipboard.writeText(summary);
        document.getElementById("calcNote").textContent = "Copied summary to clipboard.";
      } catch {
        document.getElementById("calcNote").textContent = "Clipboard blocked by browser; copy the result above manually.";
      }
    });

    document.getElementById("newsletterForm").addEventListener("submit", async e => {
      e.preventDefault();
      const status = document.getElementById("nlStatus");
      const email = document.getElementById("nlEmail").value.trim();
      if (!document.getElementById("nlConsent").checked) { status.textContent = "Please tick the consent box first."; status.className = "toast err"; return; }
      const topics = [...document.querySelectorAll(".topic-checks input:checked")].map(i => i.value);
      try {
        const res = await fetch("/api/subscribe", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ email, topics, consent:true }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Subscription endpoint unavailable.");
        status.textContent = data.message || "✓ Subscribed. Check your inbox for confirmation."; status.className = "toast ok";
      } catch (err) {
        status.textContent = err.message || "Could not complete subscription right now."; status.className = "toast err";
      }
    });

    // Query params (?q= and ?calc=)
    const qp = new URLSearchParams(window.location.search);
    if (qp.get("q")) document.getElementById("heroSearch").value = qp.get("q");
    if (qp.get("calc") && CALC_FORMS[qp.get("calc")]) activeTool = qp.get("calc");

    // Shared Supabase session badge (uses /js/gbk-config.js if configured)
    const cfg = window.GBK_CONFIG || {};
    const sbUrl = String(cfg.supabaseUrl || cfg.url || "https://jpykiffkzuyvdjmdcttb.supabase.co").trim();
    const sbKey = String(cfg.supabaseAnonKey || cfg.anonKey || "").trim();
    const sb = (window.supabase?.createClient && sbKey && !sbKey.includes("PASTE_YOUR_"))
      ? window.supabase.createClient(sbUrl, sbKey)
      : null;

    function syncSessionUI(user) {
      const emailEl = document.getElementById("navUserEmail");
      const signOutBtn = document.getElementById("navSignOutBtn");
      const portalBtn = document.getElementById("portalNavBtn");
      if (user) {
        emailEl.textContent = user.email;
        emailEl.classList.remove("hidden");
        signOutBtn.classList.remove("hidden");
        portalBtn.textContent = "Open Portal";
      } else {
        emailEl.classList.add("hidden");
        signOutBtn.classList.add("hidden");
        portalBtn.textContent = "Enter Portal";
      }
    }

    if (sb) {
      sb.auth.getSession().then(({ data }) => syncSessionUI(data?.session?.user || null)).catch(() => {});
      sb.auth.onAuthStateChange((_ev, session) => syncSessionUI(session?.user || null));
      document.getElementById("navSignOutBtn").addEventListener("click", async () => {
        await sb.auth.signOut().catch(() => {});
        syncSessionUI(null);
      });
    }

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
    }

    syncPricingDisplay(); renderTools(); renderGuides(); renderCalcForm(); renderRecent();
  </script>
</body>
</html>


