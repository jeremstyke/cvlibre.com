/* Statistiques anonymes : aucun cookie, aucun identifiant, pas d'adresse IP enregistrée. */
(function () {
  "use strict";
  try { if (localStorage.getItem("cvlibre.nostats") === "1") return; } catch (e) {}
  if (/[?&]nostats=1/.test(location.search)) { try { localStorage.setItem("cvlibre.nostats", "1"); } catch (e) {} return; }
  if (navigator.doNotTrack === "1" || /^(localhost|127\.)/.test(location.hostname)) return;
  /* Robots (Google, Bing, outils d'audit) : on ne les compte pas. */
  try {
    var ua = navigator.userAgent || "";
    if (navigator.webdriver || /bot|crawl|spider|slurp|mediapartners|adsbot|google-inspectiontool|googleother|storebot|lighthouse|pagespeed|headlesschrome|phantomjs|facebookexternalhit|preview|monitor|uptime|wget|curl|python-requests/i.test(ua)) return;
  } catch (e) {}
  var path = location.pathname;
  var SRC = "";
  try {
    var q = new URLSearchParams(location.search), us = q.get("utm_campaign") || q.get("utm_source") || (q.get("gclid") ? "google" : "");
    if (us) { SRC = "pub:" + us.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40); sessionStorage.setItem("cvlibre.src", SRC); }
    else SRC = sessionStorage.getItem("cvlibre.src") || "";
  } catch (e) {}
  if (/^\/(mon-espace|stats)\//.test(path)) return;
  var URL_ = "https://zltqrnflowxkycrjmhbx.supabase.co/rest/v1/rpc/track", KEY = "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr";
  var of = window.fetch ? window.fetch.bind(window) : null;
  if (!of) return;
  var ref = "";
  try { if (document.referrer) { var h = new URL(document.referrer).hostname.replace(/^www\./, ""); ref = h === location.hostname.replace(/^www\./, "") ? "interne" : h; } } catch (e) {}
  var dev = window.innerWidth < 700 ? "mobile" : "desktop";
  if (SRC) ref = SRC;
  function send(ev, x) {
    try { of(URL_, { method: "POST", keepalive: true, headers: { "content-type": "application/json", apikey: KEY }, body: JSON.stringify({ p: path, e: ev, r: ref, d: dev, x: x || null }) }).catch(function () {}); } catch (e) {}
  }
  send("view");
  /* 18 déc 2026 (Jeremy) : savoir combien de gens reviennent. Le navigateur garde seulement la date de sa première visite
     et celle de sa dernière visite (rien de personnel, rien envoyé d'autre). Une fois par jour : « nouveau » ou « retour » avec le nombre de jours depuis la première visite. */
  try {
    var dj = new Date(), today = dj.getFullYear() + "-" + String(dj.getMonth() + 1).padStart(2, "0") + "-" + String(dj.getDate()).padStart(2, "0");
    var first = localStorage.getItem("cvlibre.first"), last = localStorage.getItem("cvlibre.last");
    if (!first) { localStorage.setItem("cvlibre.first", today); localStorage.setItem("cvlibre.last", today); send("visiteur", "nouveau"); }
    else if (last !== today) {
      var n = Math.round((new Date(today) - new Date(first)) / 864e5);
      localStorage.setItem("cvlibre.last", today);
      send("visiteur", "retour:" + (n <= 1 ? "1j" : n <= 7 ? "2-7j" : n <= 30 ? "8-30j" : "30j+"));
    }
  } catch (e) {}
  /* 18 déc 2026 : les autres scripts (builder.js, candidatures.js...) comptent leurs actions avec window.cvlHit */
  window.cvlHit = function (ev, x) { if (/^[a-z_0-9]{2,30}$/.test(ev || "")) send(ev, x); };
  window.CVSTAT = send;

  // Appels à l'IA : on compte l'action (remplir, reformuler, lettre...), jamais le contenu.
  window.fetch = function (u) {
    var p = of.apply(window, arguments);
    try {
      var s = String(u && u.url ? u.url : u);
      if (s.indexOf("cvlibre-ai-production") > -1 && !/\/(health|usage|jobs)/.test(s) && s.indexOf("/pass/") === -1) {
        var rt = s.split("?")[0].split("/").pop();
        send("ai", rt);
        p.then(function (r) { if (r && r.status === 402) send("ai_402", rt); }).catch(function () {});
      }
    } catch (e) {}
    return p;
  };

  /* CV commencé : première saisie dans le créateur de CV (une fois par page) */
  var debut = false;
  document.addEventListener("input", function (e) {
    if (debut || !document.getElementById("print")) return;
    var t = e.target;
    if (!t || !/^(INPUT|TEXTAREA)$/.test(t.tagName) || !(t.value || "").trim()) return;
    debut = true; send("cv_start");
  }, true);

  var CT = (document.querySelector("main[data-type]") || { getAttribute: function () { return null; } }).getAttribute("data-type");
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var el;
    if (t.closest("#print")) return send("pdf");
    if (t.closest("#lt-print")) return send("letter_pdf");
    if (t.closest("#ct-gen")) return send("courrier_ia", CT);
    if (t.closest("#ct-model")) return send("courrier_modele", CT);
    if ((el = t.closest("#ct-copy, #ct-mail, #ct-print"))) return send("courrier_export", CT);
    if (t.closest("#after-jobs")) return send("after_jobs");
    if (t.closest("#after-acc-go")) return send("after_account");
    if (t.closest("#after-tp-go")) return send("avis_tp", "apres_pdf");
    if (t.closest('a[href*="trustpilot.com/review/cvlibre.com"]')) return send("avis_tp", "bas_de_page");
    if (t.closest("#after-don")) return send("after_don");
    if (t.closest("#acc-google")) return send("login_google");
    if (t.closest("#acc-mail-go")) return send("login_mail");
    if (t.closest('a[data-pass]') && !t.closest("#after-don")) return send("pass_link");
    if ((el = t.closest(".gal-card"))) return send("gal_pick", el.getAttribute("data-tpl"));
    if ((el = t.closest(".tpl-card"))) return send("tpl_pick", el.getAttribute("data-tpl"));
    if ((el = t.closest("#tpls button[data-tpl]"))) return send("tpl_pick", el.getAttribute("data-tpl"));
  }, true);

})();

