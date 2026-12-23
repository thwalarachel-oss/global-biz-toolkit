(() => {
  const num = v => {
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  };

  function calcVat(amount, ratePercent, mode = "exclusive") {
    const a = num(amount), r = num(ratePercent);
    if (!(a >= 0) || !(r >= 0)) return { error: "Enter valid non-negative amount and tax rate." };
    const rate = r / 100;
    if (mode === "inclusive") {
      const net = a / (1 + rate);
      return { net, tax: a - net, gross: a };
    }
    const tax = a * rate;
    return { net: a, tax, gross: a + tax };
  }

  function calcLoanPayment(principal, annualRatePercent, months) {
    const p = num(principal), r = num(annualRatePercent) / 100 / 12, n = Math.floor(num(months));
    if (!(p > 0) || !(n > 0) || r < 0) return { error: "Enter positive loan amount and term." };
    if (r === 0) return { payment: p / n, totalPaid: p, totalInterest: 0 };
    const factor = Math.pow(1 + r, n);
    const payment = (p * r * factor) / (factor - 1);
    const totalPaid = payment * n;
    return { payment, totalPaid, totalInterest: totalPaid - p };
  }

  function calcDiscount(price, discountPercent) {
    const p = num(price), d = num(discountPercent);
    if (!(p >= 0) || d < 0 || d > 100) return { error: "Enter valid price and discount (0–100%)." };
    const savings = p * (d / 100);
    return { savings, finalPrice: p - savings };
  }

  function calcProjectProfitability(revenue, directCosts, hours, overheadRatePerHour = 0) {
    const rev = num(revenue), direct = num(directCosts), hrs = num(hours), oh = num(overheadRatePerHour);
    if (!(rev >= 0) || !(direct >= 0) || !(hrs >= 0) || !(oh >= 0)) {
      return { error: "Enter non-negative values for revenue, costs, hours, and overhead." };
    }
    const totalCost = direct + hrs * oh;
    const profit = rev - totalCost;
    const marginPct = rev > 0 ? (profit / rev) * 100 : 0;
    const effectiveHourly = hrs > 0 ? profit / hrs : 0;
    return { totalCost, profit, marginPct, effectiveHourly };
  }

  function calcMarketingBudget(revenueTarget, percentOfRevenue, channels = {}) {
    const target = num(revenueTarget), pct = num(percentOfRevenue);
    if (!(target >= 0) || pct < 0 || pct > 100) return { error: "Enter valid target revenue and budget %." };
    const totalBudget = target * (pct / 100);
    const weights = Object.values(channels).map(v => Math.max(0, num(v) || 0));
    const sum = weights.reduce((a, b) => a + b, 0) || 1;
    const allocation = {};
    Object.entries(channels).forEach(([k, v]) => {
      allocation[k] = totalBudget * (Math.max(0, num(v) || 0) / sum);
    });
    return { totalBudget, allocation };
  }

  window.GBKCalculators = {
    calcVat,
    calcLoanPayment,
    calcDiscount,
    calcProjectProfitability,
    calcMarketingBudget
  };
})();

