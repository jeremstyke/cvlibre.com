# -*- coding: utf-8 -*-
"""31 déc 2026 : liens de langue (hreflang) entre les guides recruteurs français et anglais. Appelé à la fin des deux générateurs."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = {"rediger-une-offre-d-emploi": "how-to-write-a-job-posting", "mentions-obligatoires-interdites-offre-emploi": "what-not-to-put-in-a-job-posting", "recruter-sans-service-rh": "hiring-without-hr", "trier-les-cv": "how-to-screen-resumes", "mener-un-entretien-d-embauche": "how-to-interview-candidates", "ou-publier-une-offre-d-emploi-gratuitement": "where-to-post-jobs-for-free", "": ""}
def fix(path, fr, en):
    if not os.path.exists(path): return
    s = open(path, encoding="utf-8").read()
    s = re.sub(r'<link rel="alternate" hreflang="[^"]+" href="[^"]*">\n?', "", s)
    alt = '<link rel="alternate" hreflang="fr" href="https://cvlibre.com/recruteurs/guides/%s">\n<link rel="alternate" hreflang="en" href="https://cvlibre.com/en/employers/guides/%s">\n<link rel="alternate" hreflang="x-default" href="https://cvlibre.com/recruteurs/guides/%s">\n' % (fr, en, fr)
    s = s.replace('<link rel="canonical"', alt + '<link rel="canonical"', 1)
    open(path, "w", encoding="utf-8").write(s)
def run():
    for fr, en in M.items():
        f1 = fr + "/" if fr else ""; e1 = en + "/" if en else ""
        fix(os.path.join(ROOT, "recruteurs/guides", f1, "index.html"), f1, e1)
        fix(os.path.join(ROOT, "en/employers/guides", e1, "index.html"), f1, e1)
if __name__ == "__main__": run()
