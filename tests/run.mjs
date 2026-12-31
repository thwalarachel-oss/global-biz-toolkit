// node tests/run.mjs : checks payments, cancelling, sign-ups and promotion counts with pretend Paystack and Supabase.
import crypto from "crypto"; import { Readable } from "stream"; import { readFileSync, writeFileSync, mkdtempSync } from "fs"; import { tmpdir } from "os"; import { join } from "path"; import assert from "assert";
const dir = mkdtempSync(join(tmpdir(), "gbk-"));
const load = async (p) => { const f = join(dir, p.replace(/\W/g, "_") + ".mjs"); writeFileSync(f, readFileSync(new URL(`../api/${p}`, import.meta.url))); return (await import(f)).default; };
const hook = await load("paystack-webhook.js"), init = await load("paystack/initialize.js"), manage = await load("paystack/manage.js"), updates = await load("updates.js"), promo = await load("promo.js"), sign = await load("downloads/sign.js");
Object.assign(process.env, { PAYSTACK_SECRET_KEY: "sk_live_x", SUPABASE_URL: "https://db.test", SUPABASE_SERVICE_ROLE_KEY: "svc", PAYSTACK_GROWING_PRO_PLAN_CODE: "PLN_m", PAYSTACK_GROWING_PRO_ANNUAL_PLAN_CODE: "PLN_y", PAYSTACK_FREIGHT_PLAN_CODE: "PLN_f", PAYSTACK_FREIGHT_ANNUAL_PLAN_CODE: "PLN_fy" });
let ent, acc, buys, subs, promos, sent, down;
const users = [{ id: "u0", email: "first@x.co" }, { id: "u1", email: "a@x.co" }];
const reset = () => { ent = {}; acc = {}; buys = {}; subs = {}; promos = []; sent = null; down = false; }; reset();
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url), body = o.body ? JSON.parse(o.body) : null, ok = (d, s = 200) => ({ ok: s < 400, status: s, json: async () => d, text: async () => d == null ? "" : JSON.stringify(d) });
  if (u.host === "api.paystack.co") { if (u.pathname.includes("manage/link")) return ok({ data: { link: "https://paystack.com/manage/abc" } }); sent = body; return ok({ status: true, data: { authorization_url: "https://checkout.paystack.com/x", reference: "r" } }); }
  if (down) return ok({ message: "down" }, 500);
  const eq = (k) => u.searchParams.get(k)?.replace(/^eq\./, "");
  if (u.pathname === "/auth/v1/user") return o.headers.Authorization === "Bearer good" ? ok(users[1]) : ok({}, 401);
  if (u.pathname === "/auth/v1/admin/users") return ok({ users });
  if (u.pathname.startsWith("/storage/v1/object/list")) return ok([{ name: "business-financial-control-spreadsheet.zip" }]);
  if (u.pathname.startsWith("/storage/v1/object/sign")) return ok({ signedURL: "/object/sign/f?token=t" });
  if (u.pathname.endsWith("/user_entitlements")) {
    if (o.method === "POST") { for (const r of body) ent[r.user_id] = { plan: "free", ...ent[r.user_id], ...r }; return ok(null); }
    if (o.method === "PATCH") { for (const r of Object.values(ent)) if (r.subscription_code === eq("subscription_code")) Object.assign(r, body); return ok(null); }
    return ok(Object.values(ent).filter((r) => eq("user_id") ? r.user_id === eq("user_id") : r.customer_code === eq("customer_code")));
  }
  if (u.pathname.endsWith("/product_access")) {
    if (o.method === "POST") { for (const r of body) acc[r.user_id] = { ...acc[r.user_id], ...r }; return ok(null); }
    if (o.method === "PATCH") { for (const r of Object.values(acc)) if (r.subscription_code === eq("subscription_code")) Object.assign(r, body); return ok(null); }
    return ok(Object.values(acc).filter((r) => eq("user_id") ? r.user_id === eq("user_id") : r.customer_code === eq("customer_code")));
  }
  if (u.pathname.endsWith("/purchases")) { if (o.method === "POST") { for (const r of body) buys[r.paystack_reference] ??= r; return ok(null); } return ok(Object.values(buys).filter((r) => r.user_id === eq("user_id") && r.sku === eq("sku"))); }
  if (u.pathname.endsWith("/subscribers")) { for (const r of body) subs[r.email + r.topic] ??= r; return ok(null); }
  if (u.pathname.endsWith("/count_promo")) { promos.push(body); return ok(null); }
  throw new Error("Unexpected " + url);
};
const call = async (h, req) => { const r = { code: 200, setHeader() { return this; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, send(b) { this.body = b; return this; }, end() { return this; }, redirect(c, l) { this.code = c; this.to = l; return this; } }; await h(Object.assign({ method: "POST", headers: {}, query: {} }, req), r); return r; };
const event = (type, data, good = true) => { const raw = Buffer.from(JSON.stringify({ event: type, data })); const req = Readable.from([raw]); req.method = "POST"; req.headers = { "x-paystack-signature": good ? crypto.createHmac("sha512", "sk_live_x").update(raw).digest("hex") : "bad" }; const r = { status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, end() { return this; } }; return hook(req, r).then(() => r); };
const pay = (x = {}) => ({ reference: "ref1", amount: 14900, currency: "ZAR", paid_at: "2027-01-31T10:00:00Z", customer: { customer_code: "CUS_1", email: "a@x.co" }, plan: { plan_code: "PLN_m" }, metadata: { plan: "growing_pro", user_id: "u1" }, ...x });
const signed = { authorization: "Bearer good" };
let count = 0; const t = async (name, fn) => { reset(); await fn(); count++; console.log("ok  " + name); };

await t("forged message is refused", async () => { assert.equal((await event("charge.success", pay(), false)).code, 401); assert.deepEqual(ent, {}); });
await t("monthly payment switches Pro on until end February plus 2 days", async () => { await event("charge.success", pay()); assert.equal(ent.u1.plan, "growing_pro"); assert.equal(ent.u1.current_period_end.slice(0, 10), "2027-03-02"); assert.equal(buys.ref1.amount_zar, 149); });
await t("the same message twice counts once", async () => { await event("charge.success", pay()); await event("charge.success", pay()); assert.equal(Object.keys(buys).length, 1); assert.equal(ent.u1.current_period_end.slice(0, 10), "2027-03-02"); });
await t("yearly payment gives a year", async () => { await event("charge.success", pay({ amount: 149000, plan: { plan_code: "PLN_y" } })); assert.equal(ent.u1.current_period_end.slice(0, 10), "2028-02-02"); });
await t("R149 can not buy a year", async () => { await event("charge.success", pay({ plan: { plan_code: "PLN_y" } })); assert.deepEqual(ent, {}); });
await t("renewal finds the customer and extends", async () => { await event("charge.success", pay()); await event("charge.success", pay({ reference: "ref2", paid_at: "2027-02-28T10:00:00Z", metadata: "", customer: { customer_code: "CUS_1", email: "changed@x.co" } })); assert.equal(ent.u1.current_period_end.slice(0, 10), "2027-03-30"); });
await t("unknown email never goes to the first account", async () => { await event("charge.success", pay({ metadata: {}, customer: { customer_code: "CUS_9", email: "who@x.co" } })); assert.deepEqual(ent, {}); assert.deepEqual(buys, {}); });
await t("cancelling keeps the paid time", async () => { await event("subscription.create", { subscription_code: "SUB_1", plan: { plan_code: "PLN_m" }, customer: { customer_code: "CUS_1", email: "a@x.co" } }); await event("charge.success", pay()); await event("subscription.not_renew", { subscription_code: "SUB_1" }); assert.equal(ent.u1.billing_status, "cancelled"); assert.equal(ent.u1.plan, "growing_pro"); });
await t("failed payment is marked", async () => { await event("charge.success", pay()); await event("subscription.create", { subscription_code: "SUB_1", plan: { plan_code: "PLN_m" }, customer: { customer_code: "CUS_1" } }); await event("invoice.payment_failed", { subscription: { subscription_code: "SUB_1" } }); assert.equal(ent.u1.billing_status, "attention"); });
await t("shop order is saved and Pro stays", async () => { await event("charge.success", pay()); await event("charge.success", pay({ reference: "s1", amount: 52800, plan: {}, metadata: { items: ["business-in-a-box", "finance-control"], user_id: "u1" } })); assert.equal(ent.u1.plan, "growing_pro"); assert.equal(ent.u1.has_business_in_a_box, true); assert.equal(Object.keys(buys).length, 3); });
await t("underpaid shop order is refused", async () => { await event("charge.success", pay({ amount: 100, plan: {}, metadata: { items: ["business-in-a-box"], user_id: "u1" } })); assert.deepEqual(buys, {}); });
await t("database down asks Paystack to resend", async () => { down = true; assert.equal((await event("charge.success", pay())).code, 500); });

const fpay = (x = {}) => pay({ reference: "f1", amount: 29900, plan: { plan_code: "PLN_f" }, metadata: { plan: "freight_pro", user_id: "u1" }, ...x });
await t("Freight payment opens Freight only", async () => { await event("charge.success", fpay()); assert.equal(acc.u1.current_period_end.slice(0, 10), "2027-03-02"); assert.deepEqual(ent, {}); assert.equal(buys.f1.sku, "freight_monthly"); });
await t("Pro payment does not open Freight", async () => { await event("charge.success", pay()); assert.deepEqual(acc, {}); });
await t("R149 can not buy Freight", async () => { await event("charge.success", fpay({ amount: 14900 })); assert.deepEqual(acc, {}); });
await t("Freight renews from the Paystack customer", async () => { await event("charge.success", fpay()); await event("charge.success", fpay({ reference: "f2", paid_at: "2027-02-28T10:00:00Z", metadata: "", customer: { customer_code: "CUS_1", email: "new@x.co" } })); assert.equal(acc.u1.current_period_end.slice(0, 10), "2027-03-30"); });
await t("cancelling Freight leaves Pro alone", async () => { await event("charge.success", pay()); await event("charge.success", fpay()); await event("subscription.create", { subscription_code: "SUB_F", plan: { plan_code: "PLN_f" }, customer: { customer_code: "CUS_1" } }); await event("subscription.not_renew", { subscription_code: "SUB_F" }); assert.equal(acc.u1.status, "cancelled"); assert.equal(ent.u1.billing_status, "active"); });
await t("a plan we do not know opens nothing", async () => { await event("charge.success", pay({ plan: { plan_code: "PLN_other" } })); assert.deepEqual([ent, acc], [{}, {}]); });

const buy = (body, headers = signed) => call(init, { body, headers });
await t("Pro needs sign-in", async () => { assert.equal((await buy({ plan: "growing_pro", email: "a@x.co", userId: "u0" }, {})).code, 401); });
await t("Pro uses the signed-in account, not the one sent", async () => { await buy({ plan: "growing_pro", billingCycle: "annual", userId: "u0" }); assert.equal(sent.plan, "PLN_y"); assert.equal(sent.amount, 149000); assert.equal(sent.metadata.user_id, "u1"); });
await t("monthly uses the monthly plan", async () => { await buy({ plan: "growing_pro", billingCycle: "monthly" }); assert.equal(sent.plan, "PLN_m"); assert.equal(sent.amount, 14900); });
await t("Freight checkout uses the Freight plan", async () => { await buy({ plan: "freight_pro", billingCycle: "annual" }); assert.equal(sent.plan, "PLN_fy"); assert.equal(sent.amount, 299000); assert.match(sent.callback_url, /dispatch/); });
await t("no charge when a pack file is missing", async () => { assert.equal((await buy({ items: ["growth-kit"], email: "a@x.co" })).code, 409); assert.equal(sent, null); assert.equal((await buy({ items: ["finance-control"], email: "a@x.co" }, {})).code, 200); });
await t("shop stays closed without a live key", async () => { process.env.PAYSTACK_SECRET_KEY = "sk_test_x"; assert.deepEqual((await call(init, { method: "GET" })).body, { shop: false, monthly: false, annual: false, freight: false, freightAnnual: false }); assert.equal((await buy({ items: ["finance-control"] })).code, 503); process.env.PAYSTACK_SECRET_KEY = "sk_live_x"; assert.deepEqual((await call(init, { method: "GET" })).body, { shop: true, monthly: true, annual: true, freight: true, freightAnnual: true }); });
await t("manage link needs sign-in and a subscription", async () => { assert.equal((await call(manage, {})).code, 401); assert.equal((await call(manage, { headers: signed })).code, 404); ent.u1 = { user_id: "u1", subscription_code: "SUB_1" }; assert.match((await call(manage, { headers: signed })).body.url, /^https:\/\/paystack/); });
await t("only the buyer can download", async () => { const get = (h) => call(sign, { method: "GET", headers: h, query: { sku: "finance-control" } }); assert.equal((await get({})).code, 401); assert.equal((await get(signed)).code, 403); buys.x = { user_id: "u1", sku: "finance-control", status: "paid" }; const r = await get(signed); assert.ok(r.body.download_url.includes("token=t")); });
await t("sign-ups need a real email, a known list and consent", async () => { const s = (b) => call(updates, { body: b }); assert.equal((await s({ email: "x", topic: "news", consent: true })).code, 400); assert.equal((await s({ email: "a@x.co", topic: "zz", consent: true })).code, 400); assert.equal((await s({ email: "a@x.co", topic: "news" })).code, 400); assert.equal((await s({ email: "A@x.co", topic: "freight-waitlist", consent: true, answers: { role: "Dispatcher", hack: "x" } })).code, 200); assert.deepEqual(subs["a@x.cofreight-waitlist"].answers, { role: "Dispatcher" }); });
await t("promotion counts accept only known places", async () => { await call(promo, { body: { placement: "home", event: "click", email: "a@x.co" } }); await call(promo, { body: { placement: "evil", event: "click" } }); assert.deepEqual(promos, [{ p_placement: "home", p_event: "click" }]); });
console.log(`\n${count} checks passed`);
