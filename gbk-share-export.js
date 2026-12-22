(function () {
  const DEFAULT_SITE_URL = "https://global-biz-toolkit-zmn6.vercel.app/";

  function ensureStyles() {
    if (document.getElementById("gbkShareExportStyles")) return;
    const style = document.createElement("style");
    style.id = "gbkShareExportStyles";
    style.textContent = `
      .gbk-share-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;
        padding-top: 14px;
        border-top: 1px solid #e2e8f0;
      }
      .gbk-share-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 38px;
        padding: 7px 12px;
        border-radius: 8px;
        font-size: 0.84rem;
        font-weight: 600;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        color: #0f172a;
        cursor: pointer;
        text-decoration: none;
        font-family: inherit;
      }
      .gbk-share-btn.primary {
        background: #2563eb;
        color: #ffffff;
        border-color: #2563eb;
      }
      .gbk-share-status {
        margin-top: 8px;
        min-height: 20px;
        font-size: 0.84rem;
        color: #1d4ed8;
      }
      @media print {
        .gbk-share-bar, .gbk-share-status { display: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  function downloadCsv(filename, rows) {
    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function downloadXlsx(filename, sheetName, rows) {
    if (!window.XLSX) return false;
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName || "Summary");
    XLSX.writeFile(wb, filename);
    return true;
  }

  function downloadPdf(filename, title, rows) {
    const Ctor = window.jspdf?.jsPDF;
    if (!Ctor) return false;
    const doc = new Ctor();
    doc.setFontSize(15);
    doc.text(title || "GlobalBizKit Summary", 14, 20);
    doc.setFontSize(9.5);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 27);
    if (typeof doc.autoTable === "function" && Array.isArray(rows) && rows.length) {
      doc.autoTable({
        startY: 34,
        head: [rows[0]],
        body: rows.slice(1)
      });
    }
    doc.save(filename);
    return true;
  }

  window.GBKShareExport = {
    mount(target, config) {
      const container = typeof target === "string" ? document.querySelector(target) : target;
      if (!container) return;
      ensureStyles();

      const cfg = config || {};
      const slug = cfg.slug || "globalbizkit-summary";
      const pageUrl = cfg.url || window.location.href || DEFAULT_SITE_URL;

      const bar = document.createElement("div");
      bar.className = "gbk-share-bar";
      bar.setAttribute("role", "group");
      bar.setAttribute("aria-label", "Share and export results");

      const status = document.createElement("div");
      status.className = "gbk-share-status";
      status.setAttribute("aria-live", "polite");

      const say = (msg) => {
        status.textContent = msg;
        clearTimeout(say._t);
        say._t = setTimeout(() => {
          if (status.textContent === msg) status.textContent = "";
        }, 3500);
      };

      const addBtn = (label, primary, onClick) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = primary ? "gbk-share-btn primary" : "gbk-share-btn";
        btn.textContent = label;
        btn.addEventListener("click", onClick);
        bar.appendChild(btn);
      };

      const getSummary = () => (typeof cfg.getSummary === "function" ? cfg.getSummary() : document.title);
      const getRows = () => (typeof cfg.getRows === "function" ? cfg.getRows() : [["Item", "Value"], ["Page", document.title]]);

      addBtn("Copy Summary", true, async () => {
        try {
          await navigator.clipboard.writeText(`${getSummary()} • ${pageUrl}`);
          say("Summary copied to clipboard.");
        } catch {
          say("Clipboard blocked in this browser.");
        }
      });

      addBtn("WhatsApp", false, () => {
        const text = `${getSummary()} • ${pageUrl}`;
        window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
      });

      addBtn("Email", false, () => {
        const subject = cfg.title || document.title;
        const body = `${getSummary()}\n\n${pageUrl}`;
        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      });

      addBtn("PDF", false, () => {
        const ok = downloadPdf(`${slug}.pdf`, cfg.title || document.title, getRows());
        say(ok ? "Downloaded PDF." : "PDF library not loaded on this page.");
      });

      addBtn("CSV", false, () => {
        downloadCsv(`${slug}.csv`, getRows());
        say("Downloaded CSV.");
      });

      addBtn("Excel", false, () => {
        const ok = downloadXlsx(`${slug}.xlsx`, cfg.sheetName || "Summary", getRows());
        say(ok ? "Downloaded Excel (.xlsx)." : "Excel library not loaded on this page.");
      });

      addBtn("Print", false, () => window.print());

      container.appendChild(bar);
      container.appendChild(status);
    }
  };
})();

