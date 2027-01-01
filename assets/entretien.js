/* 31 déc 2026 (Jeremy) : « Entraînez-vous pour l'entretien ». L'IA pose 6 questions pour le poste visé,
   la personne répond (au clavier ou à voix haute), l'IA donne une note, ce qui va, ce qu'il faut améliorer et un exemple.
   Français sur /entrainement-entretien/, anglais sur /en/interview-practice/. Rien n'est gardé sur le serveur. */
(function () {
  "use strict";
  var EN = /^\/en\//.test(location.pathname);
  var API = "https://cvlibre-ai-production.up.railway.app/interview";
  var T = EN ? {
    cv: "cvlibre.en.v1", offre: "cvlibre.offre", lang: "en-US",
    needJob: "Enter the job you are preparing for.", loading: "Preparing your interview...", qOf: function (i, n) { return "Question " + i + " of " + n; },
    send: "Check my answer", skip: "Skip", next: "Next question", finish: "See my results", checking: "Reading your answer...", empty: "Write or say your answer first.",
    mic: "🎤 Answer out loud", stop: "⏹ Stop", good: "What works", improve: "To improve", example: "A stronger answer", score: "Score",
    err: { login: "Sign in (free, no password) to start your practice interview.", daily: "You have already done today's free practice interview. Come back tomorrow for a new one.", limit: "You have practiced a lot today. Come back tomorrow.", busy: "The practice is very busy right now. Try again in a little while.", def: "Something went wrong. Try again." },
    done: function (m) { return "Average score: " + m + "/10"; }, doneTxt: function (m) { return m >= 7 ? "Great job, you are ready. Keep your answers this concrete on the day." : m >= 5 ? "Good start. Work on the points to improve, then practice once more." : "Keep practicing: use the example answers to build your own, then try again."; },
    again: "Practice again", hist: "My practice sessions", prog: "Your progress", progUp: function (x) { return "+" + x + " since your first sessions. Keep going!"; }, progN: function (n) { return "Your last " + n + " sessions."; }, redo: "Practice this interview again", del: "Delete", back: "Close", saved: "This summary is saved in “My practice sessions”, in this browser only.", work: "To work on: ", jobs: "See jobs", jobsUrl: "/en/jobs/", skipped: "Skipped", dictHint: "Tip: on a phone, you can also tap the microphone on your keyboard."
  } : {
    cv: "cvlibre.v1", offre: "cvlibre.offre", lang: "fr-FR",
    needJob: "Indiquez le poste pour lequel vous vous préparez.", loading: "Préparation de votre entretien...", qOf: function (i, n) { return "Question " + i + " sur " + n; },
    send: "Valider ma réponse", skip: "Passer", next: "Question suivante", finish: "Voir mon résultat", checking: "Lecture de votre réponse...", empty: "Écrivez ou dites d'abord votre réponse.",
    mic: "🎤 Répondre à voix haute", stop: "⏹ Arrêter", good: "Ce qui va", improve: "À améliorer", example: "Une réponse plus forte", score: "Note",
    err: { login: "Connectez-vous (gratuit, sans mot de passe) pour lancer votre entraînement.", daily: "Vous avez déjà fait votre entraînement gratuit du jour. Revenez demain pour un nouvel entretien.", limit: "Vous vous êtes beaucoup entraîné aujourd'hui. Revenez demain.", busy: "L'entraînement est très demandé en ce moment. Réessayez un peu plus tard.", def: "Un problème est survenu. Réessayez." },
    done: function (m) { return "Note moyenne : " + m + "/10"; }, doneTxt: function (m) { return m >= 7 ? "Très bien, vous êtes prêt. Le jour J, gardez des réponses aussi concrètes." : m >= 5 ? "Bon début. Travaillez les points à améliorer, puis entraînez-vous encore une fois." : "Continuez à vous entraîner : inspirez-vous des exemples pour construire vos réponses, puis recommencez."; },
    again: "Recommencer", hist: "Mes entraînements", prog: "Votre progression", progUp: function (x) { return "+" + x + " point depuis vos premiers entraînements. Continuez !"; }, progN: function (n) { return "Vos " + n + " derniers entraînements."; }, redo: "Refaire cet entretien", del: "Supprimer", back: "Fermer", saved: "Ce bilan est enregistré dans « Mes entraînements », dans ce navigateur seulement.", work: "À travailler : ", jobs: "Voir mes offres du jour", jobsUrl: "/mes-offres/?src=entretien", skipped: "Passée", dictHint: "Astuce : sur téléphone, vous pouvez aussi toucher le micro du clavier."
  };
  var $ = function (s) { return document.querySelector(s); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function stat(e, x) { try { window.CVSTAT && window.CVSTAT(e, x); } catch (er) {} }
  var cv = null; try { cv = JSON.parse(localStorage.getItem(T.cv) || "null"); } catch (e) {}
  var off = null; try { off = JSON.parse(localStorage.getItem(T.offre) || "null"); } catch (e) {}
  var P = new URLSearchParams(location.search);
  $("#iv-job").value = P.get("poste") || P.get("job") || (off && P.get("offre") ? off.titre : "") || (cv && cv.title) || "";
  if (off && P.get("offre") && off.ad) $("#iv-ad").value = String(off.ad).slice(0, 3000);
  var hasCv = cv && (cv.title || cv.summary || (cv.exp || []).length);
  $("#iv-cvrow").hidden = !hasCv;
  function cvText() {
    if (!hasCv || !$("#iv-usecv").checked) return "";
    var t = [cv.title, cv.summary].filter(Boolean).join(". ");
    (cv.exp || []).slice(0, 4).forEach(function (x) { if (x && (x.role || x.company)) t += "\n" + [x.role, x.company, x.from, x.to].filter(Boolean).join(", ") + (x.desc ? ": " + String(x.desc).slice(0, 300) : ""); });
    (cv.edu || []).slice(0, 2).forEach(function (x) { if (x && x.degree) t += "\n" + x.degree; });
    if (cv.skills) t += "\n" + cv.skills;
    return t.slice(0, 3000);
  }
  /* 1er janv. 2027 (Jeremy) : il faut être connecté pour s'entraîner sur le site (1 entraînement par jour et par compte). */
  function token() {
    var A = window.CVAUTH;
    if (!A || !A.sb) return Promise.resolve("");
    return A.sb.auth.getSession().then(function (r) { return r && r.data && r.data.session ? r.data.session.access_token : ""; }, function () { return ""; });
  }
  function call(b) {
    return token().then(function (tk) { return send(Object.assign({ token: tk }, b)); });
  }
  function send(b) {
    return fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.assign({ lang: EN ? "en" : "fr", src: "web" }, b)) })
      .then(function (r) { return r.json().catch(function () { return { error: "def" }; }); }, function () { return { error: "def" }; });
  }
  var S = { job: "", qs: [], i: 0, res: [] };
  var stage = $("#iv-stage"), setup = $("#iv-setup");
  // 31 déc 2026 (Jeremy) : « Mes entraînements », historique gardé seulement dans le navigateur (30 séances au plus)
  var HK = EN ? "cvlibre.en.entretiens" : "cvlibre.entretiens";
  function hRead() { try { var l = JSON.parse(localStorage.getItem(HK) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function hWrite(l) { try { localStorage.setItem(HK, JSON.stringify(l.slice(0, 30))); } catch (e) {} }
  function fmt(x) { return String(x).replace(".", EN ? "." : ","); }
  function dte(t) { try { return new Date(t).toLocaleDateString(EN ? "en-US" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } }
  var hist = el("section", "lt-card sp-sec iv-card iv-hist"); hist.id = "iv-hist";
  if (setup && setup.parentNode) setup.parentNode.insertBefore(hist, stage);
  function hRender() {
    var l = hRead(); hist.textContent = ""; hist.hidden = !l.length || (setup && setup.hidden); if (!l.length) return;
    hist.appendChild(el("h2", "", T.hist));
    var n = l.slice(0, 8).reverse();
    if (n.length > 1) {
      var g = el("div", "iv-prog"); g.appendChild(el("h3", "", T.prog));
      var bars = el("div", "iv-bars"); n.forEach(function (x) { var b = el("i", x.m >= 7 ? "ok" : x.m >= 5 ? "mid" : "low"); b.style.height = Math.max(6, x.m * 7) + "px"; b.title = fmt(x.m) + "/10"; bars.appendChild(b); }); g.appendChild(bars);
      var d = Math.round((n[n.length - 1].m - n[0].m) * 10) / 10; g.appendChild(el("p", "iv-small", d > 0 ? T.progUp(fmt(d)) : T.progN(n.length))); hist.appendChild(g);
    }
    l.forEach(function (x) {
      var it = el("details", "iv-h");
      var sm = el("summary"); sm.appendChild(el("span", "iv-hj", x.job)); sm.appendChild(el("span", "iv-small", dte(x.d))); sm.appendChild(el("b", "", fmt(x.m) + "/10")); it.appendChild(sm);
      (x.items || []).forEach(function (r) {
        var q = el("div", "iv-hq"); var h = el("p"); h.appendChild(el("strong", "", r.q + " ")); h.appendChild(el("span", "iv-small", r.skipped ? T.skipped : r.score + "/10")); q.appendChild(h);
        if (r.good) { var d1 = el("div", "iv-b iv-g"); d1.appendChild(el("h3", "", T.good)); d1.appendChild(el("p", "", r.good)); q.appendChild(d1); }
        if (r.improve) { var d2 = el("div", "iv-b iv-i"); d2.appendChild(el("h3", "", T.improve)); d2.appendChild(el("p", "", r.improve)); q.appendChild(d2); }
        it.appendChild(q);
      });
      var p = el("p", "hs-btns"); var b1 = el("button", "btn", T.redo); b1.type = "button";
      b1.addEventListener("click", function () { $("#iv-job").value = x.job; if (x.lvl) $("#iv-level").value = x.lvl; stat("int_redo"); setup.scrollIntoView({ behavior: "smooth" }); $("#iv-job").focus(); });
      var b2 = el("button", "btn btn-ghost", T.del); b2.type = "button"; b2.addEventListener("click", function () { hWrite(hRead().filter(function (y) { return y.id !== x.id; })); hRender(); });
      p.appendChild(b1); p.appendChild(b2); it.appendChild(p); hist.appendChild(it);
    });
  }
  hRender();
  if (window.CVAUTH) window.CVAUTH.on(function (u) { var m = $("#iv-msg"); if (u && m && m.textContent === T.err.login) m.textContent = ""; });
  $("#iv-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var job = $("#iv-job").value.trim(), m = $("#iv-msg"), b = $("#iv-go");
    if (job.length < 2) { m.textContent = T.needJob; $("#iv-job").focus(); return; }
    if (!window.CVAUTH || !window.CVAUTH.user()) { m.textContent = T.err.login; if (window.CVAUTH) window.CVAUTH.open(); stat("int_login"); return; }
    b.disabled = true; m.textContent = T.loading;
    call({ action: "start", job: job, level: $("#iv-level").value, ad: $("#iv-ad").value.trim(), cv: cvText() }).then(function (j) {
      b.disabled = false;
      if (!j || !j.questions) { m.textContent = T.err[j && j.error] || T.err.def; if (j && j.error === "login" && window.CVAUTH) window.CVAUTH.open(); return; }
      m.textContent = ""; S = { job: job, qs: j.questions, i: 0, res: [] };
      stat("int_start", EN ? "en" : "fr");
      setup.hidden = true; hist.hidden = true; stage.hidden = false; ask();
    });
  });
  /* dictée : reconnaissance vocale du navigateur quand elle existe (Chrome, Safari, Edge) */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
  function ask() {
    stage.textContent = "";
    var q = S.qs[S.i];
    var card = el("section", "lt-card sp-sec iv-card");
    var bar = el("div", "iv-bar"); var fill = el("i"); fill.style.width = Math.round(S.i / S.qs.length * 100) + "%"; bar.appendChild(fill); card.appendChild(bar);
    card.appendChild(el("p", "iv-n", T.qOf(S.i + 1, S.qs.length)));
    card.appendChild(el("h2", "iv-q", q));
    var ta = el("textarea"); ta.id = "iv-a"; ta.rows = 6; ta.maxLength = 2500; ta.setAttribute("aria-label", q); card.appendChild(ta);
    var act = el("p", "iv-act");
    var send = el("button", "btn", T.send); send.type = "button";
    var skip = el("button", "btn btn-ghost", T.skip); skip.type = "button";
    act.appendChild(send);
    if (SR) {
      var mic = el("button", "btn btn-ghost iv-mic", T.mic); mic.type = "button";
      mic.addEventListener("click", function () {
        if (rec) { rec.stop(); return; }
        try {
          rec = new SR(); rec.lang = T.lang; rec.continuous = true; rec.interimResults = true;
          var base = ta.value ? ta.value + " " : "";
          rec.onresult = function (ev) { var t = ""; for (var k = 0; k < ev.results.length; k++) t += ev.results[k][0].transcript; ta.value = base + t; };
          rec.onend = function () { rec = null; mic.textContent = T.mic; mic.classList.remove("on"); };
          rec.onerror = function () { rec = null; mic.textContent = T.mic; mic.classList.remove("on"); };
          rec.start(); mic.textContent = T.stop; mic.classList.add("on"); stat("int_mic");
        } catch (er) { rec = null; }
      });
      act.appendChild(mic);
    }
    act.appendChild(skip); card.appendChild(act);
    card.appendChild(el("p", "hint", T.dictHint));
    var msg = el("p", "hint"); msg.setAttribute("role", "status"); card.appendChild(msg);
    var fb = el("div", "iv-fb"); fb.hidden = true; card.appendChild(fb);
    stage.appendChild(card);
    ta.focus({ preventScroll: true });
    card.scrollIntoView({ behavior: "smooth", block: "start" });
    skip.addEventListener("click", function () { if (rec) rec.stop(); S.res.push({ q: q, skipped: true }); nextQ(); });
    send.addEventListener("click", function () {
      if (rec) rec.stop();
      var a = ta.value.trim(); if (a.length < 3) { msg.textContent = T.empty; return; }
      send.disabled = skip.disabled = true; msg.textContent = T.checking;
      call({ action: "feedback", job: S.job, question: q, answer: a }).then(function (j) {
        if (!j || !j.score) { send.disabled = skip.disabled = false; msg.textContent = T.err[j && j.error] || T.err.def; return; }
        msg.textContent = ""; ta.readOnly = true; act.hidden = true;
        S.res.push({ q: q, score: j.score, good: j.good || "", improve: j.improve || "" });
        stat("int_answer", String(j.score));
        fb.hidden = false;
        var sc = el("p", "iv-score " + (j.score >= 7 ? "ok" : j.score >= 5 ? "mid" : "low")); sc.appendChild(el("b", "", j.score + "/10")); sc.appendChild(document.createTextNode(" " + T.score)); fb.appendChild(sc);
        [[T.good, j.good, "g"], [T.improve, j.improve, "i"], [T.example, j.example, "e"]].forEach(function (x) { if (!x[1]) return; var d = el("div", "iv-b iv-" + x[2]); d.appendChild(el("h3", "", x[0])); d.appendChild(el("p", "", x[1])); fb.appendChild(d); });
        var nx = el("button", "btn", S.i + 1 < S.qs.length ? T.next : T.finish); nx.type = "button"; nx.addEventListener("click", nextQ); var p = el("p"); p.appendChild(nx); fb.appendChild(p);
        fb.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }
  function nextQ() { S.i++; if (S.i < S.qs.length) ask(); else end(); }
  function end() {
    stage.textContent = "";
    var done = S.res.filter(function (r) { return r.score; });
    var m = done.length ? Math.round(done.reduce(function (a, r) { return a + r.score; }, 0) / done.length * 10) / 10 : 0;
    stat("int_done", String(Math.round(m)));
    if (done.length) { var l = hRead(); l.unshift({ id: String(Date.now()), d: Date.now(), job: S.job, lvl: $("#iv-level").value, m: m, items: S.res.map(function (r) { return { q: r.q, score: r.score, good: r.good, improve: r.improve, skipped: r.skipped }; }) }); hWrite(l); }
    hist.hidden = true;
    var card = el("section", "lt-card sp-sec iv-card");
    card.appendChild(el("h2", "", T.done(String(m).replace(".", EN ? "." : ","))));
    card.appendChild(el("p", "", T.doneTxt(m)));
    var ul = el("ul", "iv-sum");
    S.res.forEach(function (r) { var li = el("li"); var sp = el("span", "", r.q); if (r.improve) { sp.appendChild(el("br")); sp.appendChild(el("small", "iv-small", T.work + r.improve)); } li.appendChild(sp); li.appendChild(el("b", "", r.skipped ? T.skipped : r.score + "/10")); ul.appendChild(li); });
    card.appendChild(ul);
    if (done.length) card.appendChild(el("p", "iv-small", T.saved));
    var p = el("p", "hs-btns"); var a1 = el("button", "btn", T.again); a1.type = "button"; a1.addEventListener("click", function () { stage.hidden = true; setup.hidden = false; hRender(); setup.scrollIntoView({ behavior: "smooth" }); });
    var a2 = el("a", "btn btn-ghost", T.jobs); a2.href = T.jobsUrl; p.appendChild(a1); p.appendChild(a2); card.appendChild(p);
    stage.appendChild(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
  }
})();
