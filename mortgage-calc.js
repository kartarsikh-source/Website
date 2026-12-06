/* Mortgage payment + CMHC insurance calculator, used by mortgage-calculator.html.
   Rules checked on cmhc-schl.gc.ca and canada.ca on 2026-12-05:
   - Minimum down payment: 5% of the first $500,000, 10% of the rest; 20% at $1.5 million or more.
   - CMHC premiums (share of the loan): up to 65% LTV 0.60%, 65.01-75% 1.70%, 75.01-80% 2.40%,
     80.01-85% 2.80%, 85.01-90% 3.10%, 90.01-95% 4.00%. Plus 0.20% for a 30-year amortization.
   - Canadian fixed-rate mortgages compound semi-annually.
   If any of these change, update the numbers here only. */
(function () {
  var CHECKED = "December 5, 2026";
  var DISCLAIMER = "Rules checked on cmhc-schl.gc.ca and canada.ca on " + CHECKED + ". This calculator gives an estimate only. It is general information, not financial or mortgage advice, and it is not a rate quote or a loan approval. Lenders, insurers and rules can change, and your own numbers depend on your situation. Confirm your actual payment and insurance premium with your lender or mortgage broker before making any decision.";

  function minDown(p) {
    if (p >= 1500000) { return 0.2 * p; }
    if (p <= 500000) { return 0.05 * p; }
    return 25000 + 0.1 * (p - 500000);
  }
  function premiumRate(ltv, years) {
    var r;
    if (ltv <= 0.80) { return 0; }
    if (ltv <= 0.85) { r = 0.028; } else if (ltv <= 0.90) { r = 0.031; } else { r = 0.04; }
    if (years > 25) { r += 0.002; }
    return r;
  }
  function payment(loan, annualRate, years, perYear) {
    var i = Math.pow(1 + annualRate / 2, 2 / perYear) - 1;
    var n = years * perYear;
    if (i === 0) { return loan / n; }
    return loan * i / (1 - Math.pow(1 + i, -n));
  }
  function calc(o) {
    var r = { min: minDown(o.price) };
    if (o.down < r.min - 0.5) { r.short = true; return r; }
    var base = o.price - o.down;
    r.ltv = Math.round(base / o.price * 1e6) / 1e6;
    r.rate = premiumRate(r.ltv, o.years);
    r.premium = Math.round(base * r.rate * 100) / 100;
    r.loan = base + r.premium;
    var monthly = payment(r.loan, o.rate / 100, o.years, 12);
    if (o.freq === "monthly") { r.per = monthly; r.perYear = 12; }
    else if (o.freq === "biweekly") { r.per = payment(r.loan, o.rate / 100, o.years, 26); r.perYear = 26; }
    else if (o.freq === "accbiweekly") { r.per = monthly / 2; r.perYear = 26; }
    else { r.per = payment(r.loan, o.rate / 100, o.years, 52); r.perYear = 52; }
    r.monthlyEq = r.per * r.perYear / 12;
    r.total = r.monthlyEq + o.tax / 12 + o.strata + o.heat;
    return r;
  }
  if (typeof module !== "undefined") { module.exports = { calc: calc, minDown: minDown, payment: payment }; return; }

  function num(el) { return el ? Number(String(el.value).replace(/[^0-9.]/g, "")) || 0 : 0; }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-CA"); }
  var freqName = { monthly: "monthly", biweekly: "bi-weekly", accbiweekly: "accelerated bi-weekly", weekly: "weekly" };

  document.querySelectorAll("form.mortgage-calc").forEach(function (form) {
    var out = form.querySelector(".mc-result");
    var f = function (n) { return form.querySelector("[name=" + n + "]"); };
    var note = document.createElement("p");
    note.className = "calc-note";
    note.textContent = DISCLAIMER;
    out.insertAdjacentElement("afterend", note);
    function render() {
      var price = num(f("price"));
      var downVal = num(f("down"));
      var down = f("downunit").value === "pct" ? price * downVal / 100 : downVal;
      var o = { price: price, down: down, rate: num(f("rate")), years: Number(f("years").value), freq: f("freq").value,
        tax: num(f("tax")), strata: num(f("strata")), heat: num(f("heat")) };
      var html;
      if (!(price > 0) || !(o.rate > 0)) {
        html = "<span class=\"ptt-total-label\">Estimated payment</span><span class=\"ptt-total-amount\">$0</span><span class=\"ptt-detail\">Enter a price, down payment and rate to see your estimate.</span>";
      } else {
        var r = calc(o);
        if (r.short) {
          html = "<span class=\"ptt-total-label\">Down payment too low</span><span class=\"ptt-total-amount\">" + money(r.min) + "</span><span class=\"ptt-detail\">is the minimum down payment on a " + money(price) + " home.</span>";
        } else {
          var lines = [];
          lines.push("Down payment " + money(down) + " (" + (down / price * 100).toFixed(1) + "%)");
          if (r.premium > 0) {
            lines.push("CMHC premium " + money(r.premium) + " (" + (r.rate * 100).toFixed(2) + "%), added to the mortgage");
          } else {
            lines.push("No CMHC insurance needed (20% or more down)");
          }
          lines.push("Total mortgage " + money(r.loan));
          lines.push("Mortgage payment about " + money(r.monthlyEq) + " a month");
          if (o.tax || o.strata || o.heat) {
            lines.push("Plus property tax " + money(o.tax / 12) + ", strata " + money(o.strata) + ", heat " + money(o.heat) + " a month");
            lines.push("<strong>Total monthly cost about " + money(r.total) + "</strong>");
          }
          if (r.premium > 0 && o.years > 25) {
            lines.push("Note: a 30-year amortization on an insured mortgage is only for first-time buyers or buyers of a newly built home, and adds 0.20% to the premium.");
          }
          html = "<span class=\"ptt-total-label\">Estimated " + freqName[o.freq] + " payment</span>" +
            "<span class=\"ptt-total-amount\">" + money(r.per) + "</span>" +
            "<span class=\"ptt-detail\">" + lines.join("<br>") + "</span>";
        }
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
