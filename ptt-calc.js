/* BC property transfer tax calculator, shared by ptt-calculator.html and buy.html.
   Rates and thresholds checked on gov.bc.ca on 2026-12-04 (thresholds in effect since 2024-04-01).
   If the government changes them, update the numbers here only. */
(function () {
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
  var CHECKED = "December 4, 2026";
  var DISCLAIMER = "Rates checked on gov.bc.ca on " + CHECKED + ". This calculator gives an estimate only, based on the rates published by the Province of BC on the date shown. It is general information, not legal, tax or financial advice, and it is not a final or guaranteed amount. Rates, thresholds and exemptions can change and depend on your situation. Do not rely on this result. Confirm your actual property transfer tax with your lawyer or notary and the BC government before making any decision.";
  function money(n) { return "$" + Math.round(n).toLocaleString("en-CA"); }
  document.querySelectorAll("form.ptt-calc").forEach(function (form) {
    var out = form.querySelector(".ptt-result");
    var price = form.querySelector(".ptt-price");
    var type = form.querySelector(".ptt-type");
    var note = document.createElement("p");
    note.className = "calc-note";
    note.textContent = DISCLAIMER;
    out.insertAdjacentElement("afterend", note);
    var names = { fthb: "first-time buyer exemption", "new": "newly built home exemption" };
    function render() {
      var v = Number(price.value.replace(/[^0-9.]/g, ""));
      var amount = "$0";
      var detail = "Enter a price to see your estimate.";
      if (v > 0) {
        var t = type.value;
        var tax = ptt(v);
        var ex = exemption(v, t, tax);
        amount = money(tax - ex);
        detail = "Tax " + money(tax);
        if (t !== "standard") { detail += " minus " + names[t] + " " + money(ex); }
      }
      out.innerHTML = "<span class=\"ptt-total-label\">Estimated PTT to pay</span>" +
        "<span class=\"ptt-total-amount\">" + amount + "</span>" +
        "<span class=\"ptt-detail\">" + detail + "</span>";
    }
    price.addEventListener("input", render);
    price.addEventListener("blur", function () {
      var v = Number(price.value.replace(/[^0-9.]/g, ""));
      if (v > 0) { price.value = Math.round(v).toLocaleString("en-CA"); }
    });
    type.addEventListener("change", render);
    form.addEventListener("submit", function (ev) { ev.preventDefault(); render(); });
    render();
  });
})();
