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
  function money(n) { return "$" + Math.round(n).toLocaleString("en-CA"); }
  document.querySelectorAll("form.ptt-calc").forEach(function (form) {
    var out = form.querySelector(".ptt-result");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = Number(form.querySelector(".ptt-price").value.replace(/[^0-9.]/g, ""));
      if (!v || v <= 0) { out.innerHTML = "<p>Please enter a purchase price, for example 750000.</p>"; return; }
      var type = form.querySelector(".ptt-type").value;
      var tax = ptt(v);
      var ex = exemption(v, type, tax);
      var rows = "<tr><th scope=\"row\">Property transfer tax before exemption</th><td>" + money(tax) + "</td></tr>";
      if (type !== "standard") { rows += "<tr><th scope=\"row\">Exemption</th><td>&minus;" + money(ex) + "</td></tr>"; }
      rows += "<tr class=\"total\"><th scope=\"row\">Estimated PTT to pay</th><td>" + money(tax - ex) + "</td></tr>";
      out.innerHTML = "<table>" + rows + "</table>";
    });
  });
})();
