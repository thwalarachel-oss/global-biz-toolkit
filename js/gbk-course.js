/* Shows a masterclass. The lessons come from the database, which gives them only to Pro members. */
(() => {
  const $ = (id) => document.getElementById(id), esc = (v) => String(v ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const course = window.GBK_COURSES.find((c) => c.id === new URLSearchParams(location.search).get("c"));
  if (!course) { $("title").textContent = "We could not find that masterclass"; return; }
  document.title = `${course.title} | GlobalBizKit`;
  $("title").textContent = course.title; $("real").textContent = course.real; $("time").textContent = `About ${course.time} in total.`;
  $("get").innerHTML = course.get.map((g) => `<li>${esc(g)}</li>`).join("");

  const cfg = window.GBK_CONFIG || {};
  const sb = window.supabase?.createClient && cfg.supabaseAnonKey ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  let user = null, lessons = [], work = {}, at = 0, timer;
  const here = `/academy/course.html?c=${course.id}`;

  function gate(note) {
    $("gate").hidden = false; $("steps").hidden = $("lesson").hidden = true;
    $("gateActs").innerHTML = `<a class="btn btn-primary" href="/pricing.html">Get all six with Pro, R149 a month</a>${user ? "" : `<a class="btn" href="/portal/?next=${encodeURIComponent(here)}">I am a member: sign in</a>`}`;
    $("gateNote").textContent = note || "Cancel at any time. You keep what you copied or printed.";
  }
  function save() { clearTimeout(timer); timer = setTimeout(async () => { const { error } = await sb.from("academy_work").upsert({ course: course.id, data: work, updated_at: new Date().toISOString() }, { onConflict: "user_id,course" }); if (error) console.error("Could not save your work", error); }, 700); }

  // ---- the small tools
  const R = (v) => (v < 0 ? "-R" : "R") + Math.abs(Math.round(v)).toLocaleString("en-US").replace(/,/g, " ");
  const TOOLS = {
    exposure: { title: "Could one customer sink you?", fields: [["sales", "Your sales in a normal month (R)", 70000], ["big", "Sales to your biggest customer (R)", 42000], ["days", "Days they take to pay", 60], ["costs", "Your costs in a month (R)", 55000], ["cash", "Money you have saved (R)", 25000]], run: (v) => {
      if (!v.sales || v.big > v.sales) return "Your biggest customer cannot be more than all your sales. Check the numbers.";
      const share = v.big / v.sales * 100, owed = v.big * v.days / 30, others = v.sales - v.big, gap = v.costs - others, last = gap > 0 ? v.cash / gap * 30 : Infinity;
      return `This customer is ${Math.round(share)}% of your sales. While you wait, they owe you about ${R(owed)}.\n` + (last === Infinity ? "Your other customers cover your costs, so you could carry on without them." : `If they stopped paying, your savings would last about ${Math.floor(last)} days. They take ${v.days} days to pay.`) + `\n${share > 50 ? "High risk: this customer controls your business." : share > 30 ? "Be careful: this is a large share for one customer." : "Healthy: no single customer is too large."}`; } },
    switch: { title: "Is the saving worth the risk?", fields: [["spend", "What you spend with them in a month (R)", 20000], ["save", "How much cheaper the new one is (%)", 12], ["day", "Profit you lose on a day without stock (R)", 1800], ["out", "Days without stock if it goes wrong", 5]], run: (v) => {
      const s = v.spend * v.save / 100, loss = v.day * v.out; if (!s) return "Add what you spend and how much cheaper it is.";
      return `You would save ${R(s)} a month. One bad switch could cost ${R(loss)}.\nIt would take ${(loss / s).toFixed(1)} months of savings to pay for it.\n${loss > s * 3 ? "Test with a small share first." : "The risk is small, but still test with one order."}`; } },
    price: { title: "What a price change does to your profit", fields: [["price", "Your price now (R)", 60], ["cost", "What it costs you (R)", 42], ["next", "New price (R)", 66], ["sold", "How many you sell in a month", 400]], run: (v) => {
      const a = v.price - v.cost, b = v.next - v.cost; if (a <= 0) return "You lose money at the price you have now. Start by checking your costs."; if (b <= 0) return "At the new price you lose money on every sale.";
      const need = a / b * v.sold; if (v.next === v.price) return "Enter a different new price.";
      return v.next > v.price ? `You keep ${R(b)} on each sale instead of ${R(a)}.\nYou can lose ${Math.floor(v.sold - need)} of your ${v.sold} sales (${Math.round((1 - a / b) * 100)}%) and still make the same money.` : `You keep ${R(b)} on each sale instead of ${R(a)}.\nYou must sell ${Math.ceil(need)} instead of ${v.sold} (${Math.round((a / b - 1) * 100)}% more) to make the same money.`; } },
    pilot: { title: "Does one sale make money?", fields: [["price", "What the customer pays (R)", 390], ["goods", "Cost of what you sell (R)", 210], ["deliver", "Delivery (R)", 35], ["other", "Packaging, card fees, data (R)", 18], ["mins", "Minutes of your time", 60], ["hour", "What your time is worth an hour (R)", 60], ["test", "What the test costs you (R)", 800]], run: (v) => {
      const left = v.price - v.goods - v.deliver - v.other - v.mins / 60 * v.hour;
      return left <= 0 ? `You lose ${R(-left)} on each sale. Selling more makes it worse.\nRaise the price or lower a cost before you test.` : `You keep ${R(left)} on each sale, after paying yourself.\nYou need ${Math.ceil(v.test / left)} sales to earn back the cost of the test.`; } }
  };

  // ---- drawing a lesson
  const table = (h, rows) => `<div class="tbl"><table><thead><tr>${h.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  function block(b, i) {
    const [k, x, y, z, w] = b;
    if (k === "p") return `<p>${esc(x)}</p>`; if (k === "h") return `<h3>${esc(x)}</h3>`; if (k === "tip") return `<p class="tip">${esc(x)}</p>`;
    if (k === "list" || k === "steps") { const t = k === "list" ? "ul" : "ol"; return `<${t}>${x.map((l) => `<li>${esc(l)}</li>`).join("")}</${t}>`; }
    if (k === "table") return table(x, y);
    if (k === "example") return `<div class="ex"><strong>${esc(x)}</strong>${y.map(block).join("")}</div>`;
    if (k === "copy") return `<div class="copy"><div><span>${esc(x)}</span><button class="btn" data-copy>Copy</button></div><pre>${esc(y)}</pre></div>`;
    if (k === "check") return `<div class="checks">${y.map((l, n) => `<label><input type="checkbox" data-check="${esc(x)}:${n}" ${work[`${x}:${n}`] ? "checked" : ""} /><span>${esc(l)}</span></label>`).join("")}</div>`;
    if (k === "build") return `<div class="tool" data-build="${i}"><h3>${esc(y)}</h3><div class="fields">${z.map(([n, l, eg]) => `<label>${esc(l)}<input data-field="${esc(n)}" maxlength="200" placeholder="${esc(eg)}" value="${esc(work[`${x}.${n}`] || "")}" /></label>`).join("")}</div><div class="copy"><div><span>Your copy</span><button class="btn" data-copy>Copy</button></div><pre data-out></pre></div><p class="muted">Until you fill in a box, it shows an example.</p></div>`;
    if (k === "calc") { const t = TOOLS[x]; return t ? `<div class="tool" data-calc="${x}"><h3>${esc(t.title)}</h3><div class="fields">${t.fields.map(([n, l, eg]) => `<label>${esc(l)}<input data-num="${n}" type="number" inputmode="decimal" min="0" step="any" value="${esc(work[`${x}.${n}`] ?? eg)}" /></label>`).join("")}</div><p class="out" data-out role="status" style="white-space:pre-line"></p><p class="muted">The first numbers are an example. Put in your own.</p></div>` : ""; }
    if (k === "quiz") return `<fieldset class="quiz" data-quiz="${i}"><legend>${esc(x)}</legend>${y.map((o, n) => `<label><input type="radio" name="q${i}" value="${n}" /><span>${esc(o)}</span></label>`).join("")}<p class="ans" role="status"></p></fieldset>`;
    if (k === "sources") return `<div class="src"><h3>Read the sources</h3><ul>${x.map(([t, u]) => `<li><a href="${esc(/^https:/.test(u) ? u : "#")}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></div>`;
    return "";
  }
  function build(el) { const b = lessons[at].body[el.dataset.build], v = {}; el.querySelectorAll("[data-field]").forEach((f, n) => { v[f.dataset.field] = f.value.trim() || b[3][n][2]; }); el.querySelector("[data-out]").textContent = b[4].replace(/\{(\w+)\}/g, (_, n) => v[n] ?? ""); }
  function calc(el) { const v = {}; el.querySelectorAll("[data-num]").forEach((f) => { v[f.dataset.num] = Math.max(0, parseFloat(f.value) || 0); }); el.querySelector("[data-out]").textContent = TOOLS[el.dataset.calc].run(v); }
  function draw(scroll) {
    const l = lessons[at];
    $("steps").innerHTML = lessons.map((x, i) => `<li><button data-go="${i}" aria-current="${i === at}">${work.done?.includes(i) ? "✓ " : ""}Lesson ${i + 1}</button></li>`).join("");
    $("lesson").innerHTML = `<h2>${esc(l.title)}</h2>${l.body.map(block).join("")}<div class="nextrow">${at ? `<button class="btn" data-go="${at - 1}">Back</button>` : "<span></span>"}<button class="btn btn-primary" data-next>${at < lessons.length - 1 ? "Done, next lesson" : "Finish masterclass"}</button></div>`;
    document.querySelectorAll("[data-build]").forEach(build); document.querySelectorAll("[data-calc]").forEach(calc);
    const now = $("steps").querySelector("[aria-current=true]"); $("steps").scrollLeft = now.offsetLeft - $("steps").offsetLeft - 20;
    if (scroll) $("steps").scrollIntoView({ block: "start" });
  }
  document.addEventListener("input", (e) => {
    const t = e.target, b = t.closest("[data-build]"), c = t.closest("[data-calc]");
    if (t.dataset.check) { work[t.dataset.check] = t.checked; save(); }
    if (b) { work[`${lessons[at].body[b.dataset.build][1]}.${t.dataset.field}`] = t.value; build(b); save(); }
    if (c) { work[`${c.dataset.calc}.${t.dataset.num}`] = t.value; calc(c); save(); }
    const q = t.closest("[data-quiz]"); if (q) { const [, , , right, why] = lessons[at].body[q.dataset.quiz], ok = +t.value === right, a = q.querySelector(".ans"); a.textContent = `${ok ? "That's right." : "Not quite."} ${why}`; a.className = `ans ${ok ? "good" : "bad"}`; }
  });
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if ("copy" in b.dataset) { try { await navigator.clipboard.writeText(b.closest(".copy").querySelector("pre").textContent); b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy"; }, 2000); } catch { b.textContent = "Press and hold to copy"; } }
    if (b.dataset.go) { at = +b.dataset.go; draw(true); }
    if ("next" in b.dataset) { work.done = [...new Set([...(work.done || []), at])]; save(); if (at < lessons.length - 1) { at++; draw(true); } else { $("lesson").innerHTML = '<div class="panel"><h2>Masterclass finished</h2><p>Your answers and plan are saved. Come back to change them at any time.</p><div class="acts"><a class="btn btn-primary" href="/academy/index.html">Choose the next one</a><button class="btn" data-go="3">Look at my plan again</button></div></div>'; $("steps").scrollIntoView({ block: "start" }); } }
  });
  async function open(u) {
    user = u; if (!u) return gate();
    const [a, b] = await Promise.all([sb.from("academy_lessons").select("*").eq("course", course.id).order("position"), sb.from("academy_work").select("*").eq("course", course.id).maybeSingle()]);
    if (a.error) return gate("We could not open the lessons right now. Please try again later.");
    if (!a.data?.length) return gate("This masterclass is for Pro members. Just paid? Wait a minute, then open this page again.");
    lessons = a.data; work = b.data?.data || {}; at = Math.max(0, lessons.findIndex((_, i) => !work.done?.includes(i)));
    $("gate").hidden = true; $("steps").hidden = $("lesson").hidden = false; draw();
  }
  if (!sb) gate("Sign-in is not available right now. Please try again later."); else sb.auth.getSession().then(({ data }) => open(data?.session?.user || null)).catch(() => open(null));
})();
