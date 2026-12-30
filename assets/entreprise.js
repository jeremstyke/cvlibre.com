/* 31 déc 2026 (Jeremy) : page publique d'une entreprise (fiche + offres en cours), /entreprise/?e=<slug> */
(function () {
  "use strict";
  var KEY = "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr", RPC = "https://zltqrnflowxkycrjmhbx.supabase.co/rest/v1/rpc/";
  var box = document.getElementById("ent"), slug = (new URLSearchParams(location.search).get("e") || "").replace(/[^a-z0-9-]/g, "").slice(0, 70);
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function fail(t) { box.textContent = ""; box.appendChild(el("h1", "", "Entreprise introuvable")); var p = el("p", "hint", t); box.appendChild(p); var a = el("a", "btn", "Voir les offres d'emploi"); a.href = "/offres-emploi/"; box.appendChild(a); }
  if (!slug) { fail("Le lien de cette page est incomplet."); return; }
  fetch(RPC + "company_public", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_slug: slug }) })
    .then(function (r) { return r.json(); })
    .then(function (c) {
      if (!c || !c.name) { fail("Cette entreprise n'a pas (ou plus) de page sur CVLibre."); return; }
      document.title = c.name + " : offres d'emploi | CVLibre";
      var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", (c.about || c.name + " recrute sur CVLibre.").slice(0, 155));
      box.textContent = "";
      var hd = el("header", "ent-hd"), lg = el("span", "co-logo co-logo-lg");
      if (c.logo) { var im = document.createElement("img"); im.src = c.logo; im.alt = "Logo " + c.name; lg.appendChild(im); } else { lg.textContent = c.name.charAt(0).toUpperCase(); lg.setAttribute("aria-hidden", "true"); }
      hd.appendChild(lg);
      var t = el("div"); t.appendChild(el("h1", "", c.name));
      if (c.verified) t.appendChild(el("p", "co-v", "✅ Entreprise vérifiée" + (c.legal && c.legal.toLowerCase() !== c.name.toLowerCase() ? " : " + c.legal : "")));
      var meta = [c.sector, c.size, c.city].filter(Boolean).join(" · "); if (meta) t.appendChild(el("p", "ent-meta", meta));
      if (c.website) { var w = el("a", "ent-web", c.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")); w.href = c.website; w.target = "_blank"; w.rel = "noopener nofollow ugc"; t.appendChild(w); }
      hd.appendChild(t); box.appendChild(hd);
      if (c.about) { var ab = el("section", "lt-card sp-sec"); ab.appendChild(el("h2", "", "Présentation")); ab.appendChild(el("p", "ent-about", c.about)); box.appendChild(ab); }
      var of = el("section", "ent-off"); of.appendChild(el("h2", "", c.offers.length ? c.offers.length + " offre" + (c.offers.length > 1 ? "s" : "") + " en cours" : "Aucune offre en cours"));
      if (!c.offers.length) of.appendChild(el("p", "hint", "Cette entreprise n'a pas d'offre en ligne pour le moment. Préparez votre CV pour être prêt à la prochaine."));
      var l = el("div", "hs-list");
      c.offers.forEach(function (o) {
        var a = el("a", "hs-card hs-own"); a.href = "/offres-emploi/offre/?id=" + o.id;
        a.appendChild(el("span", "hs-src", "Publiée sur CVLibre")); a.appendChild(el("strong", "hs-ti", o.title)); a.appendChild(el("span", "hs-co", o.city || ""));
        if (o.contract) { var tg = el("span", "hs-tags"); tg.appendChild(el("span", "", o.contract)); a.appendChild(tg); }
        l.appendChild(a);
      });
      of.appendChild(l); box.appendChild(of);
      var cta = el("p", "hs-btns"); var b1 = el("a", "btn", "Créer mon CV gratuitement"); b1.href = "/creer-un-cv/"; var b2 = el("a", "btn btn-ghost", "Toutes les offres d'emploi"); b2.href = "/offres-emploi/"; cta.appendChild(b1); cta.appendChild(b2); box.appendChild(cta);
      try { window.CVSTAT && window.CVSTAT("ent_vu"); } catch (e) {}
    }, function () { fail("La page ne se charge pas pour le moment. Réessayez dans un instant."); });
})();
