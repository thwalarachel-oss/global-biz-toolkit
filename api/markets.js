export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");

  try {
    const [fxRes, cryptoRes] = await Promise.allSettled([
      fetch("https://open.er-api.com/v6/latest/ZAR"),
      fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=zar,usd&include_24hr_change=true")
    ]);

    const fxData = fxRes.status === "fulfilled" && fxRes.value.ok
      ? await fxRes.value.json().catch(() => null)
      : null;

    const cryptoData = cryptoRes.status === "fulfilled" && cryptoRes.value.ok
      ? await cryptoRes.value.json().catch(() => null)
      : null;

    return res.status(200).json({
      updated_at: new Date().toISOString(),
      fx: fxData?.rates ? {
        source: "open.er-api.com (ZAR base)",
        rates: {
          USD: fxData.rates.USD,
          EUR: fxData.rates.EUR,
          GBP: fxData.rates.GBP,
          CAD: fxData.rates.CAD,
          AUD: fxData.rates.AUD
        }
      } : { source: "unavailable", rates: null },
      crypto: cryptoData ? {
        source: "CoinGecko",
        data: cryptoData
      } : { source: "unavailable", data: null }
    });
  } catch {
    return res.status(502).json({ error: "Market feeds temporarily unavailable." });
  }
}

