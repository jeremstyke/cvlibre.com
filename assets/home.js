/* 31 déc 2026 (Jeremy) : accueil façon site d'emploi. Les dernières offres (ou celles de la dernière recherche / du CV),
   les offres publiées sur CVLibre en premier. */
(function () {
  "use strict";
  var API = "https://cvlibre-ai-production.up.railway.app/jobs";
  var SB = "https://zltqrnflowxkycrjmhbx.supabase.co/rest/v1/job_posts", KEY = "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr";
  var EN = /^\/en\//.test(location.pathname);
  var L = EN ? { forYou: "Jobs for you", own: "Posted on CVLibre", ext: "External job · ", job: "Job opening", nc: "Company not specified", today: "Today", yday: "Yesterday", ago: function (j) { return j + " days ago"; }, empty: "Jobs are not loading right now. Try a search above.", partner: "partner site", jobUrl: "/en/jobs/job/?id=", all: "/en/jobs/?", cc: "US", cv: "cvlibre.en.v1", last: "cvlibre.en.jobsearch", where: "where" }
    : { forYou: "Offres pour vous", own: "Publiée sur CVLibre", ext: "Offre externe · ", job: "Offre d'emploi", nc: "Entreprise non précisée", today: "Aujourd'hui", yday: "Hier", ago: function (j) { return "Il y a " + j + " jours"; }, empty: "Les offres ne s'affichent pas pour le moment. Lancez une recherche ci-dessus.", partner: "site partenaire", jobUrl: "/offres-emploi/offre/?id=", all: "/offres-emploi/?", cc: "FR", cv: "cvlibre.v1", last: "cvlibre.jobsearch", where: "ville" };
  var box = document.getElementById("hs-list"), tit = document.getElementById("hs-t"), all = document.getElementById("hs-all");
  if (!box) return;
  function stat(e, x) { try { window.CVSTAT && window.CVSTAT(e, x); } catch (er) {} }
  function srcName(u) {
    var h = ""; try { h = new URL(u).hostname.replace(/^www\./, ""); } catch (e) {}
    var K = { careerjet: "Careerjet", francetravail: "France Travail", "pole-emploi": "France Travail", jooble: "Jooble", labonnealternance: "La bonne alternance", indeed: "Indeed", hellowork: "HelloWork", linkedin: "LinkedIn", welcometothejungle: "Welcome to the Jungle", apec: "Apec", monster: "Monster", meteojob: "Meteojob" };
    for (var k in K) if (h.indexOf(k) > -1) return K[k];
    return h || L.partner;
  }
  function ago(d) {
    var t = Date.parse(d); if (!t) return "";
    var j = Math.floor((Date.now() - t) / 864e5);
    return j <= 0 ? L.today : j === 1 ? L.yday : j < 30 ? L.ago(j) : "";
  }
  var q = "", ville = "";
  try { var l = JSON.parse(localStorage.getItem(L.last) || "{}") || {}; q = l.q || ""; ville = l.ville || ""; } catch (e) {}
  if (!q && !ville) { try { var cv = JSON.parse(localStorage.getItem(L.cv) || "{}") || {}; q = cv.title || ""; ville = cv.city || ""; } catch (e) {} }
  q = String(q).slice(0, 80); ville = String(ville).slice(0, 60);
  var fq = document.getElementById("hs-q"), fv = document.getElementById("hs-v");
  if (fq && q && !fq.value) fq.value = q; if (fv && ville && !fv.value) fv.value = ville;
  if (q || ville) {
    tit.textContent = L.forYou + (q ? " : " + q : "") + (ville ? (q ? ", " : " : ") + ville : "");
    var pp = { q: q }; pp[L.where] = ville; all.href = L.all + new URLSearchParams(pp).toString();
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function card(o) {
    var a = el("a", "hs-card" + (o.own ? " hs-own" : ""));
    a.href = o.url;
    if (!o.own) { a.target = "_blank"; a.rel = "noopener nofollow"; }
    a.appendChild(el("span", "hs-src", o.own ? L.own : L.ext + srcName(o.url)));
    a.appendChild(el("strong", "hs-ti", o.titre || L.job));
    a.appendChild(el("span", "hs-co", [o.entreprise, o.lieu].filter(Boolean).join(" · ") || L.nc));
    var tg = el("span", "hs-tags");
    [o.contrat, ago(o.date)].filter(Boolean).forEach(function (t) { tg.appendChild(el("span", "", t)); });
    if (tg.childNodes.length) a.appendChild(tg);
    a.addEventListener("click", function () { stat("home_offre", o.own ? "cvlibre" : "externe"); });
    return a;
  }
  var own = fetch(SB + "?select=id,company,title,city,contract,approved_at&country=eq." + L.cc + "&status=eq.approved&expires_at=gt." + encodeURIComponent(new Date().toISOString()) + "&order=approved_at.desc&limit=3", { headers: { apikey: KEY } })
    .then(function (r) { return r.ok ? r.json() : []; }, function () { return []; })
    .then(function (l) { return (l || []).map(function (o) { return { own: true, titre: o.title, entreprise: o.company, lieu: o.city, contrat: o.contract, date: o.approved_at, url: L.jobUrl + o.id }; }); });
  var ext = fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.assign(q || ville ? { q: q, ville: ville, contrat: "", page: 0 } : { q: "", ville: "", contrat: "", page: 0, recent: 1 }, EN ? { lang: "en", cc: "US" } : {})) })
    .then(function (r) { return r.json(); }).then(function (j) { return (j && j.offres) || []; }, function () { return []; });
  Promise.all([own, ext]).then(function (r) {
    var l = r[0].concat(r[1]).slice(0, 6);
    box.textContent = "";
    if (!l.length) { box.appendChild(el("p", "hs-empty", L.empty)); return; }
    l.forEach(function (o) { box.appendChild(card(o)); });
  });
})();
