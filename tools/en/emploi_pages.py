# -*- coding: utf-8 -*-
"""31 déc 2026 (Jeremy) : pages anglaises du site d'emploi (offre, entreprise, employeurs), fabriquées à partir de en/jobs/index.html.
Usage : from emploi_pages import mk ; mk(chemin, titre, description, main_html, scripts, css)"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
T = open(os.path.join(ROOT, "en/jobs/index.html"), encoding="utf-8").read()
def mk(rel, title, desc, main, scripts, css=(), robots="index, follow", fr=None):
    s = T
    url = "https://cvlibre.com/" + rel
    s = re.sub(r"<title>.*?</title>", "<title>%s</title>" % title, s, count=1)
    s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % desc, s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % url, s, count=1)
    s = re.sub(r'<link rel="alternate" hreflang="en" href="[^"]*">', '<link rel="alternate" hreflang="en" href="%s">' % url, s, count=1)
    if fr: s = re.sub(r'(<link rel="alternate" hreflang="fr" href=")[^"]*', lambda m: m.group(1) + "https://cvlibre.com/" + fr, s, count=1); s = re.sub(r'(<link rel="alternate" hreflang="x-default" href=")[^"]*', lambda m: m.group(1) + "https://cvlibre.com/" + fr, s, count=1)
    else: s = re.sub(r'<link rel="alternate" hreflang="(fr|x-default)" href="[^"]*">\n?', "", s)
    s = re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="%s">' % robots, s, count=1)
    s = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % title, s, count=1)
    s = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % desc, s, count=1)
    s = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="%s">' % url, s, count=1)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', "", s, flags=re.S)
    s = s.replace(' aria-current="page"', "")
    for c in css: s = s.replace("</head>", '<link rel="stylesheet" href="%s">\n</head>' % c, 1)
    a = s.index("<main"); b = s.index("</main>") + 7
    s = s[:a] + main + s[b:]
    s = re.sub(r'<script src="/assets/en/offres\.js[^"]*"></script>', "", s)
    s = s.replace('<script src="/assets/nav.js', "".join('<script src="%s"%s></script>' % (x, "" if x.startswith("https://cdn") or "auth" in x or "code.js" in x else " defer") for x in scripts) + '\n<script src="/assets/nav.js', 1)
    assert "—" not in s and "–" not in s
    d = os.path.join(ROOT, rel); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(s)
    return s
