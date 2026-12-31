/* 31 déc 2026 (Jeremy) : alerte emploi par e-mail sur les pages d'offres. 1 e-mail par jour au maximum, confirmation par e-mail, désabonnement en un clic. */
(function () {
  "use strict";
  var EN = /^\/en\//.test(location.pathname), box = document.getElementById("am-box"); if (!box) return;
  var FN = "https://zltqrnflowxkycrjmhbx.supabase.co/functions/v1/cvlibre-alertes";
  var T = EN ? { t: "🔔 Get these jobs by email", s: "At most one email a day, only when there are new jobs. Unsubscribe in one click.", ph: "Your email", go: "Create my alert", need: "Search for a job title or a city first.", bad: "Enter a valid email.", ok: "Almost done: check your inbox and click the link to turn on your alert.", deja: "This alert is already on.", max: "You already have 5 alerts with this email.", limit: "Too many requests today. Try again tomorrow.", err: "Something went wrong. Try again.", for: "Alert for: " }
    : { t: "🔔 Recevoir ces offres par e-mail", s: "Un e-mail par jour au maximum, seulement s'il y a de nouvelles offres. Désabonnement en un clic.", ph: "Votre e-mail", go: "Créer mon alerte", need: "Lancez d'abord une recherche (métier ou ville).", bad: "Indiquez un e-mail valide.", ok: "Presque fini : ouvrez l'e-mail que nous venons d'envoyer et cliquez sur le lien pour activer votre alerte.", deja: "Cette alerte est déjà activée.", max: "Vous avez déjà 5 alertes avec cet e-mail.", limit: "Trop de demandes aujourd'hui. Réessayez demain.", err: "Un problème est survenu. Réessayez.", for: "Alerte pour : " };
  box.innerHTML = '<h2 class="am-t"></h2><p class="am-s"></p><p class="am-for hint"></p><form class="am-f" novalidate><label class="sr" for="am-e"></label><input id="am-e" type="email" autocomplete="email" maxlength="200"><button class="btn" type="submit"></button></form><p class="hint am-m" role="status" aria-live="polite"></p>';
  box.querySelector(".am-t").textContent = T.t; box.querySelector(".am-s").textContent = T.s; box.querySelector("label").textContent = T.ph;
  var inp = box.querySelector("input"), btn = box.querySelector("button"), msg = box.querySelector(".am-m"), fr = box.querySelector(".am-for");
  inp.placeholder = T.ph; btn.textContent = T.go;
  function cur() { var q = (document.getElementById("jb-q") || {}).value || "", v = (document.getElementById("jb-ville") || {}).value || ""; return { q: q.trim(), ville: v.trim() }; }
  function maj() { var c = cur(); fr.textContent = c.q || c.ville ? T.for + [c.q, c.ville].filter(Boolean).join(EN ? " near " : " à ") : ""; }
  ["jb-q", "jb-ville"].forEach(function (id) { var e = document.getElementById(id); if (e) e.addEventListener("input", maj); });
  var f = document.getElementById("jb-form"); if (f) f.addEventListener("submit", function () { setTimeout(maj, 0); });
  maj();
  box.querySelector("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var c = cur(), em = inp.value.trim();
    if (!c.q && !c.ville) { msg.textContent = T.need; return; }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)) { msg.textContent = T.bad; inp.focus(); return; }
    btn.disabled = true; msg.textContent = "...";
    fetch(FN, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "add", email: em, q: c.q, ville: c.ville, lang: EN ? "en" : "fr" }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        btn.disabled = false;
        msg.textContent = j && j.ok ? (j.deja ? T.deja : T.ok) : (T[j && j.error] || T.err);
        if (j && j.ok) { try { window.CVSTAT && window.CVSTAT("alerte_mail", EN ? "en" : "fr"); } catch (er) {} }
      }, function () { btn.disabled = false; msg.textContent = T.err; });
  });
})();
