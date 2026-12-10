/* ===== EDIT THESE SETTINGS ===== */
var SETTINGS = {
  // Paste your Google Apps Script web app URL here (ends in /exec)
  FORM_URL: "https://script.google.com/macros/s/AKfycbwkJ4iXdZAh201dGB3kZZLOjxAVwOItDtYLNxF2hrKJwFabV_BWhnCeiFpnPFzLkucB/exec",
  // Paste your Facebook and Instagram page links between the quotes
  FACEBOOK_URL: "https://www.facebook.com/profile.php?id=100085641036532",
  INSTAGRAM_URL: "https://www.instagram.com/kartardhaulprec/",
  // Google Analytics ID, looks like G-XXXXXXXXXX (leave empty until you have it)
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

  // Year in footer
  var y = document.getElementById("year");
  if (y) { y.textContent = new Date().getFullYear(); }

  // Social links: shown only once a link is filled in above
  var socials = { facebook: SETTINGS.FACEBOOK_URL, instagram: SETTINGS.INSTAGRAM_URL };
  document.querySelectorAll("[data-social]").forEach(function (a) {
    var url = socials[a.getAttribute("data-social")];
    if (url) { a.href = url; a.hidden = false; }
  });

  // Google Analytics (only loads if an ID is set)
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

  // Lead source: utm_source, else referrer, else direct
  function leadSource() {
    var p = new URLSearchParams(window.location.search);
    if (p.get("utm_source")) { return p.get("utm_source"); }
    if (document.referrer) {
      try { return new URL(document.referrer).hostname; } catch (e) { return "referral"; }
    }
    return "direct";
  }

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
      data.set("lead_source", leadSource());
      data.set("page", window.location.pathname.split("/").pop() || "index.html");

      submit.disabled = true;
      submit.textContent = "Sending…";
      fetch(SETTINGS.FORM_URL, { method: "POST", mode: "no-cors", body: data })
        .then(function () {
          form.reset();
          if (window.gtag) { window.gtag("event", "generate_lead"); } // count the lead in Analytics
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
