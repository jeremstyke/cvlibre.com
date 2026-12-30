/* 30 déc 2026 (Jeremy) : « Mes offres du jour ». Les offres d'emploi classées selon le CV de la personne (note calculée sur l'appareil, sans IA),
   et « Préparer ma candidature » en un clic : CV adapté à l'offre (/tailor) et lettre de motivation (/letter).
   Gratuit : 3 candidatures préparées par semaine. CVLibre+ : sans limite (CVP.paid()).
   « J'ai postulé » ajoute la candidature au suivi (localStorage cvl_cand, même format que /candidatures/). */
(function () {
  "use strict";
  var AI = "https://cvlibre-ai-production.up.railway.app", FREE = 3;
  var $ = function (s) { return document.querySelector(s); };
  function lsg(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function lss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function stat(e, x) { try { window.CVSTAT && window.CVSTAT(e, x); } catch (er) {} }
  function paid() { try { return !!(window.CVP && window.CVP.paid()); } catch (e) { return false; } }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function week() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7)); var w1 = new Date(d.getFullYear(), 0, 4); return d.getFullYear() + "-" + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7 + 1); }
  function used() { var q = lsg("cvlibre.mo.quota", {}); return q.w === week() ? q.n || 0 : 0; }
  function useOne() { lss("cvlibre.mo.quota", { w: week(), n: used() + 1 }); }
  function quotaTxt() {
    var el = $("#mo-quota"); if (!el) return;
    if (paid()) { el.textContent = "CVLibre+ : candidatures préparées sans limite."; return; }
    var left = Math.max(0, FREE - used());
    el.innerHTML = left + " candidature" + (left > 1 ? "s" : "") + " préparée" + (left > 1 ? "s" : "") + " en un clic encore disponible" + (left > 1 ? "s" : "") + " cette semaine (" + FREE + " gratuites par semaine). <a href=\"#\" data-pass>Sans limite avec CVLibre+</a>";
  }
  function dev() { try { var d = localStorage.getItem("cvlibre.dev"); if (!/^[a-z0-9]{16,40}$/.test(d || "")) { d = (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^a-z0-9]/g, "").slice(0, 32); localStorage.setItem("cvlibre.dev", d); } return d; } catch (e) { return ""; } }
  function post(path, body) {
    var k = window.CVP && window.CVP.tok && window.CVP.tok(); if (k) body.key = k;
    body.dev = dev();
    return fetch(AI + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.error) throw j; return j; }); });
  }
  function errTxt(e) {
    var k = e && e.error;
    return k === "limit" || k === "limit_tl" ? "Vous avez beaucoup utilisé l'IA aujourd'hui. Réessayez demain." : k === "busy" ? "L'IA est très demandée en ce moment. Réessayez dans un moment." : k === "slow" ? "Un instant, réessayez dans quelques secondes." : "Ça n'a pas marché cette fois. Réessayez.";
  }

  /* --- le CV de la personne (créateur de CV, localStorage cvlibre.v1) --- */
  var CV = lsg("cvlibre.v1", null);
  var hasCv = !!(CV && (CV.title || CV.summary || CV.skills || (CV.exp || []).some(function (e) { return e && (e.role || e.desc); })));
  function cvJson() { return JSON.stringify({ title: CV.title, summary: CV.summary, skills: CV.skills, exp: (CV.exp || []).map(function (e) { return { role: e.role, company: e.company, desc: e.desc }; }), edu: (CV.edu || []).map(function (e) { return { degree: e.degree }; }) }); }

  /* --- note de correspondance, calculée ici (sans IA) --- */
  var STOP = { les: 1, des: 1, une: 1, pour: 1, avec: 1, sur: 1, dans: 1, par: 1, vous: 1, nous: 1, est: 1, sont: 1, poste: 1, profil: 1, mission: 1, missions: 1, ans: 1, experience: 1, votre: 1, notre: 1, nos: 1, vos: 1, qui: 1, que: 1, aux: 1, plus: 1, tres: 1, entreprise: 1, recherche: 1, recherchons: 1, emploi: 1, offre: 1 };
  function words(t) { return (String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9+#]{3,}/g) || []).filter(function (w) { return !STOP[w]; }); }
  var CW = null;
  function cvWords() {
    if (CW) return CW; CW = {}; if (!hasCv) return CW;
    var t = [CV.title, CV.skills, CV.summary].concat((CV.exp || []).map(function (e) { return (e.role || "") + " " + (e.desc || ""); })).concat((CV.edu || []).map(function (e) { return e.degree || ""; })).join(" ");
    words(t).forEach(function (w) { CW[w] = 1; }); return CW;
  }
  function score(o, q) {
    var cw = cvWords(), tw = words(o.titre), dw = words(o.desc), qw = words(q), s = 0, h = 0, seen = {};
    tw.forEach(function (w) { if (cw[w] || qw.indexOf(w) >= 0) s += 3; });
    dw.forEach(function (w) { if (seen[w]) return; seen[w] = 1; h++; if (cw[w]) s += 1; });
    return Math.max(30, Math.min(96, Math.round(35 + Math.min(60, s * 60 / Math.max(12, Math.min(40, h / 3 + tw.length * 3))))));
  }

  /* --- offres publiées par les recruteurs sur CVLibre (validées), proposées en premier --- */
  var SB = "https://zltqrnflowxkycrjmhbx.supabase.co/rest/v1/job_posts", PUB = "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr", ownAll = null;
  function fold(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function own() {
    if (ownAll) return Promise.resolve(ownAll);
    return fetch(SB + "?select=id,company,title,city,salary,description,apply_url,apply_email&country=eq.FR&status=eq.approved&expires_at=gt." + encodeURIComponent(new Date().toISOString()) + "&order=approved_at.desc&limit=200", { headers: { apikey: PUB } })
      .then(function (r) { return r.ok ? r.json() : []; }, function () { return []; })
      .then(function (l) { ownAll = (Array.isArray(l) ? l : []).map(function (o) { return { own: true, oid: o.id, titre: o.title, entreprise: o.company, lieu: o.city, salaire: o.salary || "", desc: o.description, url: o.apply_url || ("mailto:" + o.apply_email + "?subject=" + encodeURIComponent("Candidature : " + o.title)) }; }); return ownAll; });
  }
  function ownMatch(l) {
    var ws = fold(cur.q).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; }), v = fold(cur.ville).replace(/[^a-z0-9]/g, "");
    return l.filter(function (o) { return (!ws.length || ws.some(function (w) { return fold(o.titre + " " + o.desc).indexOf(w) > -1; })) && (!v || fold(o.lieu).replace(/[^a-z0-9]/g, "").indexOf(v) > -1); }).slice(0, 10);
  }
  function srcName(u) {
    var h = ""; try { h = new URL(u).hostname.replace(/^www\./, ""); } catch (e) {}
    var K = { careerjet: "Careerjet", francetravail: "France Travail", "pole-emploi": "France Travail", jooble: "Jooble", labonnealternance: "La bonne alternance", indeed: "Indeed", hellowork: "HelloWork", linkedin: "LinkedIn", welcometothejungle: "Welcome to the Jungle", apec: "Apec", monster: "Monster", meteojob: "Meteojob", jobteaser: "JobTeaser" };
    for (var k in K) if (h.indexOf(k) > -1) return K[k];
    return h || "site partenaire";
  }

  /* --- recherche --- */
  var P = lsg("cvlibre.mo", {}), cur = { q: "", ville: "", page: 0 }, list = [], more = false;
  function cands() { var a = lsg("cvl_cand", []); return Array.isArray(a) ? a : []; }
  function search(next) {
    if (!next) { cur.page = 0; list = []; $("#mo-list").innerHTML = '<p class="mo-wait">Recherche des offres' + (cur.q ? " « " + esc(cur.q) + " »" : "") + (cur.ville ? " à " + esc(cur.ville) : "") + "...</p>"; }
    $("#mo-more").hidden = true;
    Promise.all([
      fetch(AI + "/jobs", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: cur.q, ville: cur.ville, page: cur.page }) }).then(function (r) { return r.json(); }).catch(function () { return { offres: [] }; }),
      next ? Promise.resolve([]) : own().then(ownMatch)
    ]).then(function (res) {
        var j = res[0] || {}, mine = res[1] || [];
        if (j.error && !mine.length) throw j;
        var seen = {}; list.forEach(function (o) { seen[o.url] = 1; });
        mine.forEach(function (o) { if (!seen[o.url]) { o.s = hasCv ? score(o, cur.q) : null; list.push(o); seen[o.url] = 1; } });
        (j.offres || []).forEach(function (o) { if (o.url && !seen[o.url]) { o.s = hasCv ? score(o, cur.q) : null; list.push(o); } });
        if (hasCv) list.sort(function (a, b) { return (b.own ? 1 : 0) - (a.own ? 1 : 0) || b.s - a.s; });
        more = (j.offres || []).length >= 10 && cur.page < 5; render();
        if (!next) stat("mo_recherche", list.length ? "ok" : "vide");
      }).catch(function () { $("#mo-list").innerHTML = '<p class="mo-err">La recherche n\'a pas marché. Réessayez dans un instant.</p>'; });
  }
  function render() {
    var el = $("#mo-list");
    if (!list.length) { el.innerHTML = '<div class="mo-info">Aucune offre trouvée. Essayez un intitulé plus simple (« vendeur » plutôt que « vendeur en prêt-à-porter ») ou une ville plus grande.</div>'; return; }
    var done = {}; cands().forEach(function (c) { if (c && !c.del && c.url) done[c.url] = 1; });
    el.innerHTML = list.map(function (o, i) {
      var sc = o.s == null ? "" : '<div class="mo-s' + (o.s >= 70 ? "" : o.s >= 55 ? " m" : " l") + '" title="Correspondance estimée avec votre CV">' + o.s + "</div>";
      return '<article class="mo-o"' + (o.s == null ? ' style="grid-template-columns:1fr"' : "") + ">" + sc + "<div>" + (o.own ? '<span class="mo-src own">Publiée sur CVLibre</span>' : '<span class="mo-src">Offre externe · ' + esc(srcName(o.url)) + "</span>") + "<h3>" + esc(o.titre) + '</h3><div class="mo-meta">' + esc([o.entreprise, o.lieu, o.salaire].filter(Boolean).join(" · ")) + '</div><p class="mo-ex">' + esc(o.desc) + "</p>" +
        (done[o.url] ? '<span class="mo-done">✓ Dans Mes candidatures</span>' : '<button class="btn btn-sm" type="button" data-prep="' + i + '">Préparer ma candidature</button>') + "</div></article>";
    }).join("");
    $("#mo-more").hidden = !more;
  }

  /* --- préparation d'une candidature --- */
  var dlg = $("#mo-dlg"), din = $("#mo-in"), lastFocus = null;
  function open(html) { lastFocus = document.activeElement; din.innerHTML = '<button class="mo-x" type="button" aria-label="Fermer">×</button>' + html; dlg.hidden = false; document.body.style.overflow = "hidden"; din.querySelector(".mo-x").onclick = close; din.querySelector(".mo-x").focus(); }
  function close() { dlg.hidden = true; document.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !dlg.hidden) close(); });

  function addCand(o) {
    var a = cands(), d = new Date();
    a.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), co: (o.entreprise || "Entreprise non précisée").slice(0, 120), job: (o.titre || "").slice(0, 160), date: iso(d), delay: 7, url: o.url, note: o.lieu ? "Offre à " + o.lieu : "", st: "envoyee", u: Date.now() });
    lss("cvl_cand", a);
  }
  function prep(o) {
    if (!hasCv) { open('<h2 id="mo-t" style="margin-top:0">Il faut d\'abord votre CV</h2><p>Pour adapter votre CV et écrire votre lettre, CVLibre a besoin de votre CV. Ça prend quelques minutes, et c\'est gratuit.</p><a class="btn" href="/creer-un-cv/?src=mes-offres">Créer mon CV</a>'); return; }
    if (!paid() && used() >= FREE) {
      stat("mo_limite", "");
      open('<h2 id="mo-t" style="margin-top:0">Vos 3 candidatures gratuites de la semaine sont utilisées</h2><p>Elles reviennent lundi. En attendant, vous pouvez toujours adapter votre CV et écrire votre lettre vous-même, gratuitement, dans le <a href="/creer-un-cv/">créateur de CV</a> et la <a href="/lettre-de-motivation/">lettre de motivation</a>.</p><p>Avec <b>CVLibre+</b>, les candidatures préparées en un clic sont sans limite, et l\'IA est plus puissante.</p><button class="btn" type="button" id="mo-plus">Découvrir CVLibre+</button>');
      $("#mo-plus").onclick = function () { close(); if (window.CVP && window.CVP.offer) window.CVP.offer(); };
      return;
    }
    var ad = (o.titre + "\n" + (o.entreprise || "") + "\n" + (o.desc || "")).slice(0, 5000), L = null;
    open('<h2 id="mo-t" style="margin-top:0;padding-right:30px">' + esc(o.titre) + '</h2><div class="mo-meta">' + esc([o.entreprise, o.lieu].filter(Boolean).join(" · ")) + "</div>" +
      '<div class="mo-step"><i>1</i>Votre CV face à cette offre</div><div class="mo-box" id="mo-p1"><p class="mo-wait">L\'IA compare votre CV à l\'offre (5 à 20 secondes)...</p></div>' +
      '<div class="mo-step"><i>2</i>Votre lettre de motivation</div><div class="mo-box" id="mo-p2"><p class="mo-wait">En attente...</p></div>' +
      '<div class="mo-step"><i>3</i>Postuler</div><div class="mo-box"><p class="mo-note" style="margin-top:0">Ouvrez l\'offre et envoyez votre candidature vous-même. CVLibre l\'ajoute à Mes candidatures et vous rappelle de relancer dans 7 jours.</p><div class="mo-row"><button class="btn" type="button" id="mo-apply">Ouvrir l\'offre et postuler</button></div></div>');
    stat("mo_prep", paid() ? "plus" : "gratuit");
    post("/tailor", { ad: ad, cv: cvJson() }).then(function (j) {
      var T = j.tailor || {}; if (!paid()) useOne(); quotaTxt();
      try { lss("cvlibre.offre", { titre: o.titre, entreprise: o.entreprise || "", ad: ad, at: Date.now() }); } catch (e) {}
      $("#mo-p1").innerHTML = '<p style="margin:0 0 6px"><b>Correspondance avec l\'offre : ' + (+T.match || 0) + " %</b></p>" +
        (T.summary ? '<p style="margin:0 0 8px"><b>Profil proposé :</b> ' + esc(T.summary) + "</p>" : "") +
        (T.skills ? '<p class="mo-note" style="margin:0">Vos compétences à mettre en avant :</p><div class="mo-tags">' + String(T.skills).split(",").map(function (s) { return s.trim() ? '<span class="mo-tag">' + esc(s.trim()) + "</span>" : ""; }).join("") + "</div>" : "") +
        ((T.missing || []).length ? '<p class="mo-note" style="margin:8px 0 0">Demandé dans l\'offre mais absent de votre CV (à ajouter seulement si c\'est vrai) :</p><div class="mo-tags">' + T.missing.map(function (s) { return '<span class="mo-tag x">' + esc(s) + "</span>"; }).join("") + "</div>" : "") +
        ((T.tips || []).length ? '<ul style="margin:8px 0 0;padding-left:20px">' + T.tips.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "") +
        '<div class="mo-row"><a class="btn btn-ghost btn-sm" href="/creer-un-cv/?offre=1">Appliquer à mon CV dans l\'éditeur</a></div>';
      $("#mo-p2").innerHTML = '<p class="mo-wait">L\'IA écrit votre lettre...</p>';
      return post("/letter", { job: { title: o.titre, company: o.entreprise || "", ad: o.desc || "" }, cv: cvJson(), tone: "classique" });
    }).then(function (j) {
      if (!j || !j.letter) return; L = j.letter;
      $("#mo-p2").innerHTML = (L.subject ? '<p style="margin:0 0 8px"><b>Objet :</b> ' + esc(L.subject) + "</p>" : "") + '<div class="mo-letter">' + esc(L.body) + '</div><div class="mo-row"><button class="btn btn-sm" type="button" id="mo-led">Modifier et télécharger la lettre</button><button class="btn btn-ghost btn-sm" type="button" id="mo-copy">Copier</button></div>';
      $("#mo-copy").onclick = function () { var b = this; (navigator.clipboard ? navigator.clipboard.writeText(L.body) : Promise.reject()).then(function () { b.textContent = "✓ Copiée"; }).catch(function () {}); };
      $("#mo-led").onclick = function () {
        var S = lsg("cvlibre.letter", {}) || {};
        S.job = String(o.titre || "").slice(0, 100); S.company = String(o.entreprise || "").slice(0, 100); if (o.entreprise && !(S.rcpt || "").trim()) S.rcpt = o.entreprise;
        S.subject = L.subject || ""; S.body = L.body; if (CV && CV.name && !(S.name || "").trim()) S.name = CV.name;
        lss("cvlibre.letter", S); try { localStorage.removeItem("cvlibre.letterid"); } catch (e) {}
        stat("mo_lettre", ""); location.href = "/lettre-de-motivation/";
      };
    }).catch(function (e) { var p = $("#mo-p1").querySelector(".mo-wait") ? "#mo-p1" : "#mo-p2"; $(p).innerHTML = '<p class="mo-err">' + esc(errTxt(e)) + "</p>"; });
    $("#mo-apply").onclick = function () { window.open(o.url, "_blank", "noopener"); addCand(o); stat("mo_postule", ""); close(); render(); };
  }

  /* --- démarrage --- */
  document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-prep]"); if (t) prep(list[+t.dataset.prep]); });
  $("#mo-more").onclick = function () { cur.page++; search(true); };
  $("#mo-form").onsubmit = function (e) { e.preventDefault(); cur.q = $("#mo-q").value.trim(); cur.ville = $("#mo-v").value.trim(); lss("cvlibre.mo", { q: cur.q, ville: cur.ville }); if (!cur.q && !cur.ville) { $("#mo-q").focus(); return; } search(false); };
  $("#mo-nocv").hidden = hasCv;
  $("#mo-q").value = P.q || (hasCv && CV.title) || ""; $("#mo-v").value = P.ville || (hasCv && CV.city) || "";
  quotaTxt(); if (window.CVP && window.CVP.on) window.CVP.on(quotaTxt);
  stat("mo_vu", hasCv ? "cv" : "sans_cv");
  if ($("#mo-q").value || $("#mo-v").value) { cur.q = $("#mo-q").value.trim(); cur.ville = $("#mo-v").value.trim(); search(false); }
})();
