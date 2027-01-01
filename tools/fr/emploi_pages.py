"""Pages « emploi <métier> à <ville> » de CVLibre (1er janv. 2027, Jeremy : « des pages genre offre aide-soignant Lyon, faut mettre le paquet »).
Lancé chaque jour par .github/workflows/emploi.yml. Offres Careerjet (France Travail en secours), via le serveur cvlibre-ai (/seo-jobs).
Pages : /emploi/ , /emploi/<métier>/ , /emploi/<métier>/<ville>/ , /emploi/ville/<ville>/ , et sitemap-emploi.xml.
Une page métier + ville avec moins de 3 offres est en noindex et hors du sitemap (pas de page vide dans Google).
Usage : python3 tools/fr/emploi_pages.py            (vraies offres)
        python3 tools/fr/emploi_pages.py --demo     (offres d'exemple, pour tester la mise en page sans réseau)"""
import json, os, re, sys, html, math, time, datetime, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
API = "https://cvlibre-ai-production.up.railway.app/seo-jobs"
SITE = "https://cvlibre.com"
DEMO = "--demo" in sys.argv
D = json.load(open(os.path.join(ROOT, "data/emploi.json"), encoding="utf-8"))
METIERS, VILLES = D["metiers"], D["villes"]
PLM = {"paris", "lyon", "marseille"}
E = lambda s: html.escape(str(s or ""), quote=True)
MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
TODAY = datetime.date.today()
def jour(d): return ("1er" if d.day == 1 else str(d.day)) + " " + MOIS[d.month - 1] + " " + str(d.year)
DATE_TXT = jour(TODAY)
def low(s): return s[:1].lower() + s[1:] if s and not s[:2].isupper() else s
def de(nom):  # « de Lyon », « d'Angers », « du Mans », « de La Rochelle »
    if nom.startswith("Le "): return "du " + nom[3:]
    return ("d'" if nom[:1].lower() in "aeiouyéèêâîôûh" and not nom.startswith("La ") else "de ") + nom
def dl(x):  # « d'aide-soignant », « de cariste »
    return ("d'" if x[:1].lower() in "aeiouyéèêâîôûh" else "de ") + x
def a(nom):  # « à Lyon », « au Mans », « à La Rochelle »
    return "au " + nom[3:] if nom.startswith("Le ") else "à " + nom

# ---------- récupération des offres ----------
def fetch(m, v):
    if DEMO:
        n = (len(m["slug"]) * 7 + len(v["slug"]) * 13) % 60
        ct = ["CDI", "CDD", "Intérim", "CDI", "CDD"]
        offres = [{"id": f"{m['slug']}-{v['slug']}-{i}", "titre": f"{m['nom']} (H/F)", "entreprise": ["Clinique du Parc", "Groupe Santé Plus", "", "Mairie", "Résidence Les Tilleuls"][i % 5],
                   "lieu": f"{v['dep']} - {v['nom'].upper()}", "contrat": ct[i % 5], "duree": "35H Horaires normaux", "salaire": "Mensuel de 1900.0 Euros à 2100.0 Euros sur 12 mois" if i % 3 == 0 else "",
                   "date": (TODAY - datetime.timedelta(days=i % 9)).isoformat() + "T08:00:00Z", "desc": "Au sein d'une équipe dynamique, vous assurez les missions principales du poste. Débutant accepté, formation assurée.", "url": "https://candidat.francetravail.fr/"} for i in range(min(n, 20))]
        return {"total": n, "offres": offres}
    body = json.dumps({"metier": m["slug"], "ville": v["slug"]}).encode()
    for essai in range(3):
        try:
            req = urllib.request.Request(API, data=body, headers={"content-type": "application/json", "user-agent": "cvlibre-emploi-pages", "origin": "https://cvlibre.com"})
            with urllib.request.urlopen(req, timeout=40) as r:
                j = json.loads(r.read().decode())
                if "total" in j: return j
        except Exception as e:
            err = e
        time.sleep(2 + essai * 3)
    return None

