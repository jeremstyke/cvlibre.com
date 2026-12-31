# -*- coding: utf-8 -*-
"""31 déc 2026 (Jeremy) : génère /recruteurs/guides/ et ses guides à partir du modèle blog/cv-serveur.
Usage : python3 tools/fr/guides_recruteurs.py"""
import os, re, sys, html, json, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides_recruteurs_data import GUIDES
T = open(os.path.join(ROOT, "blog/cv-serveur/index.html"), encoding="utf-8").read()
DATE, DATE_TXT = "2026-12-31", "31 décembre 2026"
BASE = "https://cvlibre.com/recruteurs/guides/"
COVER = ('<svg class="cover-svg" viewBox="0 0 400 300" role="img" aria-label="Illustration : offre d\'emploi et candidatures" preserveAspectRatio="xMidYMid slice">'
         '<rect width="400" height="300" fill="#e3eafc"/>'
         '<g transform="translate(70 40)"><rect x="4" y="7" width="200" height="230" rx="10" fill="#10213f" opacity=".1"/><rect width="200" height="230" rx="10" fill="#fff" stroke="#dbe1ec"/>'
         '<rect x="18" y="20" width="44" height="44" rx="10" fill="#1f4fd8"/><path d="M30 38h20v18H30z" fill="#fff" opacity=".9"/><path d="M35 38v-4h10v4" stroke="#fff" stroke-width="2.5" fill="none"/>'
         '<rect x="74" y="24" width="100" height="9" rx="3" fill="#10213f"/><rect x="74" y="42" width="70" height="6" rx="3" fill="#d3dae6"/>'
         '<rect x="18" y="84" width="40" height="16" rx="8" fill="#e6ecfb"/><rect x="64" y="84" width="54" height="16" rx="8" fill="#e6ecfb"/>'
         '<rect x="18" y="116" width="164" height="6" rx="3" fill="#d3dae6"/><rect x="18" y="130" width="150" height="6" rx="3" fill="#d3dae6"/><rect x="18" y="144" width="120" height="6" rx="3" fill="#d3dae6"/>'
         '<rect x="18" y="186" width="164" height="28" rx="7" fill="#1f4fd8"/><rect x="62" y="197" width="76" height="6" rx="3" fill="#fff"/></g>'
         '<g transform="translate(232 150)"><rect x="3" y="6" width="120" height="100" rx="14" fill="#10213f" opacity=".14"/><rect width="120" height="100" rx="14" fill="#fff" stroke="#dbe1ec"/>'
         '<circle cx="30" cy="32" r="13" fill="#1f4fd8" opacity=".85"/><rect x="50" y="24" width="52" height="7" rx="3" fill="#10213f"/><rect x="50" y="36" width="36" height="5" rx="2.5" fill="#d3dae6"/>'
         '<circle cx="30" cy="70" r="13" fill="#166534" opacity=".75"/><rect x="50" y="62" width="48" height="7" rx="3" fill="#10213f"/><rect x="50" y="74" width="30" height="5" rx="2.5" fill="#d3dae6"/></g></svg>')
E_ = lambda x: html.escape(x, quote=True)
nb = lambda t: t.replace(" : ", "&nbsp;: ").replace(" ?", "&nbsp;?").replace(" !", "&nbsp;!")
def slugify(t):
    t = unicodedata.normalize("NFD", html.unescape(re.sub("<[^>]+>", "", t))).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")
def mins(body): return max(3, round(len(re.sub("<[^>]+>", " ", body).split()) / 200))
def card(g):
    return ('<a class="card rg-card" href="/recruteurs/guides/%s/"><span class="card-body"><span class="pill">Recruteurs</span><strong class="card-title">%s</strong>'
            '<span class="card-desc">%s</span><span class="card-meta">%d min de lecture</span></span></a>') % (g["slug"], nb(E_(g["h1"])), nb(E_(g["desc"])), mins(g["body"]))
CTA = '<section class="wrap"><div class="cta-band"><div><h2>Publiez votre offre gratuitement</h2><p>Offre vérifiée, en ligne 60 jours, candidatures avec CV dans votre espace.</p></div><a class="btn btn-light" href="/recruteurs/#rc-start">Publier une offre</a></div></section>'

def page(url, title, h1, desc, crumbs_ld, crumbs_html, main_html, article=True):
    s = T
    head_end = s.index("</head>")
    head = s[:head_end]
    head = re.sub(r"<title>.*?</title>", "<title>%s | CVLibre</title>" % E_(title), head, flags=re.S)
    head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + E_(desc), head)
    head = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, head)
    head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + E_(title), head)
    head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + E_(desc), head)
    head = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, head)
    if not article: head = head.replace('<meta property="og:type" content="article">', '<meta property="og:type" content="website">')
    ld = {"@context": "https://schema.org", "@graph": []}
    if article:
        ld["@graph"].append({"@type": "Article", "headline": h1, "description": desc, "inLanguage": "fr", "datePublished": DATE, "dateModified": DATE, "mainEntityOfPage": url, "author": {"@type": "Organization", "name": "CVLibre"}, "publisher": {"@type": "Organization", "name": "CVLibre"}})
    ld["@graph"].append({"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(crumbs_ld)]})
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False, separators=(",", ":")) + "</script>", head, count=1, flags=re.S)
    rest = s[head_end:]
    a = rest.index("<main"); b = rest.index("</main>") + len("</main>")
    out = head + rest[:a] + main_html + rest[b:]
    assert "—" not in out and "–" not in out, url
    return out

