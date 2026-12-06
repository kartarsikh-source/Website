/* Closing cost estimator, used by closing-costs-surrey.html.
   PTT rules checked on gov.bc.ca on 2026-12-06 (thresholds in effect since 2024-04-01, same as ptt-calc.js).
   GST: 5% on newly built homes; First-Time Home Buyers' GST rebate checked on canada.ca 2026-12-06
   (full rebate up to $1M, phased out to $1.5M). Other costs are rough Surrey-area ranges, not quotes.
   If any of these change, update the numbers here only. */
(function () {
  var CHECKED = "December 6, 2026";
  var DISCLAIMER = "Rates checked on " + CHECKED + ". These are rough ranges for general information only, not quotes, and not legal, tax or financial advice. Actual costs depend on the home, your lawyer or notary, your lender and the strata. Ask your lawyer or notary for a written estimate before you make an offer, and contact me with questions.";
  var RANGES = {
    legal: [1200, 2200],
    title: [250, 500],
    inspection: [450, 800],
    appraisal: [0, 600],
    strata: [0, 500]
  };
  function ptt(v) {
    var t = 0.01 * Math.min(v, 200000);
    if (v > 200000) { t += 0.02 * (Math.min(v, 2000000) - 200000); }
    if (v > 2000000) { t += 0.03 * (v - 2000000); }
    if (v > 3000000) { t += 0.02 * (v - 3000000); }
    return t;
  }
  function exemption(v, type, tax) {
    if (type === "fthb") {
      if (v <= 500000) { return tax; }
      if (v <= 835000) { return 8000; }
      if (v < 860000) { return 8000 * (860000 - v) / 25000; }
      return 0;
    }
    if (type === "new") {
      if (v <= 1100000) { return tax; }
      if (v < 1150000) { return tax * (1150000 - v) / 50000; }
      return 0;
    }
    return 0;
  }
  function calc(o) {
    var tax = ptt(o.price);
    var pttDue = tax - exemption(o.price, o.type, tax);
    var rows = [["BC property transfer tax", pttDue, pttDue]];
    rows.push(["Legal or notary fees", RANGES.legal[0], RANGES.legal[1]]);
    rows.push(["Title insurance", RANGES.title[0], RANGES.title[1]]);
    rows.push(["Home inspection", RANGES.inspection[0], RANGES.inspection[1]]);
    rows.push(["Appraisal (often paid by the lender)", RANGES.appraisal[0], RANGES.appraisal[1]]);
    if (o.strata) { rows.push(["Strata move-in fee (only some buildings)", RANGES.strata[0], RANGES.strata[1]]); }
    if (o.isNew) { rows.push(["GST on a new home (5%, before any rebate)", 0, 0.05 * o.price]); }
    var lo = 0, hi = 0;
    rows.forEach(function (r) { lo += r[1]; hi += r[2]; });
    return { rows: rows, lo: lo, hi: hi, pttDue: pttDue };
  }
  if (typeof module !== "undefined") { module.exports = { calc: calc }; return; }

  function num(el) { return el ? Number(String(el.value).replace(/[^0-9.]/g, "")) || 0 : 0; }
  function money(n) { return "$" + (Math.round(n / 10) * 10).toLocaleString("en-CA"); }
  function range(a, b) { return a === b ? money(a) : money(a) + " to " + money(b); }

  document.querySelectorAll("form.closing-calc").forEach(function (form) {
    var out = form.querySelector(".cc-result");
    var f = function (n) { return form.querySelector("[name=" + n + "]"); };
    var note = document.createElement("p");
    note.className = "calc-note";
    note.textContent = DISCLAIMER;
    out.insertAdjacentElement("afterend", note);
    function render() {
      var price = num(f("price"));
      var html;
      if (!(price > 0)) {
        html = "<span class=\"ptt-total-label\">Estimated closing costs</span><span class=\"ptt-total-amount\">$0</span><span class=\"ptt-detail\">Enter a purchase price to see your estimate.</span>";
      } else {
        var r = calc({ price: price, type: f("type").value, strata: f("strata").checked, isNew: f("isnew").checked });
        var lines = r.rows.map(function (x) { return x[0] + ": " + range(x[1], x[2]); });
        lines.push("Not included: the down payment, adjustments for prepaid property tax and strata fees, mortgage fees, moving costs and home insurance.");
        html = "<span class=\"ptt-total-label\">Estimated closing costs</span>" +
          "<span class=\"ptt-total-amount\">" + range(r.lo, r.hi) + "</span>" +
          "<span class=\"ptt-detail\">" + lines.join("<br>") + "</span>";
      }
      out.innerHTML = html;
    }
    form.querySelectorAll("input, select").forEach(function (el) {
      el.addEventListener("input", render);
      el.addEventListener("change", render);
    });
    form.querySelectorAll(".money-input input").forEach(function (el) {
      el.addEventListener("blur", function () {
        var v = num(el);
        if (v > 0) { el.value = Math.round(v).toLocaleString("en-CA"); }
      });
    });
    form.addEventListener("submit", function (ev) { ev.preventDefault(); render(); });
    render();
  });
})();