# ---------- gabarit du site (en-tête et pied repris de /offres-emploi/) ----------
TPL = open(os.path.join(ROOT, "offres-emploi/index.html"), encoding="utf-8").read()
HEAD0 = TPL[:TPL.index("</head>")]
BODY_TOP = TPL[TPL.index("<body>"):TPL.index("<main")].replace(' aria-current="page"', "")
FOOT = TPL[TPL.index("</main>") + len("</main>"):]
FOOT = re.sub(r'<script src="/assets/(alerte-mail|cand-add|offres|retour)\.js[^"]*" defer></script>', "", FOOT)
def head(title, desc, url, index=True, ld=()):
    h = HEAD0
    h = re.sub(r"<title>.*?</title>", "<title>" + E(title) + "</title>", h, flags=re.S)
    h = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + E(desc) + '">', h)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="' + url + '">', h)
    h = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">', "", h)
    h = re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="' + ("index, follow" if index else "noindex, follow") + '">', h)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="' + E(title) + '">', h)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="' + E(desc) + '">', h)
    h = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="' + url + '">', h)
    h = re.sub(r'<script type="application/ld\+json">.*?</script>', "", h, flags=re.S)
    h += "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False).replace("<", "\\u003c") + "</script>\n" for x in ld)
    h += CSS + "</head>\n"
    return h
CSS = """<style>
.em h1{margin:6px 0 8px}.em .lead{max-width:760px}.em-crumb{font-size:.9rem;color:var(--muted,#55606e);margin:14px 0 0}.em-crumb a{color:inherit}
.em-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:18px 0}.em-kpi div{background:#fff;border:1px solid #e3e8f0;border-radius:12px;padding:12px 14px}
.em-kpi b{display:block;font-size:1.5rem;color:#1f4fd8;line-height:1.2}.em-kpi span{font-size:.9rem;color:var(--muted,#55606e)}
.em-cta{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 22px}.em-sec{margin:30px 0}.em-sec h2{margin:0 0 12px}
.em-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;list-style:none;padding:0;margin:0}
.em-grid a{display:flex;justify-content:space-between;gap:8px;background:#fff;border:1px solid #e3e8f0;border-radius:10px;padding:10px 12px;text-decoration:none;color:inherit}
.em-grid a:hover{border-color:#1f4fd8}.em-grid small{color:#1f4fd8;font-weight:700;white-space:nowrap}
.em-bars{display:grid;gap:6px;max-width:560px}.em-bar{display:grid;grid-template-columns:110px 1fr 40px;gap:8px;align-items:center;font-size:.95rem}
.em-bar i{display:block;height:10px;border-radius:6px;background:#1f4fd8}.em-bar span:last-child{text-align:right;color:var(--muted,#55606e)}
.em-faq details{background:#fff;border:1px solid #e3e8f0;border-radius:10px;padding:12px 14px;margin:0 0 8px}.em-faq summary{font-weight:700;cursor:pointer}
.em-prep{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.em-prep a{display:block;background:#eef2fb;border-radius:12px;padding:14px;text-decoration:none;color:inherit}
.em-prep b{display:block;color:#1f4fd8;margin:0 0 4px}
</style>
"""
SCRIPTS_EXTRA = ""

def page(path, title, desc, main, index=True, ld=()):
    url = SITE + path
    doc = head(title, desc, url, index, ld) + "<body>" + BODY_TOP[len("<body>"):] + '<main id="main" class="wrap jb em">\n' + main + "\n</main>" + FOOT
    doc = doc.replace("\u2014", "-").replace("\u2013", "-")  # tirets longs venus des offres
    d = os.path.join(ROOT, path.strip("/")); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(doc)

def crumbs(items):
    vis = '<nav class="em-crumb" aria-label="Fil d\'Ariane">' + " / ".join((f'<a href="{u}">{E(t)}</a>' if u else E(t)) for t, u in items) + "</nav>"
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": t, **({"item": SITE + u} if u else {})} for i, (t, u) in enumerate(items)]}
    return vis, ld

def faq(qs):
    vis = '<section class="em-sec em-faq"><h2>Questions fréquentes</h2>' + "".join(f"<details><summary>{E(q)}</summary><p>{E(r)}</p></details>" for q, r in qs) + "</section>"
    ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in qs]}
    return vis, ld

