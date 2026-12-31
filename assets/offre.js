/* 14 nov 2026 (Jeremy): one page per job posted by a recruiter on CVLibre, with JobPosting data so Google can show it in its jobs box.
   Only CVLibre's own verified jobs (never Careerjet / Jooble ones). URL: <jobs page>/<offre|job|stelle>/?id=<uuid> */
(function () {
  "use strict";
  var SB = "https://zltqrnflowxkycrjmhbx.supabase.co/rest/v1/", KEY = "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr";
  var path = location.pathname.replace(/[^/]*$/, ""), seg = path.split("/")[1] || "";
  var CC = { "offres-emploi": "FR", en: "US", us: "US", ca: "CA", au: "AU", nz: "NZ", de: "DE" }[seg] || "FR";
  var lang = CC === "FR" ? "fr" : CC === "DE" ? "de" : "en";
  var list = path.replace(/[^/]+\/$/, "");
  var T = {
    fr: { badge: "Publiée sur CVLibre · offre vérifiée", apply: "Postuler", cv: "Adapter mon CV", lt: "Lettre de motivation", all: "← Toutes les offres d'emploi", gone: "Cette offre n'est plus disponible. Elle a peut-être été pourvue ou a expiré.", load: "Chargement de l'offre...", nc: "Entreprise non précisée", posted: "Publiée le ", until: " · jusqu'au ", subj: "Candidature : ", cvUrl: "/creer-un-cv/?offre=1", ltUrl: "/lettre-de-motivation/?offre=1", loc: "fr-FR" },
    en: { badge: "Posted on CVLibre · verified job", apply: "Apply", cv: "Tailor my CV", lt: "Cover letter", all: "← All jobs", gone: "This job is no longer available. It may have been filled or expired.", load: "Loading the job...", nc: "Company not specified", posted: "Posted on ", until: " · until ", subj: "Application: ", cvUrl: "cv-builder/?offre=1", ltUrl: "cover-letter/?offre=1", loc: "en-GB" },
    de: { badge: "Auf CVLibre veröffentlicht · geprüftes Angebot", apply: "Bewerben", cv: "Lebenslauf anpassen", lt: "Anschreiben", all: "← Alle Stellenangebote", gone: "Dieses Angebot ist nicht mehr verfügbar. Es wurde vielleicht besetzt oder ist abgelaufen.", load: "Angebot wird geladen...", nc: "Unternehmen nicht angegeben", posted: "Veröffentlicht am ", until: " · bis ", subj: "Bewerbung: ", cvUrl: "/de/lebenslauf-erstellen/?offre=1", ltUrl: "/de/anschreiben/?offre=1", loc: "de-DE" }
  }[lang];
  if (lang === "en") { var base = "/" + seg + "/"; var rb = CC === "US" || CC === "CA" || CC === "AU"; T.cvUrl = base + (rb ? "resume-builder/?offre=1" : "cv-builder/?offre=1"); T.ltUrl = base + "cover-letter/?offre=1"; if (rb) T.cv = "Tailor my resume"; }
  var root = document.getElementById("of"), id = new URLSearchParams(location.search).get("id") || "";
  function el(tag, cls, txt) { var d = document.createElement(tag); if (cls) d.className = cls; if (txt != null) d.textContent = txt; return d; }
  function meta(name, val, prop) { var m = document.querySelector('meta[' + (prop ? "property" : "name") + '="' + name + '"]'); if (!m) { m = document.createElement("meta"); m.setAttribute(prop ? "property" : "name", name); document.head.appendChild(m); } m.setAttribute("content", val); }
  function stat(e, x) { try { window.CVSTAT && window.CVSTAT(e, x); } catch (er) {} }
  function hit(k) { try { fetch(SB + "rpc/job_hit", { method: "POST", keepalive: true, headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_ids: [id], p_kind: k }) }).catch(function () {}); } catch (e) {} }
  function day(iso) { var t = Date.parse(iso); return t ? new Date(t).toLocaleDateString(T.loc, { day: "numeric", month: "long", year: "numeric" }) : ""; }
  function gone() {
    meta("robots", "noindex, follow");
    root.textContent = ""; root.appendChild(el("p", "hint", T.gone));
    var a = el("a", "btn", T.all.replace("← ", "")); a.href = list; root.appendChild(a);
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return gone();
  root.appendChild(el("p", "hint", T.load));
  fetch(SB + "job_posts?select=id,company,title,city,contract,hours,salary,description,apply_url,apply_email,approved_at,expires_at,country&id=eq." + id + "&country=eq." + CC + "&status=eq.approved&expires_at=gt." + encodeURIComponent(new Date().toISOString()), { headers: { apikey: KEY } })
    .then(function (r) { return r.ok ? r.json() : []; }, function () { return []; })
    .then(function (l) {
      var o = l && l[0]; if (!o) return gone();
      var url = "https://cvlibre.com" + path + "?id=" + o.id;
      document.title = o.title + (o.city ? " - " + o.city : "") + " | " + (o.company || "CVLibre");
      var desc = String(o.description || "").replace(/\s+/g, " ").slice(0, 155);
      meta("robots", "index, follow"); meta("description", desc); meta("og:title", document.title, true); meta("og:description", desc, true); meta("og:url", url, true);
      var c = document.querySelector('link[rel="canonical"]') || document.head.appendChild(Object.assign(document.createElement("link"), { rel: "canonical" })); c.href = url;
      root.textContent = "";
      var back = el("a", "of-back", T.all); back.href = list; root.appendChild(back);
      root.appendChild(el("p", "jb-badge", T.badge));
      root.appendChild(el("h1", "", o.title));
      root.appendChild(el("p", "jb-meta", [o.company || T.nc, o.city].filter(Boolean).join(" · ")));
      var tags = el("p", "jb-tags"); [o.contract, o.hours, o.salary].filter(Boolean).forEach(function (t) { tags.appendChild(el("span", "jb-tag", t)); }); if (tags.childNodes.length) root.appendChild(tags);
      var act = el("div", "jb-act");
      var ext = o.apply_url || (o.apply_email ? "mailto:" + o.apply_email + "?subject=" + encodeURIComponent(T.subj + o.title) : "");
      var ap = el("a", lang === "fr" || seg === "en" ? "btn btn-ghost" : "btn", seg === "en" ? (o.apply_url ? "Apply on the company website" : "Apply by email") : lang === "fr" ? (o.apply_url ? "Postuler sur le site de l'entreprise" : "Postuler par e-mail") : T.apply); ap.href = ext || "#"; ap.target = "_blank"; ap.rel = "noopener";
      if (!ext) ap.hidden = true;
      /* 30 déc 2026 (Jeremy) : postuler directement sur CVLibre avec son CV ; le recruteur voit la candidature dans son espace */
      if (lang === "fr") { var dir = el("button", "btn", "Postuler avec mon CV CVLibre"); dir.type = "button"; dir.addEventListener("click", function () { applyForm(o); }); act.appendChild(dir); }
      else if (seg === "en") { var dir2 = el("button", "btn", "Apply with my CVLibre resume"); dir2.type = "button"; dir2.addEventListener("click", function () { applyFormEn(o); }); act.appendChild(dir2); }
      ap.addEventListener("click", function () { hit("click"); stat("job_open", "cvl-" + o.id); if (lang === "fr") { try { window.CVLCAND && window.CVLCAND.later({ co: o.company, job: o.title, url: ap.href, lieu: o.city }); } catch (e) {} } });
      var ho = function () { try { localStorage.setItem("cvlibre.offre", JSON.stringify({ titre: o.title, entreprise: o.company, lieu: o.city, ad: (o.title + (o.company ? " - " + o.company : "") + (o.city ? " - " + o.city : "") + (o.contract ? " - " + o.contract : "") + "\n\n" + o.description).slice(0, 5000), url: ap.href, at: Date.now() })); } catch (e) {} };
      var cv = el("a", "btn btn-ghost", T.cv); cv.href = T.cvUrl; cv.addEventListener("click", function () { ho(); stat("job_tailor", "cvl-" + o.id); });
      var lt = el("a", "btn btn-ghost", T.lt); lt.href = T.ltUrl; lt.addEventListener("click", function () { ho(); stat("job_letter", "cvl-" + o.id); });
      act.appendChild(ap); act.appendChild(cv); act.appendChild(lt); root.appendChild(act);
      var d = el("div", "of-desc"); d.style.whiteSpace = "pre-line"; d.textContent = o.description || ""; root.appendChild(d);
      root.appendChild(el("p", "jb-date", T.posted + day(o.approved_at) + T.until + day(o.expires_at)));
      /* 31 déc 2026 (Jeremy) : fiche de l'entreprise (vérifiée par son SIREN) sous l'offre */
      if (lang === "fr" || seg === "en") {
        var EN = seg === "en";
        var cobox = el("section", "lt-card sp-sec of-co"); cobox.hidden = true; root.appendChild(cobox);
        fetch(SB.replace("/rest/v1/", "/rest/v1/rpc/") + "company_for_job", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_id: o.id }) })
          .then(function (r) { return r.ok ? r.json() : null; }, function () { return null; }).then(function (c) {
            if (!c || !c.name) return;
            var hd = el("div", "co-top"), lg = el("span", "co-logo");
            if (c.logo) { var im = document.createElement("img"); im.src = c.logo; im.alt = ""; lg.appendChild(im); } else lg.textContent = c.name.charAt(0).toUpperCase();
            hd.appendChild(lg); var tx = el("div"); tx.appendChild(el("h2", "", c.name));
            var mt = [c.sector, c.size, c.city].filter(Boolean).join(" · "); if (mt) tx.appendChild(el("p", "ent-meta", mt));
            if (c.verified) tx.appendChild(el("p", "co-v", EN ? "✅ Verified employer" : "✅ Entreprise vérifiée"));
            hd.appendChild(tx); cobox.appendChild(hd);
            if (c.about) cobox.appendChild(el("p", "ent-about", c.about.length > 420 ? c.about.slice(0, 420).replace(/\s+\S*$/, "") + "..." : c.about));
            if (c.slug) { var lk = el("a", "", EN ? "See the company and its jobs" : "Voir l'entreprise et ses offres"); lk.href = (EN ? "/en/company/?c=" : "/entreprise/?e=") + encodeURIComponent(c.slug); var pp = el("p"); pp.style.margin = "10px 0 0"; pp.appendChild(lk); cobox.appendChild(pp); }
            cobox.hidden = false;
          });
      }
      var act2 = el("div", "jb-act"); var up = el("a", "btn btn-ghost", lang === "fr" ? "↑ Postuler" : "↑ " + T.apply); up.href = "#of"; act2.appendChild(up); root.appendChild(act2);
      // Google Jobs (JobPosting)
      var esc = function (t) { return String(t || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
      var ct = String(o.contract || "").toLowerCase();
      var et = /cdi|permanent|unbefristet|full/.test(ct) ? "FULL_TIME" : /altern|apprenti|ausbildung|intern/.test(ct) ? "INTERN" : /cdd|intérim|interim|saison|season|temporar|contract|befristet/.test(ct) ? "TEMPORARY" : /partiel|part/.test(ct + " " + String(o.hours || "").toLowerCase()) ? "PART_TIME" : "OTHER";
      var jp = { "@context": "https://schema.org/", "@type": "JobPosting", title: o.title, description: "<p>" + esc(o.description).replace(/\n{2,}/g, "</p><p>").replace(/\n/g, "<br>") + "</p>",
        identifier: { "@type": "PropertyValue", name: "CVLibre", value: o.id }, datePosted: String(o.approved_at || "").slice(0, 10), validThrough: o.expires_at, employmentType: et,
        hiringOrganization: { "@type": "Organization", name: o.company || "CVLibre" },
        jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: o.city || "", addressCountry: CC === "GB" ? "GB" : CC } }, directApply: lang === "fr" };
      var s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(jp); document.head.appendChild(s);
      hit("view"); stat("job_page", "cvl-" + o.id);
    });
  /* --- Postuler avec mon CV CVLibre (30 déc 2026) --- */
  function applyFormEn(o) {
    var cv = null; try { cv = JSON.parse(localStorage.getItem("cvlibre.en.v1") || "null"); } catch (e) {}
    var has = cv && (cv.title || cv.summary || (cv.exp || []).some(function (x) { return x && (x.role || x.desc); }));
    var lt = null; try { lt = JSON.parse(localStorage.getItem("cvlibre.en.letter") || "null"); } catch (e) {}
    var letter = lt && lt.body && String(lt.job || "").trim().toLowerCase() === String(o.title || "").trim().toLowerCase() ? lt.body : "";
    var d = document.getElementById("ap-dlg"); if (d) d.remove();
    d = document.createElement("dialog"); d.id = "ap-dlg"; d.className = "pass-dlg";
    d.style.cssText = "max-width:560px;width:calc(100% - 24px);border:0;border-radius:16px;padding:20px";
    var e2 = function (t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    d.innerHTML = '<form method="dialog" style="margin:0"><h2 style="margin:0 0 6px">Apply: ' + e2(o.title) + '</h2><p class="hint" style="margin:0 0 12px">' + e2(o.company || "") + (o.city ? " · " + e2(o.city) : "") + "</p>" +
      (has ? '<p style="margin:0 0 12px;padding:10px 12px;border-radius:10px;background:#eef2fb">📄 Your CVLibre resume will be sent: <b>' + e2(cv.title || "Resume") + '</b>. <a href="/en/resume-builder/?offre=1">Edit it first</a></p>'
           : '<p style="margin:0 0 12px;padding:10px 12px;border-radius:10px;background:#fdf0dc">You don\'t have a resume on this device yet. <a href="/en/resume-builder/?offre=1">Build my resume</a> (a few minutes, free), then come back to this job.</p>') +
      '<div class="fld"><label for="ap-n">Full name *</label><input id="ap-n" maxlength="120" autocomplete="name" value="' + e2(cv && cv.name) + '"></div>' +
      '<div class="fld"><label for="ap-e">E-mail *</label><input id="ap-e" type="email" maxlength="200" autocomplete="email" value="' + e2(cv && cv.email) + '"></div>' +
      '<div class="fld"><label for="ap-p">Phone</label><input id="ap-p" type="tel" maxlength="40" autocomplete="tel" value="' + e2(cv && cv.phone) + '"></div>' +
      '<div class="fld"><label for="ap-m">Your message or cover letter</label><textarea id="ap-m" rows="6" maxlength="6000" placeholder="A few lines to introduce yourself to the employer.">' + e2(letter) + '</textarea></div>' +
      '<label class="rc-ok"><input type="checkbox" id="ap-ok"><span>I agree that my resume, contact details and message are sent to ' + e2(o.company || "this employer") + ' for this application (see the <a href="/en/privacy/" target="_blank">privacy policy</a>).</span></label>' +
      '<p style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0"><button type="button" class="btn" id="ap-go"' + (has ? "" : " disabled") + '>Send my application</button><button type="button" class="btn btn-ghost" id="ap-x">Cancel</button></p><p class="hint" id="ap-msg" role="status" aria-live="polite"></p></form>';
    document.body.appendChild(d); try { d.showModal(); } catch (e) { d.setAttribute("open", ""); }
    var $ = function (s) { return d.querySelector(s); }, msg = $("#ap-msg");
    $("#ap-x").onclick = function () { d.close(); d.remove(); };
    $("#ap-go").onclick = function () {
      var nm = $("#ap-n").value.trim(), em = $("#ap-e").value.trim();
      if (nm.length < 2) { msg.textContent = "Enter your full name."; $("#ap-n").focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)) { msg.textContent = "Enter a valid email so the employer can reply."; $("#ap-e").focus(); return; }
      if (!$("#ap-ok").checked) { msg.textContent = "Tick the box to agree to send your application."; return; }
      var c = {}; ["name", "title", "email", "phone", "city", "link", "summary", "skills", "hobbies", "exp", "edu", "langs"].forEach(function (k) { if (cv && cv[k]) c[k] = cv[k]; });
      var b = this; b.disabled = true; b.textContent = "Sending...";
      fetch(SB + "rpc/job_apply", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_job: o.id, p_name: nm, p_email: em, p_phone: $("#ap-p").value.trim() || null, p_message: $("#ap-m").value.trim() || null, p_cv: c }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.ok) {
            stat("job_apply", "cvl-" + o.id); hit("click");
            try { window.CVLCAND && window.CVLCAND.later; var a = JSON.parse(localStorage.getItem("cvl_cand_en") || "[]"); if (!a.some(function (x) { return x && x.url === location.href && !x.del; })) { var dt = new Date(); a.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), co: (o.company || "Company").slice(0, 120), job: (o.title || "").slice(0, 160), date: dt.getFullYear() + "-" + ("0" + (dt.getMonth() + 1)).slice(-2) + "-" + ("0" + dt.getDate()).slice(-2), delay: 7, url: location.href, note: "Applied on CVLibre", st: "envoyee", u: Date.now() }); localStorage.setItem("cvl_cand_en", JSON.stringify(a)); } } catch (e) {}
            $("form").innerHTML = '<h2 style="margin:0 0 8px">✅ Application sent</h2><p>' + (j.deja ? "You had already applied to this job: the employer has your application." : "The employer sees it in their CVLibre space and will reply by email or phone.") + ' It has been added to your <a href="/en/application-tracker/">application tracker</a>.</p><p><button type="button" class="btn" id="ap-end">Close</button></p>';
            $("#ap-end").onclick = function () { d.close(); d.remove(); };
          } else {
            b.disabled = false; b.textContent = "Send my application";
            msg.textContent = { offre: "This job is no longer available.", email: "This email does not look valid.", nom: "Enter your full name.", cv: "Your resume is too long to send.", limite: "You have sent many applications today. Try again tomorrow." }[j && j.raison] || "L'envoi n'a pas marché. Réessayez.";
          }
        }).catch(function () { b.disabled = false; b.textContent = "Send my application"; msg.textContent = "No connection, try again."; });
    };
  }  function applyForm(o) {
    var cv = null; try { cv = JSON.parse(localStorage.getItem("cvlibre.v1") || "null"); } catch (e) {}
    var has = cv && (cv.title || cv.summary || (cv.exp || []).some(function (x) { return x && (x.role || x.desc); }));
    var lt = null; try { lt = JSON.parse(localStorage.getItem("cvlibre.letter") || "null"); } catch (e) {}
    var letter = lt && lt.body && String(lt.job || "").trim().toLowerCase() === String(o.title || "").trim().toLowerCase() ? lt.body : "";
    var d = document.getElementById("ap-dlg"); if (d) d.remove();
    d = document.createElement("dialog"); d.id = "ap-dlg"; d.className = "pass-dlg";
    d.style.cssText = "max-width:560px;width:calc(100% - 24px);border:0;border-radius:16px;padding:20px";
    var e2 = function (t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    d.innerHTML = '<form method="dialog" style="margin:0"><h2 style="margin:0 0 6px">Postuler : ' + e2(o.title) + '</h2><p class="hint" style="margin:0 0 12px">' + e2(o.company || "") + (o.city ? " · " + e2(o.city) : "") + "</p>" +
      (has ? '<p style="margin:0 0 12px;padding:10px 12px;border-radius:10px;background:#eef2fb">📄 Votre CV CVLibre sera envoyé : <b>' + e2(cv.title || "CV") + '</b>. <a href="/creer-un-cv/?offre=1">Le modifier d\'abord</a></p>'
           : '<p style="margin:0 0 12px;padding:10px 12px;border-radius:10px;background:#fdf0dc">Vous n\'avez pas encore de CV sur cet appareil. <a href="/creer-un-cv/?offre=1">Créer mon CV</a> (quelques minutes, gratuit), puis revenez sur cette offre.</p>') +
      '<div class="fld"><label for="ap-n">Prénom et nom *</label><input id="ap-n" maxlength="120" autocomplete="name" value="' + e2(cv && cv.name) + '"></div>' +
      '<div class="fld"><label for="ap-e">E-mail *</label><input id="ap-e" type="email" maxlength="200" autocomplete="email" value="' + e2(cv && cv.email) + '"></div>' +
      '<div class="fld"><label for="ap-p">Téléphone</label><input id="ap-p" type="tel" maxlength="40" autocomplete="tel" value="' + e2(cv && cv.phone) + '"></div>' +
      '<div class="fld"><label for="ap-m">Votre message ou lettre de motivation</label><textarea id="ap-m" rows="6" maxlength="6000" placeholder="Quelques lignes pour vous présenter au recruteur.">' + e2(letter) + '</textarea></div>' +
      '<label class="rc-ok"><input type="checkbox" id="ap-ok"><span>J\'accepte que mon CV, mes coordonnées et mon message soient transmis à ' + e2(o.company || "ce recruteur") + ' pour cette candidature (voir la <a href="/confidentialite/" target="_blank">confidentialité</a>).</span></label>' +
      '<p style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0"><button type="button" class="btn" id="ap-go"' + (has ? "" : " disabled") + '>Envoyer ma candidature</button><button type="button" class="btn btn-ghost" id="ap-x">Annuler</button></p><p class="hint" id="ap-msg" role="status" aria-live="polite"></p></form>';
    document.body.appendChild(d); try { d.showModal(); } catch (e) { d.setAttribute("open", ""); }
    var $ = function (s) { return d.querySelector(s); }, msg = $("#ap-msg");
    $("#ap-x").onclick = function () { d.close(); d.remove(); };
    $("#ap-go").onclick = function () {
      var nm = $("#ap-n").value.trim(), em = $("#ap-e").value.trim();
      if (nm.length < 2) { msg.textContent = "Indiquez votre prénom et votre nom."; $("#ap-n").focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)) { msg.textContent = "Indiquez un e-mail valide pour que le recruteur puisse vous répondre."; $("#ap-e").focus(); return; }
      if (!$("#ap-ok").checked) { msg.textContent = "Cochez la case pour accepter l'envoi de votre candidature."; return; }
      var c = {}; ["name", "title", "email", "phone", "city", "link", "summary", "skills", "hobbies", "exp", "edu", "langs"].forEach(function (k) { if (cv && cv[k]) c[k] = cv[k]; });
      var b = this; b.disabled = true; b.textContent = "Envoi...";
      fetch(SB + "rpc/job_apply", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_job: o.id, p_name: nm, p_email: em, p_phone: $("#ap-p").value.trim() || null, p_message: $("#ap-m").value.trim() || null, p_cv: c }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.ok) {
            stat("job_apply", "cvl-" + o.id); hit("click");
            try { window.CVLCAND && window.CVLCAND.later; var a = JSON.parse(localStorage.getItem("cvl_cand") || "[]"); if (!a.some(function (x) { return x && x.url === location.href && !x.del; })) { var dt = new Date(); a.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), co: (o.company || "Entreprise").slice(0, 120), job: (o.title || "").slice(0, 160), date: dt.getFullYear() + "-" + ("0" + (dt.getMonth() + 1)).slice(-2) + "-" + ("0" + dt.getDate()).slice(-2), delay: 7, url: location.href, note: "Candidature envoyée sur CVLibre", st: "envoyee", u: Date.now() }); localStorage.setItem("cvl_cand", JSON.stringify(a)); } } catch (e) {}
            $("form").innerHTML = '<h2 style="margin:0 0 8px">✅ Candidature envoyée</h2><p>' + (j.deja ? "Vous aviez déjà postulé à cette offre : votre candidature est bien chez le recruteur." : "Le recruteur la retrouve dans son espace CVLibre et vous répondra par e-mail ou par téléphone.") + ' Elle est ajoutée à <a href="/candidatures/">Mes candidatures</a>.</p><p><button type="button" class="btn" id="ap-end">Fermer</button></p>';
            $("#ap-end").onclick = function () { d.close(); d.remove(); };
          } else {
            b.disabled = false; b.textContent = "Envoyer ma candidature";
            msg.textContent = { offre: "Cette offre n'est plus disponible.", email: "Cet e-mail ne semble pas valide.", nom: "Indiquez votre prénom et votre nom.", cv: "Votre CV est trop long pour être envoyé.", limite: "Vous avez envoyé beaucoup de candidatures aujourd'hui. Réessayez demain." }[j && j.raison] || "L'envoi n'a pas marché. Réessayez.";
          }
        }).catch(function () { b.disabled = false; b.textContent = "Envoyer ma candidature"; msg.textContent = "Pas de connexion, réessayez."; });
    };
  }
})();
