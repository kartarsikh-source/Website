/* Affordability calculator, used by affordability-calculator.html.
   Rules checked on cmhc-schl.gc.ca, osfi-bsif.gc.ca and canada.ca on 2026-12-05:
   - Qualifying rate (stress test): the greater of the contract rate plus 2% or 5.25% (the floor is an input).
   - CMHC limits: GDS 39%, TDS 44%. GDS = principal + interest + property tax + heat (+ 50% of strata fees).
   - Minimum down payment: 5% of the first $500,000, 10% of the rest; 20% at $1.5 million or more.
   - CMHC premiums: 80.01-85% LTV 2.80%, 85.01-90% 3.10%, 90.01-95% 4.00%; plus 0.20% for 30 years.
   If any of these change, update the numbers here only. */
(function () {
  var CHECKED = "December 5, 2026";
  var DISCLAIMER = "Rules checked on cmhc-schl.gc.ca, osfi-bsif.gc.ca and canada.ca on " + CHECKED + ". This calculator gives a rough estimate only. It is general information, not financial or mortgage advice, and it is not a pre-approval. Lenders look at your credit, income history and other details, and rules can change. Talk to a lender or mortgage broker before making any decision.";
  var GDS = 0.39, TDS = 0.44;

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
  function factor(annualRate, years) {
    var i = Math.pow(1 + annualRate / 2, 2 / 12) - 1;
    return (1 - Math.pow(1 + i, -years * 12)) / i;
  }
  function loanFor(p, down, years) {
    var base = p - down;
    var ltv = Math.round(base / p * 1e6) / 1e6;
    return base * (1 + premiumRate(ltv, years));
  }
  function calc(o) {
    var r = {};
    r.qrate = Math.max(o.rate + 2, o.floor);
    var g = o.income / 12;
    var housing = o.tax / 12 + o.heat + 0.5 * o.strata;
    var piG = GDS * g - housing;
    var piT = TDS * g - housing - o.debts;
    r.limit = piT < piG ? "TDS" : "GDS";
    var pi = Math.min(piG, piT);
    if (pi <= 0 || o.down <= 0) { r.none = true; return r; }
    r.maxLoan = pi * factor(r.qrate / 100, o.years);
    var ok = function (p) { return o.down >= minDown(p) - 0.5 && loanFor(p, o.down, o.years) <= r.maxLoan; };
    var lo = o.down, hi = o.down + r.maxLoan + 1;
    if (!ok(lo + 1)) { r.none = true; return r; }
    for (var k = 0; k < 60; k++) { var mid = (lo + hi) / 2; if (ok(mid)) { lo = mid; } else { hi = mid; } }
    r.price = Math.floor(lo / 1000) * 1000;
    r.loan = loanFor(r.price, o.down, o.years);
    r.premium = r.loan - (r.price - o.down);
    if (loanFor(r.price + 1000, o.down, o.years) <= r.maxLoan) { r.limit = "down"; }
    r.payment = r.loan / factor(o.rate / 100, o.years);
    return r;
  }
  if (typeof module !== "undefined") { module.exports = { calc: calc }; return; }

  function num(el) { return el ? Number(String(el.value).replace(/[^0-9.]/g, "")) || 0 : 0; }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-CA"); }
  var limitText = {
    GDS: "Your housing costs (GDS, 39% of income) set the limit.",
    TDS: "Your housing costs plus other debts (TDS, 44% of income) set the limit.",
    down: "Your down payment sets the limit: a higher price would need a bigger minimum down payment."
  };

  document.querySelectorAll("form.afford-calc").forEach(function (form) {
    var out = form.querySelector(".ac-result");
    var f = function (n) { return form.querySelector("[name=" + n + "]"); };
    var note = document.createElement("p");
    note.className = "calc-note";
    note.textContent = DISCLAIMER;
    out.insertAdjacentElement("afterend", note);
    function render() {
      var o = { income: num(f("income")), debts: num(f("debts")), down: num(f("down")), rate: num(f("rate")),
        years: Number(f("years").value), tax: num(f("tax")), heat: num(f("heat")), strata: num(f("strata")), floor: num(f("floor")) };
      var html;
      if (!(o.income > 0) || !(o.down > 0) || !(o.rate > 0)) {
        html = "<span class=\"ptt-total-label\">Estimated maximum price</span><span class=\"ptt-total-amount\">$0</span><span class=\"ptt-detail\">Enter your income, down payment and rate to see your estimate.</span>";
      } else {
        var r = calc(o);
        if (r.none) {
          html = "<span class=\"ptt-total-label\">Estimated maximum price</span><span class=\"ptt-total-amount\">$0</span><span class=\"ptt-detail\">With these numbers the debt limits leave no room for a mortgage. Try lower debts or a larger down payment, and talk to a lender.</span>";
        } else {
          var lines = [];
          lines.push("Mortgage about " + money(r.loan) + (r.premium > 0 ? " (includes CMHC premium " + money(r.premium) + ")" : ""));
          lines.push("Down payment " + money(o.down) + " (" + (o.down / r.price * 100).toFixed(1) + "%)");
          lines.push("Qualifying (stress test) rate " + r.qrate.toFixed(2) + "%");
          lines.push("Monthly payment at your " + o.rate.toFixed(2) + "% rate about " + money(r.payment));
          lines.push(limitText[r.limit]);
          if (r.premium > 0 && o.years > 25) {
            lines.push("Note: 30 years on an insured mortgage is only for first-time buyers or buyers of a newly built home.");
          }
          html = "<span class=\"ptt-total-label\">Estimated maximum price</span>" +
            "<span class=\"ptt-total-amount\">" + money(r.price) + "</span>" +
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
