(function () {
  "use strict";
  document.querySelectorAll(".calc-tabs").forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll("button[aria-controls]"));
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (o) {
          var on = o === t;
          o.setAttribute("aria-pressed", on ? "true" : "false");
          document.getElementById(o.getAttribute("aria-controls")).hidden = !on;
        });
      });
    });
  });
})();
