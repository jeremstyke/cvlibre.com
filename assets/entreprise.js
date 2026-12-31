/* 31 déc 2026 (Jeremy) : page publique d'une entreprise (fiche + offres en cours), /entreprise/?e=<slug> */
(function () {
  "use strict";
  var KEY = "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr", RPC = "https://zltqrnflowxkycrjmhbx.supabase.co/rest/v1/rpc/";
  var EN = /^\/en\//.test(location.pathname), P = new URLSearchParams(location.search);
  var L = EN ? { nf: "Company not found", jobs: "See jobs", inc: "The link to this page is incomplete.", none: "This company has no page on CVLibre (anymore).", ttl: " jobs | CVLibre", rec: " is hiring on CVLibre.", ver: "✅ Verified employer", pres: "About", open: function (n) { return n ? n + " open job" + (n > 1 ? "s" : "") : "No open jobs"; }, noj: "This company has no job online right now. Get your resume ready for the next one.", own: "Posted on CVLibre", cv: "Build my resume for free", all: "All jobs", err: "The page is not loading right now. Try again in a moment.", job: "/en/jobs/job/?id=", cvu: "/en/resume-builder/", allu: "/en/jobs/" }
    : { nf: "Entreprise introuvable", jobs: "Voir les offres d'emploi", inc: "Le lien de cette page est incomplet.", none: "Cette entreprise n'a pas (ou plus) de page sur CVLibre.", ttl: " : offres d'emploi | CVLibre", rec: " recrute sur CVLibre.", ver: "✅ Entreprise vérifiée", pres: "Présentation", open: function (n) { return n ? n + " offre" + (n > 1 ? "s" : "") + " en cours" : "Aucune offre en cours"; }, noj: "Cette entreprise n'a pas d'offre en ligne pour le moment. Préparez votre CV pour être prêt à la prochaine.", own: "Publiée sur CVLibre", cv: "Créer mon CV gratuitement", all: "Toutes les offres d'emploi", err: "La page ne se charge pas pour le moment. Réessayez dans un instant.", job: "/offres-emploi/offre/?id=", cvu: "/creer-un-cv/", allu: "/offres-emploi/" };
  var box = document.getElementById("ent"), slug = (P.get("c") || P.get("e") || "").replace(/[^a-z0-9-]/g, "").slice(0, 70);
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function fail(t) { box.textContent = ""; box.appendChild(el("h1", "", L.nf)); var p = el("p", "hint", t); box.appendChild(p); var a = el("a", "btn", L.jobs); a.href = L.allu; box.appendChild(a); }
  if (!slug) { fail(L.inc); return; }
  fetch(RPC + "company_public", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_slug: slug }) })
    .then(function (r) { return r.json(); })
    .then(function (c) {
      if (!c || !c.name) { fail(L.none); return; }
      document.title = c.name + L.ttl;
      try { var rb = document.querySelector('meta[name="robots"]'); if (rb) rb.setAttribute("content", "index, follow"); } catch (e) {} /* 31 déc 2026 : la page vide reste en noindex (AdSense, contenu pauvre) */
      var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", (c.about || c.name + L.rec).slice(0, 155));
      box.textContent = "";
      var hd = el("header", "ent-hd"), lg = el("span", "co-logo co-logo-lg");
      if (c.logo) { var im = document.createElement("img"); im.src = c.logo; im.alt = "Logo " + c.name; lg.appendChild(im); } else { lg.textContent = c.name.charAt(0).toUpperCase(); lg.setAttribute("aria-hidden", "true"); }
      hd.appendChild(lg);
      var t = el("div"); t.appendChild(el("h1", "", c.name));
      if (c.verified) t.appendChild(el("p", "co-v", L.ver + (c.legal && c.legal.toLowerCase() !== c.name.toLowerCase() ? " : " + c.legal : "")));
      var meta = [c.sector, c.size, c.city].filter(Boolean).join(" · "); if (meta) t.appendChild(el("p", "ent-meta", meta));
      if (c.website) { var w = el("a", "ent-web", c.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")); w.href = c.website; w.target = "_blank"; w.rel = "noopener nofollow ugc"; t.appendChild(w); }
      hd.appendChild(t); box.appendChild(hd);
      if (c.about) { var ab = el("section", "lt-card sp-sec"); ab.appendChild(el("h2", "", L.pres)); ab.appendChild(el("p", "ent-about", c.about)); box.appendChild(ab); }
      var of = el("section", "ent-off"); of.appendChild(el("h2", "", L.open(c.offers.length)));
      if (!c.offers.length) of.appendChild(el("p", "hint", L.noj));
      var l = el("div", "hs-list");
      c.offers.forEach(function (o) {
        var a = el("a", "hs-card hs-own"); a.href = L.job + o.id;
        a.appendChild(el("span", "hs-src", L.own)); a.appendChild(el("strong", "hs-ti", o.title)); a.appendChild(el("span", "hs-co", o.city || ""));
        if (o.contract) { var tg = el("span", "hs-tags"); tg.appendChild(el("span", "", o.contract)); a.appendChild(tg); }
        l.appendChild(a);
      });
      of.appendChild(l); box.appendChild(of);
      var cta = el("p", "hs-btns"); var b1 = el("a", "btn", L.cv); b1.href = L.cvu; var b2 = el("a", "btn btn-ghost", L.all); b2.href = L.allu; cta.appendChild(b1); cta.appendChild(b2); box.appendChild(cta);
      try { window.CVSTAT && window.CVSTAT("ent_vu"); } catch (e) {}
    }, function () { fail(L.err); });
})();
