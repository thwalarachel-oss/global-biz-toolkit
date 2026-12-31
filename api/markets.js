// GET /api/markets : exchange rates (new every day) and crypto prices (every few minutes).
// If a source is down we say so. We never show made-up numbers.
const CODES = ["USD", "EUR", "GBP", "CAD", "AUD", "BWP", "NAD", "SZL", "LSL", "ZMW", "MZN", "KES", "NGN", "CNY", "INR", "AED"];

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const get = async (url) => {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`${url} ${r.status}`);
    return r.json();
  };
  const [fxRes, cryptoRes] = await Promise.allSettled([
    get("https://open.er-api.com/v6/latest/ZAR"),
    get("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=zar,usd&include_24hr_change=true")
  ]);
  const fx = fxRes.value?.result === "success" && fxRes.value.rates?.USD > 0 ? fxRes.value : null;
  const crypto = cryptoRes.value?.bitcoin ? cryptoRes.value : null;

  // Do not keep a failed answer
  res.setHeader("Cache-Control", fx ? "s-maxage=300, stale-while-revalidate=600" : "no-store");
  const seconds = Number(fx?.time_last_update_unix);
  return res.status(200).json({
    updated_at: new Date().toISOString(),
    fx: fx ? {
      source: "ExchangeRate-API",
      updated_at: seconds ? new Date(seconds * 1000).toISOString() : null,
      rates: Object.fromEntries(CODES.filter((c) => Number(fx.rates[c]) > 0).map((c) => [c, fx.rates[c]]))
    } : { source: "unavailable", rates: null },
    crypto: crypto ? { source: "CoinGecko", data: crypto } : { source: "unavailable", data: null }
  });
}
