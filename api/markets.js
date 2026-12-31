// GET /api/markets : South African Reserve Bank figures, exchange rates (new every day) and crypto prices.
// If a source is down we say so. We never show made-up numbers.
const CODES = ["USD", "EUR", "GBP", "CAD", "AUD", "BWP", "NAD", "SZL", "LSL", "ZMW", "MZN", "KES", "NGN", "CNY", "INR", "AED"];

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const get = async (url) => {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`${url} ${r.status}`);
    return r.json();
  };
  const [fxRes, cryptoRes, bankRes] = await Promise.allSettled([
    get("https://open.er-api.com/v6/latest/ZAR"),
    get("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=zar,usd&include_24hr_change=true"),
    get("https://custom.resbank.co.za/SarbWebApi/WebIndicators/HomePageRates")
  ]);
  const fx = fxRes.value?.result === "success" && fxRes.value.rates?.USD > 0 ? fxRes.value : null;
  const crypto = cryptoRes.value?.bitcoin ? cryptoRes.value : null;

  // The Reserve Bank sends a list, sometimes wrapped in text
  let list = bankRes.value;
  if (typeof list === "string") { try { list = JSON.parse(list); } catch { list = null; } }
  const bank = {};
  const WANTED = { MMRD000A: "prime", MMRD002A: "repo", CPI1000F: "cpi", PPI1000F: "ppi", EXCX135D: "USD", EXCZ001D: "GBP", EXCZ002D: "EUR" };
  for (const row of Array.isArray(list) ? list : []) {
    const name = WANTED[row?.TimeseriesCode], value = Number(row?.Value);
    if (name && Number.isFinite(value)) bank[name] = { value, date: String(row.Date || "").slice(0, 10), move: Math.sign(Number(row.UpDown) || 0) };
  }
  // Official rand rates for the big three, when we have them
  const rates = fx ? Object.fromEntries(CODES.filter((c) => Number(fx.rates[c]) > 0).map((c) => [c, fx.rates[c]])) : {};
  for (const c of ["USD", "GBP", "EUR"]) if (bank[c]?.value > 0) rates[c] = 1 / bank[c].value;
  const hasRates = Object.keys(rates).length > 0;

  // Do not keep a failed answer
  res.setHeader("Cache-Control", fx && bank.prime ? "s-maxage=300, stale-while-revalidate=600" : "no-store");
  return res.status(200).json({
    updated_at: new Date().toISOString(),
    bank: bank.prime ? bank : null,
    fx: hasRates ? {
      source: fx ? "ExchangeRate-API" : "South African Reserve Bank",
      updated_at: bank.USD?.date || (Number(fx?.time_last_update_unix) ? new Date(Number(fx.time_last_update_unix) * 1000).toISOString() : null),
      rates
    } : { source: "unavailable", rates: null },
    crypto: crypto ? { source: "CoinGecko", data: crypto } : { source: "unavailable", data: null }
  });
}