def write(rel, s):
    d = os.path.join(ROOT, rel); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(s)

CR_HTML = '<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><a href="/recruteurs/">Espace recruteur</a>%s</nav>'
for g in GUIDES:
    url = BASE + g["slug"] + "/"
    body = nb(g["body"].strip())
    hs = []
    def h2(m):
        t = m.group(1); i = slugify(t); hs.append((i, t)); return '<h2 id="%s">%s</h2>' % (i, t)
    body = re.sub(r"<h2>(.*?)</h2>", h2, body)
    ol = "<ol>" + "".join('<li><a href="#%s">%s</a></li>' % (i, t) for i, t in hs) + "</ol>"
    others = [x for x in GUIDES if x is not g][:3]
    main = ('<main id="main" class="blog cat-cv">\n  <header class="post-hero">\n    <div class="wrap post-hero-in">\n      <div class="post-hero-text">\n        '
            + CR_HTML % '<span aria-hidden="true">/</span><a href="/recruteurs/guides/">Guides</a>' +
            '\n        <span class="pill">Recruteurs</span>\n        <h1>%s</h1>\n        <p class="standfirst">%s</p>\n'
            '        <p class="meta">%d min de lecture<span aria-hidden="true"> · </span>Mis à jour le %s<span aria-hidden="true"> · </span>Rédigé avec l\'aide de l\'IA</p>\n'
            '        <p class="hero-cta-cv" style="margin:16px 0 0"><a class="btn" href="/recruteurs/#rc-start">Publier une offre gratuitement</a></p>\n'
            '      </div>\n      <div class="post-cover">%s</div>\n    </div>\n  </header>\n'
            '  <div class="wrap post-grid">\n    <aside class="toc" aria-label="Sommaire">\n      <details class="toc-m"><summary>Sommaire</summary>%s</details>\n      <div class="toc-d"><p class="toc-h">Dans cet article</p>%s</div>\n    </aside>\n'
            '    <article class="prose">\n%s\n    </article>\n  </div>\n'
            '  <section class="wrap rel" aria-labelledby="rel-h"><h2 id="rel-h">Autres guides pour recruter</h2><div class="b-grid">\n%s\n  </div></section>\n  %s\n</main>') % (
            nb(E_(g["h1"])), nb(E_(g["desc"])), mins(g["body"]), DATE_TXT, COVER, ol, ol, body, "\n".join(card(x) for x in others), CTA)
    s = page(url, g["title"], g["h1"], g["desc"], [("Accueil", "https://cvlibre.com/"), ("Espace recruteur", "https://cvlibre.com/recruteurs/"), ("Guides", BASE), (g["h1"], url)],
             None, main)
    write("recruteurs/guides/" + g["slug"], s)
    print("ok", g["slug"], mins(g["body"]), "min")

# page d'accueil des guides
hub_desc = "Rédiger une offre, connaître les règles, trier les CV, mener un entretien, publier gratuitement : les guides pratiques de CVLibre pour recruter, même sans service RH."
main = ('<main id="main" class="blog cat-cv">\n  <header class="post-hero">\n    <div class="wrap post-hero-in" style="grid-template-columns:1fr">\n      <div class="post-hero-text">\n        '
        + CR_HTML % "" +
        '\n        <h1>Guides pour recruter</h1>\n        <p class="standfirst">%s</p>\n'
        '        <p class="hero-cta-cv" style="margin:16px 0 0"><a class="btn" href="/recruteurs/#rc-start">Publier une offre gratuitement</a></p>\n'
        '      </div>\n    </div>\n  </header>\n  <section class="wrap rel"><div class="b-grid">\n%s\n  </div></section>\n  %s\n</main>') % (nb(E_(hub_desc)), "\n".join(card(x) for x in GUIDES), CTA)
write("recruteurs/guides", page(BASE, "Guides pour recruter : offre, CV, entretien", "Guides pour recruter", hub_desc,
      [("Accueil", "https://cvlibre.com/"), ("Espace recruteur", "https://cvlibre.com/recruteurs/"), ("Guides", BASE)], None, main, article=False))
# sitemap
sm = os.path.join(ROOT, "sitemap.xml"); x = open(sm, encoding="utf-8").read()
for u in [BASE] + [BASE + g["slug"] + "/" for g in GUIDES]:
    if u not in x:
        x = x.replace("</urlset>", "  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n</urlset>" % (u, DATE), 1)
open(sm, "w", encoding="utf-8").write(x)
print("hub ok")

sys.path.insert(0, os.path.join(ROOT, "tools/fr"))
import guides_hreflang; guides_hreflang.run()