def dist(v, w): return math.hypot((v["lat"] - w["lat"]) * 111, (v["lon"] - w["lon"]) * 111 * math.cos(math.radians(v["lat"])))
def n_txt(n): return f"{n:,}".replace(",", " ")

def contrats(offres):
    c = {}
    for o in offres:
        t = str(o.get("contrat") or "").lower() or (str(o.get("titre") or "") + " " + str(o.get("desc") or "")[:400]).lower()
        k = "CDI" if "cdi" in t or "indétermin" in t else "CDD" if "cdd" in t or "déterm" in t else "Intérim" if "intérim" in t or "interim" in t or "mis" == t else "Saisonnier" if "saison" in t else "Alternance" if "apprenti" in t or "profession" in t else "Autre"
        c[k] = c.get(k, 0) + 1
    return sorted(c.items(), key=lambda x: -x[1])

def card(o, m):
    tags = [x for x in (o.get("contrat"), o.get("duree"), o.get("salaire")) if x]
    dt = ""
    try: dt = "Publiée le " + jour(datetime.date.fromisoformat(str(o.get("date", ""))[:10]))
    except Exception:
        try:
            import email.utils
            dt = "Publiée le " + jour(email.utils.parsedate_to_datetime(str(o.get("date", ""))).date())
        except Exception: pass
    meta = " · ".join(x for x in (o.get("entreprise"), o.get("lieu")) if x)
    u = str(o.get("url") or "")
    if not u.startswith("https://"): u = "https://candidat.francetravail.fr/offres/recherche/detail/" + urllib.parse.quote(str(o.get("id", "")))
    return (f'<article class="jb-card lt-card"><h3 class="jb-t">{E(o.get("titre"))}</h3>' + (f'<p class="jb-meta">{E(meta)}</p>' if meta else "") +
            ('<p class="jb-tags">' + "".join(f'<span class="jb-tag">{E(t)}</span>' for t in tags) + "</p>" if tags else "") +
            (f'<p class="jb-desc">{E(str(o.get("desc") or "")[:300].rsplit(" ", 1)[0])}…</p>' if o.get("desc") else "") +
            f'<div class="jb-act"><a class="btn btn-sm" href="{E(u)}" target="_blank" rel="nofollow noopener">Voir l\'offre</a>'
            f'<a class="btn btn-sm btn-ghost" href="/lettre-de-motivation/?poste={urllib.parse.quote(m["nom"])}">Préparer ma lettre</a></div>' +
            (f'<p class="jb-date">{dt}</p>' if dt else "") + "</article>")

def prep(m):
    items = []
    if m.get("cv"): items.append((m["cv"], f"CV {low(m['nom'])}", "Un exemple de CV et les compétences à mettre en avant."))
    if m.get("lettre"): items.append((m["lettre"], f"Lettre de motivation {low(m['nom'])}", "Des exemples de lettre à adapter à votre parcours."))
    items.append(("/creer-un-cv/", "Créer mon CV gratuitement", "Un CV propre en quelques minutes, en PDF ou en Word."))
    items.append((f"/entrainement-entretien/?poste={urllib.parse.quote(m['nom'])}", "S'entraîner à l'entretien", "Les vraies questions du recruteur, avec une note et des conseils."))
    return '<section class="em-sec"><h2>Préparer votre candidature</h2><div class="em-prep">' + "".join(f'<a href="{u}"><b>{E(t)}</b>{E(d)}</a>' for u, t, d in items) + "</div></section>"

