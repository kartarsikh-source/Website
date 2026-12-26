/* ===== EDIT THESE SETTINGS ===== */
var SETTINGS = {
  // Paste your Google Apps Script web app URL here (ends in /exec)
  FORM_URL: "https://script.google.com/macros/s/AKfycbwkJ4iXdZAh201dGB3kZZLOjxAVwOItDtYLNxF2hrKJwFabV_BWhnCeiFpnPFzLkucB/exec",
  // Paste your Facebook and Instagram page links between the quotes
  FACEBOOK_URL: "https://www.facebook.com/profile.php?id=100085641036532",
  INSTAGRAM_URL: "https://www.instagram.com/kartardhaulprec/",
  // Google Analytics measurement ID
  GA_ID: "G-VQLXD7HY0M"
};
/* ===== END SETTINGS ===== */

(function () {
  // Mobile menu
  var btn = document.getElementById("menu-btn");
  var nav = document.getElementById("main-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // YouTube videos: load the player only when tapped
  document.querySelectorAll("a.yt-lite").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + a.getAttribute("data-id") + "?autoplay=1";
      f.title = a.getAttribute("data-title");
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      a.replaceWith(f);
    });
  });

  // Visible breadcrumbs: built from the page's own BreadcrumbList data when it has one
  (function () {
    var main = document.getElementById("main");
    var file = window.location.pathname.split("/").pop() || "index.html";
    if (!main || file === "index.html" || file === "404.html" || document.querySelector(".crumbs")) { return; }
    var trail = null;
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
      try {
        var d = JSON.parse(s.textContent);
        (d["@graph"] || [d]).forEach(function (n) {
          if (n["@type"] === "BreadcrumbList") {
            trail = n.itemListElement.map(function (i) {
              return { name: i.name, href: String(i.item).replace(/^https:\/\/kartardhaul\.ca\//, "") || "index.html" };
            });
          }
        });
      } catch (e) {}
    });
    if (!trail) {
      var names = { "buyers-hub.html": "Buyers hub", "search.html": "Search", "market.html": "Market information" };
      var cur = document.querySelector('.main-nav a[aria-current="page"]');
      var label = names[file] || (cur && cur.textContent) || "";
      if (!label) { return; }
      trail = [{ name: "Home", href: "index.html" }];
      if (file === "buyers-hub.html") { trail.push({ name: "Buy", href: "buy.html" }); }
      trail.push({ name: label, href: file });
    }
    var nav = document.createElement("nav");
    nav.className = "crumbs";
    nav.setAttribute("aria-label", "Breadcrumb");
    var wrap = document.createElement("div");
    wrap.className = "wrap";
    var ol = document.createElement("ol");
    trail.forEach(function (t, i) {
      var li = document.createElement("li");
      if (i === trail.length - 1) {
        li.textContent = t.name;
        li.setAttribute("aria-current", "page");
      } else {
        var a = document.createElement("a");
        a.href = t.href;
        a.textContent = t.name;
        li.appendChild(a);
      }
      ol.appendChild(li);
    });
    wrap.appendChild(ol);
    nav.appendChild(wrap);
    main.parentNode.insertBefore(nav, main);
  })();

  // WhatsApp buttons: one floating on every page, and one beside "Text me" on Contact
  (function () {
    var page = document.title.split("|")[0].trim();
    var url = "https://wa.me/17789550703?text=" + encodeURIComponent("Hi Kartar, I'm on your website (" + page + ") and have a question.");
    function make(cls) {
      var w = document.createElement("a");
      w.className = cls;
      w.href = url;
      w.target = "_blank";
      w.rel = "noopener";
      w.textContent = "WhatsApp";
      return w;
    }
    document.querySelectorAll('a.btn[href^="sms:"]').forEach(function (a) {
      a.parentNode.insertBefore(make("btn btn-wa"), a.nextSibling);
    });
    document.body.appendChild(make("btn btn-wa wa-float"));
  })();

  // Year in footer
  var y = document.getElementById("year");
  if (y) { y.textContent = new Date().getFullYear(); }

  // Social links: shown only once a link is filled in above
  var socials = { facebook: SETTINGS.FACEBOOK_URL, instagram: SETTINGS.INSTAGRAM_URL };
  document.querySelectorAll("[data-social]").forEach(function (a) {
    var url = socials[a.getAttribute("data-social")];
    if (url) { a.href = url; a.hidden = false; }
  });

  // Google Analytics
  if (SETTINGS.GA_ID) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + SETTINGS.GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", SETTINGS.GA_ID);
  }

  // Any page saved before this change still names Cloudflare in the footer
  document.querySelectorAll(".legal p").forEach(function (p) {
    p.textContent = p.textContent.replace("uses Cloudflare Web Analytics to count visits, without cookies", "uses Google Analytics to count visits");
  });

  // Lead source and page: remember how the visitor first arrived
  function arrival() {
    var tag = new URLSearchParams(window.location.search).get("utm_source");
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem("arrival")); } catch (e) {}
    if (saved && !tag) { return saved; }
    var source = tag;
    if (!source && document.referrer) {
      try {
        var host = new URL(document.referrer).hostname;
        if (host !== window.location.hostname) { source = host; }
      } catch (e) { source = "referral"; }
    }
    var a = { source: source || "direct", page: window.location.pathname.split("/").pop() || "index.html" };
    try { sessionStorage.setItem("arrival", JSON.stringify(a)); } catch (e) {}
    return a;
  }
  var first = arrival();

  // Contact forms
  document.querySelectorAll("form.lead-form").forEach(function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var msg = form.querySelector(".form-msg");
      var submit = form.querySelector("button[type=submit]");
      function show(cls, text) { msg.className = "form-msg " + cls; msg.textContent = text; }

      if (form.querySelector("[name=website]").value) { return; } // spam trap

      if (!SETTINGS.FORM_URL) {
        show("err", "The form isn't switched on yet. Please call or text 778-955-0703 or email dhaulkartar@gmail.com.");
        return;
      }
      var data = new URLSearchParams(new FormData(form));
      data.set("lead_source", first.source);
      data.set("page", first.page);

      submit.disabled = true;
      submit.textContent = "Sending…";
      fetch(SETTINGS.FORM_URL, { method: "POST", mode: "no-cors", body: data })
        .then(function () {
          form.reset();
          show("ok", "Thank you! I've got your message and will reply within 24 hours.");
        })
        .catch(function () {
          show("err", "Something went wrong. Please call or text 778-955-0703 or email dhaulkartar@gmail.com.");
        })
        .then(function () {
          submit.disabled = false;
          submit.textContent = submit.getAttribute("data-label");
        });
    });
  });
})();
