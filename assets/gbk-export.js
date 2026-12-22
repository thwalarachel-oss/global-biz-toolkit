(function () {
  const SITE_URL = "https://global-biz-toolkit-zmn6.vercel.app/";

  function formatSummary(data) {
    const lines = [
      `GlobalBizKit — ${data.toolName || "Business Tool"}`,
      data.currency ? `Currency: ${data.currency}` : null,
      ...(data.summaryLines || []),
      `More tools: ${SITE_URL}`
    ].filter(Boolean);
    return lines.join("\n");
  }

  function showFeedback(targetId, msg) {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.textContent = msg;
    clearTimeout(el._gbkTimer);
    el._gbkTimer = setTimeout(() => {
      if (el.textContent === msg) el.textContent = "";
    }, 4000);
  }

  function hasRequiredDocFields(data) {
    if (data.type !== "document") return true;
    const req = [data.businessName, data.customerName, data.docNumber, data.issueDate];
    return req.every((v) => String(v || "").trim().length > 0) && Array.isArray(data.items) && data.items.length > 0;
  }

  function downloadCsv(data, feedbackId) {
    const rows = data.csvRows || [
      ["Tool", "Currency", "Field", "Value"],
      ...(data.summaryRows || []).map(([k, v]) => [data.toolName, data.currency || "", k, v])
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${data.slug || "globalbizkit-result"}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    showFeedback(feedbackId, "Downloaded CSV.");
  }

  function downloadExcel(data, feedbackId) {
    if (!window.XLSX) {
      showFeedback(feedbackId, "Excel library not loaded on this page.");
      return;
    }
    const rows = data.csvRows || [
      ["Tool", "Currency", "Field", "Value"],
      ...(data.summaryRows || []).map(([k, v]) => [data.toolName, data.currency || "", k, v])
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Result");
    XLSX.writeFile(wb, `${data.slug || "globalbizkit-result"}.xlsx`);
    showFeedback(feedbackId, "Downloaded Excel (.xlsx).");
  }

  function downloadPdf(data, feedbackId) {
    const jsPDFCtor = window.jspdf?.jsPDF;
    if (!jsPDFCtor) {
      showFeedback(feedbackId, "PDF library not loaded on this page.");
      return;
    }
    if (!hasRequiredDocFields(data)) {
      showFeedback(feedbackId, "Fill in business name, customer, document number, date, and at least one item before downloading PDF.");
      return;
    }

    const doc = new jsPDFCtor();
    doc.setFontSize(16);
    doc.text(`GlobalBizKit — ${data.toolName || "Summary"}`, 14, 18);
    doc.setFontSize(9.5);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 25);

    let nextY = 34;

    if (data.type === "document") {
      const metaRows = [
        ["Document #", data.docNumber],
        ["Issue Date", data.issueDate],
        ["Currency", data.currency || ""],
        ["From", [data.businessName, data.businessContact].filter(Boolean).join(" | ")],
        ["Bill / Issued To", [data.customerName, data.customerContact].filter(Boolean).join(" | ")],
        data.paymentInfo ? ["Payment Details", data.paymentInfo] : null
      ].filter(Boolean);

      if (typeof doc.autoTable === "function") {
        doc.autoTable({ startY: nextY, head: [["Field", "Details"]], body: metaRows });
        nextY = doc.lastAutoTable.finalY + 8;

        doc.autoTable({
          startY: nextY,
          head: [["Description", "Qty", "Unit Price", "Line Total"]],
          body: (data.items || []).map((it) => [it.desc, it.qty, it.price, it.total])
        });
        nextY = doc.lastAutoTable.finalY + 8;

        doc.autoTable({
          startY: nextY,
          head: [["Summary", "Amount"]],
          body: data.summaryRows || []
        });
      }
    } else if (typeof doc.autoTable === "function") {
      doc.autoTable({
        startY: nextY,
        head: [["Metric", "Value"]],
        body: data.summaryRows || []
      });
    }

    doc.save(`${data.slug || "globalbizkit-result"}.pdf`);
    showFeedback(feedbackId, "Downloaded PDF.");
  }

  function mountBar(containerId, options = {}) {
    const host = document.getElementById(containerId);
    if (!host) return;
    const feedbackId = options.feedbackId || `${containerId}-feedback`;
    const showSpreadsheets = options.showSpreadsheets !== false;
    const transferAmount = options.transferAmount;
    const transferCurrency = options.transferCurrency || "ZAR";

    host.innerHTML = `
      <div class="gbk-actions" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
        <button type="button" class="btn btn-primary btn-sm" data-act="pdf">Download PDF</button>
        ${showSpreadsheets ? '<button type="button" class="btn btn-secondary btn-sm" data-act="csv">Download CSV</button>' : ""}
        ${showSpreadsheets ? '<button type="button" class="btn btn-secondary btn-sm" data-act="xlsx">Download Excel</button>' : ""}
        <button type="button" class="btn btn-secondary btn-sm" data-act="copy">Copy Result</button>
        <button type="button" class="btn btn-secondary btn-sm" data-act="wa">WhatsApp</button>
        <button type="button" class="btn btn-secondary btn-sm" data-act="share">Share</button>
        <button type="button" class="btn btn-secondary btn-sm" data-act="email">Email</button>
        <button type="button" class="btn btn-secondary btn-sm" data-act="print">Print</button>
        ${typeof transferAmount === "function" ? '<button type="button" class="btn btn-secondary btn-sm" data-act="fx">Convert in FX</button>' : ""}
      </div>
      <div id="${feedbackId}" style="font-size:0.84rem;color:#1d4ed8;margin-top:8px;min-height:18px;"></div>
    `;

    host.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      const data = typeof options.getData === "function" ? options.getData() : {};
      const act = btn.dataset.act;
      const text = formatSummary(data);

      if (act === "pdf") return downloadPdf(data, feedbackId);
      if (act === "csv") return downloadCsv(data, feedbackId);
      if (act === "xlsx") return downloadExcel(data, feedbackId);
      if (act === "print") return window.print();
      if (act === "wa") {
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
        return;
      }
      if (act === "email") {
        window.location.href = `mailto:?subject=${encodeURIComponent(data.toolName || "GlobalBizKit Result")}&body=${encodeURIComponent(text)}`;
        return;
      }
      if (act === "copy") {
        try {
          await navigator.clipboard.writeText(text);
          showFeedback(feedbackId, "Result copied to clipboard.");
        } catch {
          showFeedback(feedbackId, "Could not access clipboard.");
        }
        return;
      }
      if (act === "share") {
        if (navigator.share) {
          try {
            await navigator.share({ title: data.toolName || "GlobalBizKit", text, url: SITE_URL });
          } catch {}
        } else {
          showFeedback(feedbackId, "Native sharing is not supported here; use WhatsApp or Copy Result.");
        }
        return;
      }
      if (act === "fx" && typeof transferAmount === "function") {
        const amt = Number(transferAmount());
        const curr = typeof transferCurrency === "function" ? transferCurrency() : transferCurrency;
        if (!Number.isFinite(amt) || amt <= 0) {
          showFeedback(feedbackId, "Enter a total greater than 0 before transferring to FX.");
          return;
        }
        try {
          localStorage.setItem("gbk_transfer_amount", String(amt));
          localStorage.setItem("gbk_transfer_currency", String(curr || "ZAR"));
        } catch {}
        window.location.href = `index.html?fx_amount=${encodeURIComponent(amt)}&fx_from=${encodeURIComponent(curr || "ZAR")}#currency-converter`;
      }
    });
  }

  window.GBKExport = { mountBar, downloadPdf, downloadCsv, downloadExcel };
})();