# ---------- génération ----------
def build():
    pairs = [(m, v) for m in METIERS for v in VILLES]
    R = {}
    with ThreadPoolExecutor(6) as ex:
        for (m, v), r in zip(pairs, ex.map(lambda p: fetch(*p), pairs)):
            R[(m["slug"], v["slug"])] = r
    ok = sum(1 for r in R.values() if r is not None)
    print("réponses", ok, "/", len(pairs))
    if ok < len(pairs) * 0.8:
        sys.exit("trop d'échecs, pages non mises à jour")
    # garder l'ancienne page si l'appel a échoué pour une paire
    tot = lambda ms, vs: (R.get((ms, vs)) or {}).get("total", 0) or 0
    sm = []
    for m in METIERS:
        for v in VILLES:
            r = R[(m["slug"], v["slug"])]
            if r is None: 
                if os.path.exists(os.path.join(ROOT, "emploi", m["slug"], v["slug"], "index.html")):
                    sm.append(f"/emploi/{m['slug']}/{v['slug']}/")
                continue
            n, offres = r.get("total", 0) or 0, r.get("offres") or []
            zone = ("dans le département" if v["slug"] in PLM else "dans un rayon de 20 km") + f" ({v['dep']})"
            path = f"/emploi/{m['slug']}/{v['slug']}/"
            idx = n >= 3
            title = f"Emploi {low(m['nom'])} {a(v['nom'])} : {n_txt(n)} offres | CVLibre" if n else f"Emploi {low(m['nom'])} {a(v['nom'])} | CVLibre"
            desc = (f"{n_txt(n)} offres d'emploi {dl(m['lib'])} {a(v['nom'])} et autour, à jour le {DATE_TXT} : CDI, CDD, intérim. Postulez avec un CV gratuit et une lettre prête.")[:158]
            cb, cld = crumbs([("Accueil", "/"), ("Emploi", "/emploi/"), (m["nom"], f"/emploi/{m['slug']}/"), (v["nom"], None)])
            cs = contrats(offres)
            ents = []
            for o in offres:
                e = str(o.get("entreprise") or "").strip()
                if e and e not in ents: ents.append(e)
            sal = [o for o in offres if o.get("salaire")]
            kpi = (f'<div class="em-kpi"><div><b>{n_txt(n)}</b><span>offres {zone}</span></div>' +
                   (f'<div><b>{round(100 * dict(cs).get("CDI", 0) / len(offres))} %</b><span>de CDI parmi les {len(offres)} plus récentes</span></div>' if offres else "") +
                   (f'<div><b>{len(ents)}</b><span>employeurs différents dans ces offres</span></div>' if ents else "") +
                   f'<div><b>{DATE_TXT}</b><span>dernière mise à jour</span></div></div>')
            bars = ""
            if offres:
                mx = max(c for _, c in cs)
                bars = '<section class="em-sec"><h2>Les contrats proposés</h2><div class="em-bars">' + "".join(f'<div class="em-bar"><span>{k}</span><i style="width:{max(4, round(100 * c / mx))}%"></i><span>{c}</span></div>' for k, c in cs) + f'</div><p class="hint">Sur les {len(offres)} offres les plus récentes.</p></section>'
            q = urllib.parse.urlencode({"q": m["q"], "ville": v["nom"]})
            lst = ('<section class="em-sec"><h2>Les dernières offres ' + E(dl(m["lib"])) + " " + E(a(v["nom"])) + '</h2><div class="jb-list">' + "".join(card(o, m) for o in offres) + "</div></section>") if offres else (
                   f'<p class="lt-card" style="padding:16px">Aucune offre {E(dl(m["lib"]))} {E(a(v["nom"]))} en ce moment. Créez une alerte pour être prévenu dès qu\'une offre paraît.</p>')
            proches = sorted((w for w in VILLES if w["slug"] != v["slug"]), key=lambda w: dist(v, w))[:6]
            autres = sorted((x for x in METIERS if x["slug"] != m["slug"]), key=lambda x: -tot(x["slug"], v["slug"]))[:10]
            qs = [(f"Combien y a-t-il d'offres d'emploi {dl(m['lib'])} {a(v['nom'])} ?", f"Le {DATE_TXT}, on compte {n_txt(n)} offres {dl(m['lib'])} {zone} autour de {v['nom']}. La liste est mise à jour chaque jour sur CVLibre.")]
            if offres: qs.append((f"Quels contrats sont proposés aux {m['plu']} {a(v['nom'])} ?", "Parmi les offres les plus récentes : " + ", ".join(f"{c} en {k}" if k != "Autre" else f"{c} autre(s)" for k, c in cs) + "."))
            if ents: qs.append((f"Quelles entreprises recrutent des {m['plu']} {a(v['nom'])} ?", "Dans les offres du moment, par exemple : " + ", ".join(ents[:6]) + ". Les offres sans nom d'employeur sont souvent publiées par des agences ou des particuliers."))
            if sal: qs.append((f"Quel salaire pour un poste {dl(m['lib'])} {a(v['nom'])} ?", f"{len(sal)} des {len(offres)} offres les plus récentes indiquent un salaire, par exemple : « {sal[0]['salaire']} ». Le salaire dépend du contrat, de l'expérience et de la convention collective."))
            qs.append(("Comment postuler avec CVLibre ?", f"Créez votre CV gratuitement, préparez une lettre de motivation {dl(m['lib'])} en quelques minutes, puis cliquez sur « Voir l'offre » pour postuler chez l'employeur. Vous pouvez aussi recevoir les nouvelles offres par e-mail."))
            fv, fld = faq(qs)
            src = ('Offres fournies par <a href="https://www.careerjet.fr/" target="_blank" rel="noopener">Careerjet</a>, moteur de recherche d\'emploi.' if r.get("src") == "careerjet"
                   else 'Offres fournies par <a href="https://www.francetravail.fr/" target="_blank" rel="noopener">France Travail</a>.')
            main = (cb + f"<h1>Emploi {E(low(m['nom']))} {E(a(v['nom']))}</h1>" +
                    f'<p class="lead">{n_txt(n)} offres d\'emploi {E(dl(m["lib"]))} {E(zone)} autour de {E(v["nom"])}, à jour le {DATE_TXT}. Pour chaque offre, CVLibre vous aide à préparer un CV et une lettre de motivation, gratuitement.</p>' +
                    kpi + f'<div class="em-cta"><a class="btn" href="/offres-emploi/?{q}">Voir toutes les offres et créer une alerte</a><a class="btn btn-ghost" href="/creer-un-cv/">Créer mon CV</a></div>' +
                    lst + bars + prep(m) +
                    f'<section class="em-sec"><h2>{E(m["nom"])} dans les villes proches</h2><ul class="em-grid">' + "".join(f'<li><a href="/emploi/{m["slug"]}/{w["slug"]}/">{E(w["nom"])}<small>{n_txt(tot(m["slug"], w["slug"]))}</small></a></li>' for w in proches) + "</ul></section>" +
                    f'<section class="em-sec"><h2>Autres métiers qui recrutent {E(a(v["nom"]))}</h2><ul class="em-grid">' + "".join(f'<li><a href="/emploi/{x["slug"]}/{v["slug"]}/">{E(x["nom"])}<small>{n_txt(tot(x["slug"], v["slug"]))}</small></a></li>' for x in autres) + "</ul></section>" +
                    fv + '<p class="jb-src">' + src + ' CVLibre n\'est pas l\'employeur : vous postulez directement auprès de l\'entreprise ou du site qui publie l\'offre.</p>')
            page(path, title, desc, main, idx, (cld, fld))
            if idx: sm.append(path)
    # hubs métier
    for m in METIERS:
        rows = sorted(VILLES, key=lambda v: -tot(m["slug"], v["slug"]))
        s = sum(tot(m["slug"], v["slug"]) for v in VILLES)
        cb, cld = crumbs([("Accueil", "/"), ("Emploi", "/emploi/"), (m["nom"], None)])
        qs = [(f"Où trouver un emploi {dl(m['lib'])} ?", f"Le {DATE_TXT}, les villes avec le plus d'offres {dl(m['lib'])} sont " + ", ".join(v["nom"] for v in rows[:3]) + ". Choisissez votre ville pour voir les offres du jour."),
              ("Les offres sont-elles à jour ?", "Oui. Les pages sont mises à jour chaque jour avec les offres publiées en ligne.")]
        fv, fld = faq(qs)
        main = (cb + f"<h1>Emploi {E(low(m['nom']))} : les offres par ville</h1>" +
                f'<p class="lead">{n_txt(s)} offres {E(dl(m["lib"]))} dans les {len(VILLES)} plus grandes villes de France, à jour le {DATE_TXT}. Choisissez votre ville.</p>' +
                '<section class="em-sec"><ul class="em-grid">' + "".join(f'<li><a href="/emploi/{m["slug"]}/{v["slug"]}/">{E(v["nom"])}<small>{n_txt(tot(m["slug"], v["slug"]))}</small></a></li>' for v in rows) + "</ul></section>" +
                prep(m) + fv)
        page(f"/emploi/{m['slug']}/", f"Emploi {low(m['nom'])} : offres par ville | CVLibre", f"Les offres d'emploi {dl(m['lib'])} ville par ville, à jour chaque jour : {n_txt(s)} offres en ce moment. CV et lettre de motivation gratuits pour postuler.", main, True, (cld, fld))
        sm.append(f"/emploi/{m['slug']}/")
    # hubs ville
    for v in VILLES:
        rows = sorted(METIERS, key=lambda m: -tot(m["slug"], v["slug"]))
        s = sum(tot(m["slug"], v["slug"]) for m in METIERS)
        cb, cld = crumbs([("Accueil", "/"), ("Emploi", "/emploi/"), (v["nom"], None)])
        main = (cb + f"<h1>Emploi {E(a(v['nom']))} : les offres par métier</h1>" +
                f'<p class="lead">Les offres d\'emploi {E(a(v["nom"]))} et autour pour {len(METIERS)} métiers qui recrutent beaucoup, à jour le {DATE_TXT}.</p>' +
                '<section class="em-sec"><ul class="em-grid">' + "".join(f'<li><a href="/emploi/{m["slug"]}/{v["slug"]}/">{E(m["nom"])}<small>{n_txt(tot(m["slug"], v["slug"]))}</small></a></li>' for m in rows) + "</ul></section>" +
                f'<div class="em-cta"><a class="btn" href="/offres-emploi/?{urllib.parse.urlencode({"ville": v["nom"]})}">Chercher un autre métier {E(a(v["nom"]))}</a></div>')
        page(f"/emploi/ville/{v['slug']}/", f"Emploi {a(v['nom'])} : offres par métier | CVLibre", f"Les offres d'emploi {a(v['nom'])} pour {len(METIERS)} métiers qui recrutent, à jour chaque jour. Postulez avec un CV et une lettre de motivation gratuits.", main, True, (cld,))
        sm.append(f"/emploi/ville/{v['slug']}/")
    # accueil /emploi/
    cb, cld = crumbs([("Accueil", "/"), ("Emploi", None)])
    main = (cb + "<h1>Emploi par métier et par ville</h1>" +
            f'<p class="lead">Les offres d\'emploi du jour pour {len(METIERS)} métiers qui recrutent, dans les {len(VILLES)} plus grandes villes de France. Mises à jour chaque jour, le {DATE_TXT}.</p>' +
            '<section class="em-sec"><h2>Par métier</h2><ul class="em-grid">' + "".join(f'<li><a href="/emploi/{m["slug"]}/">{E(m["nom"])}<small>{n_txt(sum(tot(m["slug"], v["slug"]) for v in VILLES))}</small></a></li>' for m in sorted(METIERS, key=lambda m: m["nom"])) + "</ul></section>" +
            '<section class="em-sec"><h2>Par ville</h2><ul class="em-grid">' + "".join(f'<li><a href="/emploi/ville/{v["slug"]}/">{E(v["nom"])}</a></li>' for v in sorted(VILLES, key=lambda v: v["nom"])) + "</ul></section>")
    page("/emploi/", "Emploi par métier et par ville : offres du jour | CVLibre", f"Les offres d'emploi du jour pour {len(METIERS)} métiers dans les {len(VILLES)} plus grandes villes de France, mises à jour chaque jour. CV et lettre gratuits.", main, True, (cld,))
    sm.append("/emploi/")
    x = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}{p}</loc><lastmod>{TODAY.isoformat()}</lastmod></url>\n" for p in sm) + "</urlset>\n"
    open(os.path.join(ROOT, "sitemap-emploi.xml"), "w", encoding="utf-8").write(x)
    print("pages indexables", len(sm))

if __name__ == "__main__":
    build()
