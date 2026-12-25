(() => {
  function mountAdSlots() {
    const cfg = window.GBKRevenue ? window.GBKRevenue.getConfig() : { adsenseEnabled: false, adsensePublisherId: "" };
    const slots = document.querySelectorAll("[data-gbk-ad-slot]");

    slots.forEach((slot) => {
      // Never render inside calculators, forms, invoices, or download buttons
      if (slot.closest("form, .calculator, .invoice-preview, [data-no-ads]")) {
        slot.remove();
        return;
      }

      if (!cfg.adsenseEnabled || !cfg.adsensePublisherId) {
        slot.dataset.adStatus = "inactive";
        slot.setAttribute("aria-hidden", "true");
        return;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAdSlots, { once: true });
  } else {
    mountAdSlots();
  }
})();