/* Pastille JDJWeb (1er janv. 2027) : un simple lien vers jdjweb.app, juste au-dessus du pied de page. */
(function () {
  try {
    if (document.querySelector(".jdj-badge")) return;
    var f = document.querySelector("footer"); if (!f) return;
    var en = /^en/i.test(document.documentElement.lang || "");
    var st = document.createElement("style");
    st.textContent = '.jdj-badge{display:flex;justify-content:center;padding:26px 16px 22px}' +
      '.jdj-pill{display:inline-flex;align-items:center;gap:10px;background:#fff;color:#14161B!important;text-decoration:none!important;font:500 13.5px/1 system-ui,-apple-system,"Segoe UI",sans-serif;padding:7px 16px 7px 7px;border-radius:999px;border:1px solid #E4E7EE;box-shadow:0 1px 2px rgba(20,22,27,.06),0 6px 18px rgba(47,91,234,.10);transition:transform .15s,box-shadow .15s}' +
      '.jdj-pill:hover{transform:translateY(-1px);box-shadow:0 2px 4px rgba(20,22,27,.08),0 10px 24px rgba(47,91,234,.18)}' +
      '.jdj-pill:focus-visible{outline:3px solid #8FA8FF;outline-offset:3px}' +
      '.jdj-pill b{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#2F5BEA,#7B4DFF);color:#fff;font:800 13px/1 system-ui,-apple-system,sans-serif}' +
      '.jdj-pill span{color:#5B6170}.jdj-pill strong{font-weight:800;color:#14161B;letter-spacing:-.01em}.jdj-pill strong i{font-style:normal;color:#2F5BEA}' +
      '@media (prefers-reduced-motion:reduce){.jdj-pill{transition:none}}@media print{.jdj-badge{display:none}}';
    var d = document.createElement("div"); d.className = "jdj-badge";
    var a = document.createElement("a"); a.className = "jdj-pill"; a.href = "https://jdjweb.app/" + (en ? "en/" : "") + "?src=cvlibre";
    a.innerHTML = "<b>J</b><span>" + (en ? "Made by" : "Fait par") + " <strong>JDJ<i>Web</i></strong></span>";
    d.appendChild(st); d.appendChild(a);
    f.parentNode.insertBefore(d, f);
  } catch (e) {}
})();
