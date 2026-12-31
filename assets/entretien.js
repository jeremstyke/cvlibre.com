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
    err: { limit: "You have practiced a lot today. Come back tomorrow.", busy: "The practice is very busy right now. Try again in a little while.", def: "Something went wrong. Try again." },
    done: function (m) { return "Average score: " + m + "/10"; }, doneTxt: function (m) { return m >= 7 ? "Great job, you are ready. Keep your answers this concrete on the day." : m >= 5 ? "Good start. Work on the points to improve, then practice once more." : "Keep practicing: use the example answers to build your own, then try again."; },
    again: "Practice again", jobs: "See jobs", jobsUrl: "/en/jobs/", skipped: "Skipped", dictHint: "Tip: on a phone, you can also tap the microphone on your keyboard."
  } : {
    cv: "cvlibre.v1", offre: "cvlibre.offre", lang: "fr-FR",
    needJob: "Indiquez le poste pour lequel vous vous préparez.", loading: "Préparation de votre entretien...", qOf: function (i, n) { return "Question " + i + " sur " + n; },
    send: "Valider ma réponse", skip: "Passer", next: "Question suivante", finish: "Voir mon résultat", checking: "Lecture de votre réponse...", empty: "Écrivez ou dites d'abord votre réponse.",
    mic: "🎤 Répondre à voix haute", stop: "⏹ Arrêter", good: "Ce qui va", improve: "À améliorer", example: "Une réponse plus forte", score: "Note",
    err: { limit: "Vous vous êtes beaucoup entraîné aujourd'hui. Revenez demain.", busy: "L'entraînement est très demandé en ce moment. Réessayez un peu plus tard.", def: "Un problème est survenu. Réessayez." },
    done: function (m) { return "Note moyenne : " + m + "/10"; }, doneTxt: function (m) { return m >= 7 ? "Très bien, vous êtes prêt. Le jour J, gardez des réponses aussi concrètes." : m >= 5 ? "Bon début. Travaillez les points à améliorer, puis entraînez-vous encore une fois." : "Continuez à vous entraîner : inspirez-vous des exemples pour construire vos réponses, puis recommencez."; },
    again: "Recommencer", jobs: "Voir mes offres du jour", jobsUrl: "/mes-offres/?src=entretien", skipped: "Passée", dictHint: "Astuce : sur téléphone, vous pouvez aussi toucher le micro du clavier."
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
  function call(b) {
    return fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.assign({ lang: EN ? "en" : "fr" }, b)) })
      .then(function (r) { return r.json().catch(function () { return { error: "def" }; }); }, function () { return { error: "def" }; });
  }
  var S = { job: "", qs: [], i: 0, res: [] };
  var stage = $("#iv-stage"), setup = $("#iv-setup");
  $("#iv-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var job = $("#iv-job").value.trim(), m = $("#iv-msg"), b = $("#iv-go");
    if (job.length < 2) { m.textContent = T.needJob; $("#iv-job").focus(); return; }
    b.disabled = true; m.textContent = T.loading;
    call({ action: "start", job: job, level: $("#iv-level").value, ad: $("#iv-ad").value.trim(), cv: cvText() }).then(function (j) {
      b.disabled = false;
      if (!j || !j.questions) { m.textContent = T.err[j && j.error] || T.err.def; return; }
      m.textContent = ""; S = { job: job, qs: j.questions, i: 0, res: [] };
      stat("int_start", EN ? "en" : "fr");
      setup.hidden = true; stage.hidden = false; ask();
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
        S.res.push({ q: q, score: j.score });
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
    var card = el("section", "lt-card sp-sec iv-card");
    card.appendChild(el("h2", "", T.done(String(m).replace(".", EN ? "." : ","))));
    card.appendChild(el("p", "", T.doneTxt(m)));
    var ul = el("ul", "iv-sum");
    S.res.forEach(function (r) { var li = el("li"); li.appendChild(el("span", "", r.q)); li.appendChild(el("b", "", r.skipped ? T.skipped : r.score + "/10")); ul.appendChild(li); });
    card.appendChild(ul);
    var p = el("p", "hs-btns"); var a1 = el("button", "btn", T.again); a1.type = "button"; a1.addEventListener("click", function () { stage.hidden = true; setup.hidden = false; setup.scrollIntoView({ behavior: "smooth" }); });
    var a2 = el("a", "btn btn-ghost", T.jobs); a2.href = T.jobsUrl; p.appendChild(a1); p.appendChild(a2); card.appendChild(p);
    stage.appendChild(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
  }
})();
