function searchPages(list, query) {
    var words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) { return []; }
    return list.filter(function (p) {
      var text = (p.title + " " + p.description).toLowerCase();
      return words.every(function (w) { return text.indexOf(w) !== -1; });
    });
}
if (typeof module !== "undefined") { module.exports = { search: searchPages }; }

(function () {
  if (typeof document === "undefined") { return; }
  var input = document.getElementById("q");
  var box = document.getElementById("results");
  var count = document.getElementById("count");
  if (!input || !box) { return; }
  var pages = [];
  input.value = new URLSearchParams(window.location.search).get("q") || "";

  function show() {
    var q = input.value.trim();
    box.textContent = "";
    if (!q) { count.textContent = ""; return; }
    var found = searchPages(pages, q);
    if (!found.length) { count.textContent = "No pages found"; return; }
    count.textContent = found.length + (found.length === 1 ? " page found" : " pages found");
    found.forEach(function (p) {
      var card = document.createElement("div");
      card.className = "card";
      var h = document.createElement("h3");
      var a = document.createElement("a");
      a.href = p.url;
      a.textContent = p.title;
      h.appendChild(a);
      var d = document.createElement("p");
      d.textContent = p.description;
      card.appendChild(h);
      card.appendChild(d);
      box.appendChild(card);
    });
  }

  fetch("search-index.json").then(function (r) { return r.json(); }).then(function (data) {
    pages = data;
    show();
  }).catch(function () { count.textContent = "Search is not available right now."; });
  input.addEventListener("input", show);
})();
