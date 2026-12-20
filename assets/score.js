/* 20 déc 2026 (Jeremy) : note gratuite du CV sur 100 et les 3 conseils les plus utiles.
   Calculée dans le navigateur à partir du brouillon (window.CVB), sans IA et sans rien envoyer. Site seulement, pas l'appli. */
(function () {
  "use strict";
  var box = document.getElementById("cv-score"), sheet = document.getElementById("sheet");
  if (!box || !sheet || !window.CVB) return;

  var st = document.createElement("style");
  st.textContent = ".cvs{margin:0 0 14px;padding:14px 16px;border:1px solid var(--rule);border-radius:var(--r);background:#fff}" +
    ".cvs-top{display:flex;align-items:center;gap:14px}" +
    ".cvs-ring{flex:none;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--p)*1%),#e8ecf2 0)}" +
    ".cvs-ring b{display:grid;place-items:center;width:50px;height:50px;border-radius:50%;background:#fff;font:800 1.15rem/1 var(--head);color:var(--ink)}" +
    ".cvs-ring b small{display:block;font:600 .62rem/1 var(--body);color:var(--ink-2)}" +
    ".cvs h2{margin:0;font:700 1.05rem/1.25 var(--head);color:var(--ink)}" +
    ".cvs-top p{margin:2px 0 0;font-size:.92rem;color:var(--ink-2)}" +
    ".cvs ol{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:6px}" +
    ".cvs li button{all:unset;box-sizing:border-box;display:flex;gap:8px;width:100%;padding:8px 10px;border-radius:4px;background:var(--paper);font-size:.93rem;line-height:1.4;color:var(--ink);cursor:pointer}" +
    ".cvs li button:hover{background:var(--blue-wash)}.cvs li button:focus-visible{outline:3px solid var(--blue);outline-offset:2px}" +
    ".cvs li i{flex:none;font-style:normal;font-weight:700;color:var(--warn)}" +
    ".cvs-ok{margin:10px 0 0;font-size:.93rem;color:var(--ok);font-weight:600}" +
    "@media print{.cvs{display:none!important}}";
  document.head.appendChild(st);

  function t(x) { return typeof x === "string" ? x.trim() : ""; }
  function lines(x) { return t(x).split(/\n+/).map(t).filter(Boolean); }

  /* chaque règle : points, réussite (0 à 1), conseil, champ à ouvrir */
  function rules(S) {
    var exp = (S.exp || []).filter(function (e) { return t(e.role) || t(e.company) || t(e.desc); });
    var edu = (S.edu || []).filter(function (e) { return t(e.degree) || t(e.school); });
    var skills = t(S.skills).split(/[,;\n]+/).map(t).filter(Boolean);
    var langs = (S.langs || []).filter(function (l) { return t(l.name); });
    var sum = t(S.summary), allDesc = exp.map(function (e) { return t(e.desc); }).join("\n");
    var withDesc = exp.filter(function (e) { return lines(e.desc).length >= 2; }).length;
    var pages = document.getElementById("pages-warn");
    return [
      [5, t(S.name) ? 1 : 0, "Écrivez votre prénom et votre nom en haut du CV.", "#f-name"],
      [8, t(S.title) ? 1 : 0, "Ajoutez un intitulé de poste sous votre nom (par exemple « Vendeuse en prêt-à-porter ») : c'est la première chose que lit le recruteur.", "#f-title"],
      [5, /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(t(S.email)) ? 1 : 0, t(S.email) ? "Vérifiez votre adresse e-mail : elle semble incomplète." : "Ajoutez votre adresse e-mail pour que le recruteur puisse vous répondre.", "#f-email"],
      [5, t(S.phone).replace(/\D/g, "").length >= 9 ? 1 : 0, t(S.phone) ? "Vérifiez votre numéro de téléphone : il semble incomplet." : "Ajoutez votre numéro de téléphone : beaucoup de recruteurs appellent directement.", "#f-phone"],
      [2, t(S.city) ? 1 : 0, "Indiquez votre ville : le recruteur voit tout de suite si vous êtes proche du poste.", "#f-city"],
      [6, sum ? 1 : 0, "Ajoutez un court profil (3 à 4 lignes) : qui vous êtes, ce que vous savez faire, ce que vous cherchez.", "#f-summary"],
      [4, sum.length >= 150 && sum.length <= 600 ? 1 : 0, sum.length > 600 ? "Votre profil est trop long : 3 à 4 lignes suffisent, gardez l'essentiel." : "Étoffez votre profil : en une seule phrase, le recruteur en apprend trop peu sur vous.", "#f-summary"],
      [10, exp.some(function (e) { return t(e.role); }) ? 1 : 0, "Ajoutez au moins une expérience (emploi, stage, alternance, job d'été ou bénévolat).", "#exp-list"],
      [3, exp.length && exp.every(function (e) { return t(e.company); }) ? 1 : 0, exp.length && "Indiquez le nom de l'entreprise pour chaque expérience.", "#exp-list"],
      [5, exp.length && exp.every(function (e) { return t(e.from) && t(e.to); }) ? 1 : 0, exp.length && "Ajoutez les dates de début et de fin de chaque expérience : un trou dans les dates intrigue le recruteur.", "#exp-list"],
      [10, exp.length ? withDesc / exp.length : 0, exp.length && "Décrivez vos missions : 2 à 4 lignes par expérience, une mission par ligne, en commençant par un verbe (accueillir, gérer, préparer...).", "#exp-list"],
      [5, /\d/.test(allDesc) ? 1 : 0, exp.length && "Ajoutez des chiffres dans vos missions (nombre de clients par jour, taille de l'équipe, chiffre d'affaires...) : ils rendent votre expérience concrète.", "#exp-list"],
      [10, edu.some(function (e) { return t(e.degree); }) ? 1 : 0, "Ajoutez votre formation ou votre dernier diplôme, même sans diplôme obtenu (par exemple « Niveau bac »).", "#edu-list"],
      [4, edu.length && edu.every(function (e) { return t(e.school) && (t(e.to) || t(e.from)); }) ? 1 : 0, edu.length && "Complétez votre formation avec l'école et l'année.", "#edu-list"],
      [8, skills.length >= 5 ? 1 : skills.length >= 3 ? 0.6 : skills.length ? 0.25 : 0, skills.length ? "Ajoutez quelques compétences de plus (5 à 10) : logiciels, permis, savoir-faire du métier." : "Ajoutez vos compétences (5 à 10) : logiciels, permis, savoir-faire du métier.", "#f-skills"],
      [4, langs.length ? 1 : 0, "Ajoutez au moins une langue, même avec un niveau scolaire.", "#langs-list"],
      [5, pages && !pages.hidden ? 0 : 1, "Votre CV dépasse une page : raccourcissez les missions ou gardez les expériences les plus récentes.", "#exp-list"]
    ];
  }

  function voir(sel) {
    var el = document.querySelector(sel); if (!el) return;
    var d = el.closest("details"); if (d) d.open = true;
    document.body.dataset.tab = "edit";
    var bt = document.getElementById("tab-edit"), bv = document.getElementById("tab-view");
    if (bt) bt.setAttribute("aria-pressed", "true"); if (bv) bv.setAttribute("aria-pressed", "false");
    var f = /^(INPUT|TEXTAREA)$/.test(el.tagName) ? el : (el.querySelector("input:placeholder-shown, textarea:placeholder-shown") || el.querySelector("input, textarea"));
    setTimeout(function () { (d || el).scrollIntoView({ behavior: "smooth", block: "start" }); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 350); }, 50);
    try { window.cvlHit && window.cvlHit("score_conseil"); } catch (e) {}
  }

  var vu = false;
  function maj() {
    var S = window.CVB.get();
    var rien = !t(S.name) && !t(S.title) && !t(S.summary) && !(S.exp || []).some(function (e) { return t(e.role); });
    if (rien) { box.hidden = true; return; }
    var R = rules(S), tot = 0, got = 0;
    R.forEach(function (r) { tot += r[0]; got += r[0] * r[1]; });
    var n = Math.round(got / tot * 100);
    var manque = R.filter(function (r) { return r[1] < 1 && r[2]; }).sort(function (a, b) { return b[0] * (1 - b[1]) - a[0] * (1 - a[1]); }).slice(0, 3);
    var c = n >= 80 ? "var(--ok)" : n >= 55 ? "#b45309" : "var(--warn)";
    var avis = n >= 90 ? "Excellent CV, prêt à être envoyé." : n >= 80 ? "Très bon CV, encore quelques détails." : n >= 55 ? "Bon début, quelques points à améliorer." : "Votre CV est encore incomplet.";
    box.innerHTML = '<div class="cvs-top"><div class="cvs-ring" style="--p:' + n + ';--c:' + c + '" role="img" aria-label="Note : ' + n + ' sur 100"><b>' + n + '<small>/100</small></b></div>' +
      '<div><h2>La note de votre CV</h2><p>' + avis + '</p></div></div>' +
      (manque.length ? '<ol aria-label="Conseils pour améliorer votre CV">' + manque.map(function (r, i) {
        return '<li><button type="button" data-v="' + r[3] + '"><i>' + (i + 1) + '.</i><span>' + r[2].replace(/</g, "&lt;") + '</span></button></li>';
      }).join("") + "</ol>" : '<p class="cvs-ok">Rien à signaler : tout l\'essentiel est là. Relisez-le une dernière fois pour les fautes, puis téléchargez-le.</p>');
    box.hidden = false;
    if (!vu) { vu = true; try { window.cvlHit && window.cvlHit("score_vu", String(n)); } catch (e) {} }
  }
  box.addEventListener("click", function (e) { var b = e.target.closest("button[data-v]"); if (b) voir(b.dataset.v); });

  var tm = 0;
  function plus_tard() { clearTimeout(tm); tm = setTimeout(maj, 400); }
  new MutationObserver(plus_tard).observe(sheet, { childList: true, subtree: true, characterData: true });
  plus_tard();
})();
