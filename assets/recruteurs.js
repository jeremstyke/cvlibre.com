/* Espace recruteurs : publier une offre (gratuit), suivre sa validation, la modifier ou la retirer. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var A = window.CVAUTH;
  if (!A) { $("#rc-out").hidden = false; return; }
  var F = { company: "#rc-company", siret: "#rc-siret", title: "#rc-title", city: "#rc-city", contract: "#rc-contract", hours: "#rc-hours", salary: "#rc-salary", contact_name: "#rc-contact", description: "#rc-desc", apply_url: "#rc-url", apply_email: "#rc-email" };
  var msg = $("#rc-msg"), editId = null, first = true;
  var ST = { pending: "En cours de vérification", approved: "En ligne", rejected: "Refusée", closed: "Retirée" };
  function stat(e) { try { window.CVSTAT && window.CVSTAT(e); } catch (er) {} }
  function val(k) { return $(F[k]).value.trim(); }
  function reset() {
    editId = null; Object.keys(F).forEach(function (k) { if (k !== "contract") $(F[k]).value = ""; });
    $("#rc-contract").value = "CDI"; $("#rc-legal").checked = false;
    $("#rc-form-title").textContent = "Publier une offre"; $("#rc-send").textContent = "Envoyer pour vérification"; $("#rc-cancel").hidden = true;
  }
  $("#rc-cancel").addEventListener("click", function () { reset(); msg.textContent = ""; });
  $("#rc-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = {}; Object.keys(F).forEach(function (k) { d[k] = val(k) || null; });
    d.siret = d.siret ? d.siret.replace(/\s/g, "") : null;
    if (!d.company || !d.title || !d.city || !d.description) { msg.textContent = "Remplissez l'entreprise, l'intitulé, la ville et la description."; return; }
    if (d.description.length < 80) { msg.textContent = "La description est trop courte : décrivez les missions et le profil recherché (80 caractères minimum)."; return; }
    /* 30 déc 2026 : lien et e-mail facultatifs, les candidats peuvent postuler directement sur CVLibre */
    if (d.apply_url && !/^https?:\/\//.test(d.apply_url)) { msg.textContent = "Le lien pour postuler doit commencer par https://"; return; }
    if (d.siret && !/^\d{14}$/.test(d.siret)) { msg.textContent = "Le SIRET doit contenir 14 chiffres."; return; }
    if (!$("#rc-legal").checked) { msg.textContent = "Cochez la case de certification pour envoyer l'offre."; return; }
    var b = $("#rc-send"); b.disabled = true; msg.textContent = "Envoi...";
    var u = A.user(), q = editId ? A.sb.from("job_posts").update(Object.assign({ status: "pending" }, d)).eq("id", editId) : A.sb.from("job_posts").insert(Object.assign({ user_id: u.id }, d));
    q.then(function (r) {
      b.disabled = false;
      if (r.error) { msg.textContent = /trop d'offres/.test(r.error.message || "") ? "Vous avez publié beaucoup d'offres aujourd'hui. Réessayez demain." : "L'envoi a échoué. Vérifiez les champs et réessayez."; return; }
      stat(editId ? "rc_edit" : "rc_post");
      msg.textContent = "Merci ! Votre offre est en cours de vérification. Elle sera en ligne dès qu'elle aura été validée.";
      reset(); load(); tab("offers"); msg.textContent = ""; showDone();
    });
  });
  function showDone() {
    var p = document.createElement("p"); p.className = "db-done"; p.setAttribute("role", "status");
    p.textContent = "Merci ! Votre offre est en cours de vérification. Elle sera en ligne dès qu'elle aura été validée, en général dans la journée.";
    var l = $("#p-offers"); l.insertBefore(p, l.firstChild); setTimeout(function () { p.remove(); }, 12000);
  }
  function load() {
    var box = $("#rc-list"); box.textContent = "";
    A.sb.from("job_posts").select("*, job_post_stats(views, clicks)").eq("user_id", A.user().id).order("created_at", { ascending: false }).then(function (r) {
      if (r.error) { box.appendChild(Object.assign(document.createElement("p"), { className: "hint", textContent: "Chargement impossible pour le moment." })); return; }
      kpi(r.data);
      if (first) { first = false; tab(r.data.length && location.hash !== "#rc-start" ? "offers" : "new"); }
      if (!r.data.length) { box.appendChild(Object.assign(document.createElement("p"), { className: "hint", textContent: "Aucune offre pour l'instant. Publiez votre première offre, c'est gratuit." })); return; }
      r.data.forEach(function (o) {
        var expired = o.status === "approved" && o.expires_at && new Date(o.expires_at) < new Date();
        var d = document.createElement("div"); d.className = "sp-row";
        var t = document.createElement("div"); t.className = "sp-t";
        var a = document.createElement("strong"); a.textContent = o.title + " · " + o.city;
        var s = document.createElement("span"); s.className = "rc-st rc-st-" + (expired ? "closed" : o.status);
        s.textContent = (expired ? "Expirée" : ST[o.status] || o.status) + (o.status === "approved" && !expired ? " jusqu'au " + new Date(o.expires_at).toLocaleDateString("fr-FR") : "") + (o.status === "rejected" && o.reject_reason ? " : " + o.reject_reason : "");
        t.appendChild(a); t.appendChild(s);
        var js = o.job_post_stats; js = Array.isArray(js) ? js[0] : js;
        if (o.approved_at || js) {
          var v = (js && js.views) || 0, k = (js && js.clicks) || 0;
          var n = document.createElement("span"); n.className = "rc-stats";
          n.textContent = "👁 Vue " + v + " fois · 👆 " + k + " clic" + (k > 1 ? "s" : "") + " sur Postuler";
          t.appendChild(n);
        }
        var acts = document.createElement("div"); acts.className = "rc-acts";
        var ed = document.createElement("button"); ed.type = "button"; ed.className = "btn btn-ghost btn-sm"; ed.textContent = o.status === "closed" || expired ? "Republier" : "Modifier";
        ed.addEventListener("click", function () {
          editId = o.id; Object.keys(F).forEach(function (k) { $(F[k]).value = o[k] || (k === "contract" ? "CDI" : ""); });
          $("#rc-legal").checked = false; $("#rc-form-title").textContent = "Modifier l'offre"; $("#rc-send").textContent = "Envoyer la modification";
          $("#rc-cancel").hidden = false; msg.textContent = "Après modification, l'offre repasse en vérification avant d'être de nouveau en ligne.";
          tab("new"); $("#rc-form").scrollIntoView({ behavior: "smooth", block: "start" });
        });
        acts.appendChild(ed);
        var cb = document.createElement("button"); cb.type = "button"; cb.className = "btn btn-sm"; cb.textContent = "Candidatures"; acts.appendChild(cb);
        var cbox = document.createElement("div"); cbox.className = "rc-cands"; cbox.hidden = true; cbox.style.cssText = "flex-basis:100%;margin-top:8px";
        cb.addEventListener("click", function () { cbox.hidden = !cbox.hidden; if (!cbox.hidden) cands(o, cbox, cb); });
        A.sb.from("job_applications").select("id", { count: "exact", head: true }).eq("job_post_id", o.id).then(function (x) { if (!x.error && typeof x.count === "number") cb.textContent = "Candidatures (" + x.count + ")"; });
        if (o.status !== "closed") {
          var cl = document.createElement("button"); cl.type = "button"; cl.className = "btn btn-ghost btn-sm"; cl.textContent = "Retirer";
          cl.addEventListener("click", function () {
            if (cl.dataset.arm !== "1") { cl.dataset.arm = "1"; cl.textContent = "Confirmer"; setTimeout(function () { cl.dataset.arm = ""; cl.textContent = "Retirer"; }, 4000); return; }
            A.sb.from("job_posts").update({ status: "closed" }).eq("id", o.id).then(function (x) { if (!x.error) load(); else cl.textContent = "Échec"; });
          });
          acts.appendChild(cl);
        }
        d.style.flexWrap = "wrap"; d.appendChild(t); d.appendChild(acts); d.appendChild(cbox); box.appendChild(d);
      });
    });
  }
  /* 30 déc 2026 (Jeremy) : les candidatures reçues sur CVLibre pour chaque offre (CV, coordonnées, message) */
  var CST = { nouvelle: "Nouvelle", vue: "Vue", retenue: "Retenue", refusee: "Refusée" };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function cvHtml(c) {
    if (!c) return "<p class='hint'>CV non fourni.</p>";
    var h = "<div style='background:#fff;border:1px solid #cfd6e2;border-radius:10px;padding:12px;margin:8px 0'>";
    h += "<b>" + esc(c.name) + "</b>" + (c.title ? " · " + esc(c.title) : "") + "<br><span class='hint'>" + esc([c.city, c.email, c.phone, c.link].filter(Boolean).join(" · ")) + "</span>";
    if (c.summary) h += "<p style='margin:8px 0'>" + esc(c.summary) + "</p>";
    if ((c.exp || []).some(function (e) { return e && (e.role || e.company); })) { h += "<p style='margin:8px 0 2px'><b>Expériences</b></p>"; (c.exp || []).forEach(function (e) { if (!e || !(e.role || e.company)) return; h += "<p style='margin:0 0 6px'>" + esc(e.role) + (e.company ? " · " + esc(e.company) : "") + (e.from || e.to ? " <span class='hint'>(" + esc([e.from, e.to].filter(Boolean).join(" - ")) + ")</span>" : "") + (e.desc ? "<br><span style='white-space:pre-line'>" + esc(e.desc) + "</span>" : "") + "</p>"; }); }
    if ((c.edu || []).some(function (e) { return e && (e.degree || e.school); })) { h += "<p style='margin:8px 0 2px'><b>Formation</b></p>"; (c.edu || []).forEach(function (e) { if (!e || !(e.degree || e.school)) return; h += "<p style='margin:0 0 4px'>" + esc(e.degree) + (e.school ? " · " + esc(e.school) : "") + (e.to ? " <span class='hint'>(" + esc(e.to) + ")</span>" : "") + "</p>"; }); }
    if (c.skills) h += "<p style='margin:8px 0 2px'><b>Compétences</b></p><p style='margin:0'>" + esc(c.skills) + "</p>";
    if ((c.langs || []).some(function (l) { return l && l.name; })) h += "<p style='margin:8px 0 2px'><b>Langues</b></p><p style='margin:0'>" + (c.langs || []).filter(function (l) { return l && l.name; }).map(function (l) { return esc(l.name) + (l.level ? " (" + esc(l.level) + ")" : ""); }).join(", ") + "</p>";
    return h + "</div>";
  }
  function appRow(a, o, withJob) {
        var c = document.createElement("details"); c.className = "rc-app";
        c.innerHTML = "<summary style='cursor:pointer'><b>" + esc(a.name) + "</b>" + (withJob ? " · " + esc(o.title) : "") + " · " + new Date(a.created_at).toLocaleDateString("fr-FR") + " · <span class='st'>" + esc(CST[a.status] || a.status) + "</span></summary>" +
          "<p style='margin:8px 0'>✉️ <a href='mailto:" + esc(a.email) + "?subject=" + encodeURIComponent("Votre candidature : " + o.title) + "'>" + esc(a.email) + "</a>" + (a.phone ? " · 📞 <a href='tel:" + esc(a.phone.replace(/\s/g, "")) + "'>" + esc(a.phone) + "</a>" : "") + "</p>" +
          (a.message ? "<p style='margin:8px 0;white-space:pre-line'>" + esc(a.message) + "</p>" : "") + cvHtml(a.cv) +
          "<div class='rc-acts'><select aria-label='Statut de la candidature'>" + Object.keys(CST).map(function (k) { return "<option value='" + k + "'" + (k === a.status ? " selected" : "") + ">" + CST[k] + "</option>"; }).join("") + "</select>" +
          "<button type='button' class='link-btn' data-del>Supprimer</button></div>";
        c.addEventListener("toggle", function () { if (c.open && a.status === "nouvelle") { a.status = "vue"; A.sb.from("job_applications").update({ status: "vue" }).eq("id", a.id).then(function () {}); c.querySelector(".st").textContent = CST.vue; c.querySelector("select").value = "vue"; } });
        c.querySelector("select").onchange = function () { var v = this.value; A.sb.from("job_applications").update({ status: v }).eq("id", a.id).then(function (x) { if (!x.error) { a.status = v; c.querySelector(".st").textContent = CST[v]; } }); };
        var del = c.querySelector("[data-del]");
        del.onclick = function () { if (del.dataset.arm !== "1") { del.dataset.arm = "1"; del.textContent = "Confirmer la suppression"; return; } A.sb.from("job_applications").delete().eq("id", a.id).then(function (x) { if (!x.error) { c.remove(); } }); };
        return c;
  }
  function cands(o, box, btn) {
    box.innerHTML = "<p class='hint'>Chargement des candidatures...</p>";
    A.sb.from("job_applications").select("*").eq("job_post_id", o.id).order("created_at", { ascending: false }).then(function (r) {
      if (r.error) { box.innerHTML = "<p class='hint'>Chargement impossible pour le moment.</p>"; return; }
      if (!r.data.length) { box.innerHTML = "<p class='hint'>Aucune candidature pour l'instant. Les candidats postulent avec leur CV CVLibre depuis la page de l'offre.</p>"; return; }
      box.innerHTML = "";
      r.data.forEach(function (a) { box.appendChild(appRow(a, o)); });
      btn.textContent = "Candidatures (" + r.data.length + ")";
    });
  }
  /* 31 déc 2026 (Jeremy) : tableau de bord façon grands sites (onglets, chiffres, toutes les candidatures) */
  var TABS = ["offers", "cands", "new"];
  function tab(k) {
    TABS.forEach(function (t) { $("#t-" + t).setAttribute("aria-selected", String(t === k)); $("#p-" + t).hidden = t !== k; });
    if (k === "cands") all();
  }
  TABS.forEach(function (t) { $("#t-" + t).addEventListener("click", function () { tab(t); }); });
  [].forEach.call(document.querySelectorAll("[data-go]"), function (b) { b.addEventListener("click", function () { reset(); msg.textContent = ""; tab("new"); }); });
  window.addEventListener("hashchange", function () { if (location.hash === "#rc-start" && A.user()) tab("new"); });
  function all() {
    var box = $("#rc-all"), f = $("#rc-fst").value; box.innerHTML = "<p class='hint'>Chargement des candidatures...</p>";
    var q = A.sb.from("job_applications").select("*, job_posts!inner(id, title, city, user_id)").eq("job_posts.user_id", A.user().id).order("created_at", { ascending: false });
    if (f) q = q.eq("status", f);
    q.then(function (r) {
      if (r.error) { box.innerHTML = "<p class='hint'>Chargement impossible pour le moment.</p>"; return; }
      if (!r.data.length) { box.innerHTML = "<p class='hint'>" + (f ? "Aucune candidature avec ce statut." : "Aucune candidature pour l'instant. Les candidats postulent avec leur CV CVLibre depuis la page de votre offre.") + "</p>"; return; }
      box.innerHTML = ""; r.data.forEach(function (a) { box.appendChild(appRow(a, a.job_posts, true)); });
    });
  }
  $("#rc-fst").addEventListener("change", all);
  function kpi(posts) {
    var now = new Date();
    $("#k-on").textContent = posts.filter(function (o) { return o.status === "approved" && (!o.expires_at || new Date(o.expires_at) > now); }).length;
    $("#k-pend").textContent = posts.filter(function (o) { return o.status === "pending"; }).length;
    var ids = posts.map(function (o) { return o.id; });
    if (!ids.length) { $("#k-cand").textContent = "0"; $("#k-new").textContent = "0"; return; }
    A.sb.from("job_applications").select("status").in("job_post_id", ids).then(function (r) {
      if (r.error) return; $("#k-cand").textContent = r.data.length;
      var n = r.data.filter(function (a) { return a.status === "nouvelle"; }).length; $("#k-new").textContent = n;
      var t = $("#t-cands"); t.textContent = "Candidatures" + (n ? " (" + n + ")" : "");
    });
  }
  $("#rc-login").addEventListener("click", function () { A.open(); });
  A.on(function (user) {
    $("#rc-out").hidden = !!user; $("#rc-in").hidden = !user; document.body.classList.toggle("rc-on", !!user);
    if (!user) return;
    A.close(); $("#rc-who").textContent = user.email || "";
    if (!$("#rc-email").value && user.email) $("#rc-email").placeholder = user.email;
    load();
  });
})();
