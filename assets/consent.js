/* 24 déc 2026 (Jeremy) : CMP InMobi Choice demandée par The Moneytizer (TCF 2.3). Elle remplace notre fenêtre de cookies. */
(function() {
  var host = "www.themoneytizer.com";
  var element = document.createElement('script');
  var firstScript = document.getElementsByTagName('script')[0];
  var url = 'https://cmp.inmobi.com'
    .concat('/choice/', '6Fv0cGNfc_bw8', '/', host, '/choice.js?tag_version=V3');
  var uspTries = 0;
  var uspTriesLimit = 3;
  element.async = true;
  element.type = 'text/javascript';
  element.src = url;

  firstScript.parentNode.insertBefore(element, firstScript);

  function makeStub() {
    var TCF_LOCATOR_NAME = '__tcfapiLocator';
    var queue = [];
    var win = window;
    var cmpFrame;

    function addFrame() {
      var doc = win.document;
      var otherCMP = !!(win.frames[TCF_LOCATOR_NAME]);

      if (!otherCMP) {
        if (doc.body) {
          var iframe = doc.createElement('iframe');

          iframe.style.cssText = 'display:none';
          iframe.name = TCF_LOCATOR_NAME;
          doc.body.appendChild(iframe);
        } else {
          setTimeout(addFrame, 5);
        }
      }
      return !otherCMP;
    }

    function tcfAPIHandler() {
      var gdprApplies;
      var args = arguments;

      if (!args.length) {
        return queue;
      } else if (args[0] === 'setGdprApplies') {
        if (
          args.length > 3 &&
          args[2] === 2 &&
          typeof args[3] === 'boolean'
        ) {
          gdprApplies = args[3];
          if (typeof args[2] === 'function') {
            args[2]('set', true);
          }
        }
      } else if (args[0] === 'ping') {
        var retr = {
          gdprApplies: gdprApplies,
          cmpLoaded: false,
          cmpStatus: 'stub'
        };

        if (typeof args[2] === 'function') {
          args[2](retr);
        }
      } else {
        if(args[0] === 'init' && typeof args[3] === 'object') {
          args[3] = Object.assign(args[3], { tag_version: 'V3' });
        }
        queue.push(args);
      }
    }

    function postMessageEventHandler(event) {
      var msgIsString = typeof event.data === 'string';
      var json = {};

      try {
        if (msgIsString) {
          json = JSON.parse(event.data);
        } else {
          json = event.data;
        }
      } catch (ignore) {}

      var payload = json.__tcfapiCall;

      if (payload) {
        window.__tcfapi(
          payload.command,
          payload.version,
          function(retValue, success) {
            var returnMsg = {
              __tcfapiReturn: {
                returnValue: retValue,
                success: success,
                callId: payload.callId
              }
            };
            if (msgIsString) {
              returnMsg = JSON.stringify(returnMsg);
            }
            if (event && event.source && event.source.postMessage) {
              event.source.postMessage(returnMsg, '*');
            }
          },
          payload.parameter
        );
      }
    }

    while (win) {
      try {
        if (win.frames[TCF_LOCATOR_NAME]) {
          cmpFrame = win;
          break;
        }
      } catch (ignore) {}

      if (win === window.top) {
        break;
      }
      win = win.parent;
    }
    if (!cmpFrame) {
      addFrame();
      win.__tcfapi = tcfAPIHandler;
      win.addEventListener('message', postMessageEventHandler, false);
    }
  };

  makeStub();

  var uspStubFunction = function() {
    var arg = arguments;
    if (typeof window.__uspapi !== uspStubFunction) {
      setTimeout(function() {
        if (typeof window.__uspapi !== 'undefined') {
          window.__uspapi.apply(window.__uspapi, arg);
        }
      }, 500);
    }
  };

  var checkIfUspIsReady = function() {
    uspTries++;
    if (window.__uspapi === uspStubFunction && uspTries < uspTriesLimit) {
      console.warn('USP is not accessible');
    } else {
      clearInterval(uspInterval);
    }
  };

  if (typeof window.__uspapi === 'undefined') {
    window.__uspapi = uspStubFunction;
    var uspInterval = setInterval(checkIfUspIsReady, 6000);
  }
})();
/* 12 nov 2026 (Jeremy) : consentement aux cookies publicitaires (Google AdSense). Aucune pub n'est demandée avant le choix.
   Refus : annonces non personnalisées. Choix gardé 6 mois. Le lien « Cookies » en bas de page rouvre la fenêtre. */
