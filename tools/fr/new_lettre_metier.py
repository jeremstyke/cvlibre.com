"""Crée un article blog/lettre-de-motivation-<métier>/ à partir de blog/lettre-de-motivation-sans-experience/ (1er janv. 2027, Jeremy : point 2 du plan 50 000 visiteurs).
Usage : python3 tools/fr/new_lettre_metier.py article.json
JSON : liste d'objets slug, title, h1, desc, card_desc, date, date_txt, poste (pré-rempli dans l'outil), body (HTML, avec des <h2>), faq [[question, réponse], ...]."""
import json, re, sys, os, html, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = "blog/lettre-de-motivation-sans-experience"
T = open(os.path.join(ROOT, SRC, "index.html"), encoding="utf-8").read()
OT = "Lettre de motivation sans expérience : 2 modèles"
OD = "Comment écrire une lettre de motivation quand on débute : ce qu'on peut valoriser, la bonne structure, et deux modèles prêts à adapter."
from urllib.parse import quote
def slugify(t):
    t = unicodedata.normalize("NFD", html.unescape(re.sub("<[^>]+>", "", t))).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")
for a in json.load(open(sys.argv[1], encoding="utf-8")):
    s = T; url = f"https://cvlibre.com/blog/{a['slug']}/"
    for old, new in ((OT, a["h1"]), (OD, a["desc"])):
        for o, n in ((old, new), (old.replace(" : ", "&nbsp;: "), new.replace(" : ", "&nbsp;: ")), (html.escape(old), html.escape(new)), (old.replace("'", "&#x27;"), new.replace("'", "&#x27;")), (old.replace("'", "&#39;"), new.replace("'", "&#39;"))):
            s = s.replace(o, n)
    s = s.replace(a["h1"] + " | CVLibre", a["title"] + " | CVLibre")
    s = s.replace("https://cvlibre.com/blog/lettre-de-motivation-sans-experience/", url)
    s = s.replace('"datePublished":"2026-11-11","dateModified":"2026-11-11"', f'"datePublished":"{a["date"]}","dateModified":"{a["date"]}"')
    s = s.replace("Mis à jour le 11 novembre 2026", "Mis à jour le " + a["date_txt"])
    s = s.replace('<a class="btn" href="/lettre-de-motivation/">Écrire ma lettre gratuitement</a>', f'<a class="btn" href="/lettre-de-motivation/?poste={quote(a["poste"])}">Écrire ma lettre gratuitement</a>', 1)
    body = a["body"]; hs = []
    def h2(m):
        t = m.group(1); i = slugify(t); hs.append((i, t)); return f'<h2 id="{i}">{t}</h2>'
    body = re.sub(r"<h2>(.*?)</h2>", h2, body)
    if a.get("faq"):
        body += '\n<h2 id="questions-frequentes">Questions fréquentes</h2>\n' + "".join(f"<h3>{html.escape(q)}</h3>\n<p>{html.escape(r)}</p>\n" for q, r in a["faq"])
        hs.append(("questions-frequentes", "Questions fréquentes"))
        ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in a["faq"]]}
        s = s.replace("</head>", '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace("<", "\\u003c") + "</script>\n</head>", 1)
    words = len(re.sub("<[^>]+>", " ", body).split())
    s = re.sub(r'<p class="meta">\d+ min de lecture', f'<p class="meta">{max(3, round(words / 200))} min de lecture', s, count=1)
    ol = "<ol>" + "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in hs) + "</ol>"
    s = re.sub(r'(<details class="toc-m"><summary>Sommaire</summary>)<ol>.*?</ol>', lambda m: m.group(1) + ol, s, count=1, flags=re.S)
    s = re.sub(r'(<p class="toc-h">Dans cet article</p>)<ol>.*?</ol>', lambda m: m.group(1) + ol, s, count=1, flags=re.S)
    p = s.index('<article class="prose">') + len('<article class="prose">'); q = s.index("</article>")
    s = s[:p] + "\n" + body.strip() + "\n    " + s[q:]
    head = s[:s.index("<main")]
    assert "sans expérience" not in s[s.index("<main"):s.index('<section class="wrap rel"')] or "sans expérience" in body, "reste de l'ancien article"
    assert OT not in s and "—" not in s and "–" not in s, a["slug"]
    d = os.path.join(ROOT, "blog", a["slug"]); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(s)
    # carte en tête du blog (même illustration que la page)
    bi = os.path.join(ROOT, "blog/index.html"); b = open(bi, encoding="utf-8").read()
    if f'href="/blog/{a["slug"]}/"' not in b:
        cov = re.search(r'<div class="post-cover">(.*?)</div>', s, re.S).group(1)
        card = (f'<a class="card cat-lettre" href="/blog/{a["slug"]}/" data-cat="Lettre de motivation">\n      <span class="card-cover">{cov}</span>\n'
                f'      <span class="card-body"><span class="pill">Lettre de motivation</span><strong class="card-title">{a["h1"].replace(" : ", "&nbsp;: ")}</strong><span class="card-desc">{html.escape(a.get("card_desc", a["desc"])).replace(" : ", "&nbsp;: ")}</span><span class="card-meta">{max(3, round(words / 200))} min de lecture</span></span>\n    </a>\n')
        i = b.index('<a class="card ', b.index('class="b-grid'))
        b = b[:i] + card + b[i:]; open(bi, "w", encoding="utf-8").write(b)
    sm = os.path.join(ROOT, "sitemap.xml"); x = open(sm, encoding="utf-8").read()
    if url not in x:
        x = x.replace('  <url><loc>https://cvlibre.com/blog/</loc></url>', f'  <url><loc>https://cvlibre.com/blog/</loc></url>\n  <url><loc>{url}</loc><lastmod>{a["date"]}</lastmod></url>', 1)
        open(sm, "w", encoding="utf-8").write(x)
    print("ok", a["slug"], words, "mots")