(function () {
  try {
    /* 13 nov 2026 (Jeremy) : Pass CVLibre = aucune pub. Le Pass est gardé dans localStorage par assets/cvpass.js (chargé ici sur toutes les pages). */
    /* 17 déc 2026 : le Pass n'existe plus, les anciens détenteurs voient aussi la pub */ var PASS = false;
    /* 15 déc 2026 (Jeremy, 19h48) : CVLibre redevient entièrement gratuit, plus de CVLibre+ : cvpass.js n'est plus chargé */ if (0) try { var cs = document.createElement("script"); cs.src = "/assets/cvpass.js?v=20261215d"; cs.defer = true; document.head.appendChild(cs); } catch (e) {}
    if (PASS) {
      document.documentElement.classList.add("cvl-pass");
      var hs = document.createElement("style"); hs.textContent = ".ad-in,ins.adsbygoogle,.adsbygoogle{display:none!important}"; document.head.appendChild(hs);
      return;
    }
    /* 21 nov 2026 : encart partenaire NordVPN dans les articles (pas pour le Pass, d'où sa place après le retour ci-dessus) */
    /* 10 déc 2026 (Jeremy) : plus de pub NordVPN */ if (0) try { var ps = document.createElement("script"); ps.src = "/assets/partner.js?v=20261121"; ps.defer = true; (document.body || document.head).appendChild(ps); } catch (e) {}
    var K = "cvlibre.consent", c = null;
    try { var v = JSON.parse(localStorage.getItem(K) || "null"); if (v && v.t && Date.now() - v.t < 15552000000) c = v.v; } catch (e) {}
    var A = window.adsbygoogle = window.adsbygoogle || [];
    function apply(v) { try { A.requestNonPersonalizedAds = v === "yes" ? 0 : 1; A.pauseAdRequests = 0; } catch (e) {} }
    function hide() { var b = document.getElementById("cvl-ck"); if (b) b.parentNode.removeChild(b); }
    function show() {
      hide();
      var b = document.createElement("div"); b.id = "cvl-ck"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Cookies");
      b.innerHTML = '<style>#cvl-ck{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483646;max-width:620px;margin:0 auto;background:#fff;color:#1b1f27;border:1px solid #d5dbe6;border-radius:14px;padding:16px 18px;font:15px/1.5 "Source Sans 3",Arial,sans-serif;box-shadow:0 10px 40px rgba(16,24,40,.18)}#cvl-ck p{margin:0 0 12px}#cvl-ck a{color:#1f4fd8}#cvl-ck .r{display:flex;gap:10px;flex-wrap:wrap}#cvl-ck button{flex:1;min-width:130px;cursor:pointer;font:700 15px "Source Sans 3",Arial,sans-serif;padding:10px 14px;border-radius:10px;border:2px solid #1f4fd8;background:#fff;color:#1f4fd8}#cvl-ck button:focus-visible{outline:3px solid #1f4fd8;outline-offset:2px}@media print{#cvl-ck{display:none!important}}</style>'
        + '<p>CVLibre est gratuit grâce à la publicité (Google AdSense). Acceptez-vous les cookies publicitaires pour des annonces personnalisées ? Si vous refusez, vous verrez des annonces non personnalisées. <a href="/confidentialite/">En savoir plus</a></p>'
        + '<div class="r"><button type="button" data-v="no">Tout refuser</button><button type="button" data-v="yes">Tout accepter</button></div>';
      b.addEventListener("click", function (e) {
        var v = e.target && e.target.getAttribute ? e.target.getAttribute("data-v") : null; if (!v) return;
        try { localStorage.setItem(K, JSON.stringify({ v: v, t: Date.now() })); } catch (x) {}
        hide();
        if (c && c !== v) { location.reload(); return; }
        c = v; apply(v);
      });
      document.body.appendChild(b);
    }
    window.cvlCookies = function () { try { window.__tcfapi("displayConsentUi", 2, function () {}); } catch (x) { show(); } };
    function foot() {
      var n = document.querySelector('.foot nav'); if (!n || document.getElementById("cvl-ckl")) return;
      var a = document.createElement("a"); a.href = "#"; a.id = "cvl-ckl"; a.textContent = "Cookies";
      a.onclick = function (e) { e.preventDefault(); try { window.__tcfapi("displayConsentUi", 2, function () {}); } catch (x) { show(); } }; n.appendChild(a);
    }
    function init() { try { foot(); } catch (e) {} apply("yes"); }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  } catch (e) {}
})();
