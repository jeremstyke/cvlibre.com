# -*- coding: utf-8 -*-
"""31 déc 2026 (Jeremy, refus AdSense « contenu à faible valeur informative ») :
ajoute un vrai guide (comment ça marche, conseils, questions fréquentes) sous les pages outils trop pauvres en texte,
crée les pages « À propos » FR et EN et les relie dans le pied de page. Relançable : rien n'est ajouté deux fois.
Pas de tiret long ni demi-cadratin. Ni nom ni adresse de Jeremy."""
import os, re, glob, json, html
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MARK = "<!-- guide-outil -->"

def faq_ld(qs):
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub("<[^>]+>", "", a)}} for q, a in qs]}, ensure_ascii=False) + "</script>"

def bloc(titre, intro, sections, qs, faq_t):
    h = MARK + '\n<section class="wrap prose guide-outil" style="max-width:760px;margin:48px auto 24px">\n<h2>%s</h2>\n<p>%s</p>\n' % (titre, intro)
    for t, ps in sections:
        h += "<h3>%s</h3>\n" % t + "".join("<p>%s</p>\n" % p if not p.startswith("<ul>") else p + "\n" for p in ps)
    if qs:
        h += "<h3>%s</h3>\n" % faq_t + "".join("<details><summary>%s</summary><p>%s</p></details>\n" % (q, a) for q, a in qs)
    return h + "</section>\n" + (faq_ld(qs) if qs else "") + "\n"

P = {
"mes-offres": bloc("Comment fonctionnent « Mes offres du jour » ?",
  "Mes offres du jour rassemble chaque jour les offres d'emploi qui correspondent le mieux à votre CV, près de chez vous. Au lieu de relancer la même recherche tous les matins, vous retrouvez ici une sélection classée, avec pour chaque offre un pourcentage de correspondance.",
  [("D'où vient le pourcentage de correspondance ?", ["Il compare les mots de votre CV (titre, compétences, expériences, formation) avec ceux de l'offre. Plus le métier et les compétences demandées se retrouvent dans votre CV, plus le score est élevé. Le calcul se fait dans votre navigateur : votre CV n'est pas envoyé pour ce classement."]),
   ("Comment améliorer vos résultats", ["<ul><li>Indiquez clairement le métier visé dans le titre de votre CV.</li><li>Ajoutez votre ville pour voir les offres proches.</li><li>Listez les compétences avec les mots utilisés dans les annonces de votre métier.</li><li>Pour une offre précise, utilisez « Adapter mon CV » avant de postuler.</li></ul>"]),
   ("Après avoir postulé", ["Chaque candidature peut être ajoutée à votre <a href=\"/candidatures/\">suivi de candidatures</a>, qui vous rappelle le jour où relancer. Pour préparer la suite, entraînez-vous avec l'<a href=\"/entrainement-entretien/\">entraînement à l'entretien</a> et lisez notre guide <a href=\"/blog/reussir-entretien-embauche/\">réussir son entretien d'embauche</a>."])],
  [("Faut-il un compte ?", "Non. Votre CV reste sur votre appareil. Un compte gratuit, sans mot de passe, permet seulement de le retrouver sur un autre appareil."),
   ("D'où viennent les offres ?", "Des offres publiées sur CVLibre par des entreprises vérifiées (SIREN contrôlé), et d'offres de partenaires comme Careerjet et La bonne alternance. Pour ces dernières, vous postulez sur le site d'origine."),
   ("Les offres changent-elles chaque jour ?", "Oui : la sélection est recalculée à chaque visite avec les offres les plus récentes.")], "Questions fréquentes"),
"candidatures": bloc("Bien suivre ses candidatures",
  "Quand on postule à plusieurs offres, on oublie vite à qui on a écrit et quand relancer. Le suivi de candidatures de CVLibre garde tout au même endroit : l'entreprise, le poste, la date d'envoi, le statut et la date de relance.",
  [("Quand relancer ?", ["Après une candidature sans réponse, une relance au bout de 7 à 10 jours est bien perçue. Après un entretien, envoyez un mail de remerciement le jour même ou le lendemain. Le suivi calcule la date pour vous et l'affiche en orange le jour venu."]),
   ("Les statuts", ["<ul><li><strong>Envoyée</strong> : la candidature est partie.</li><li><strong>Relancée</strong> : vous avez relancé, une nouvelle date est prévue.</li><li><strong>Entretien</strong> : un rendez-vous est obtenu.</li><li><strong>Offre</strong> : l'entreprise vous propose le poste.</li><li><strong>Refus</strong> : la candidature est close, pensez à demander un retour.</li></ul>"]),
   ("Relancer sans déranger", ["Restez court : rappelez le poste, votre motivation et votre disponibilité. Une relance suffit, deux au maximum. Nos modèles : <a href=\"/blog/relancer-une-candidature/\">relancer une candidature</a> et <a href=\"/relance-apres-entretien/\">relance après un entretien</a>."])],
  [("Mes candidatures sont-elles enregistrées en ligne ?", "Par défaut, elles restent sur votre appareil. Avec un compte gratuit, elles sont aussi sauvegardées et vous pouvez recevoir un e-mail le jour de la relance."),
   ("Puis-je être prévenu le jour de la relance ?", "Oui, par une notification de votre navigateur ou de l'appli iPhone, et par e-mail si vous avez un compte."),
   ("Combien de candidatures envoyer ?", "Mieux vaut quelques candidatures soignées par semaine qu'un envoi massif du même CV. Voir notre guide <a href=\"/blog/organiser-sa-recherche-d-emploi/\">organiser sa recherche d'emploi</a>.")], "Questions fréquentes"),
"entrainement-entretien": bloc("Pourquoi s'entraîner à l'entretien à voix haute ?",
  "Une réponse qui paraît claire dans la tête l'est rarement du premier coup à l'oral. S'entraîner sur de vraies questions permet de trouver ses mots, de préparer des exemples concrets et d'arriver plus sereinement le jour J.",
  [("Comment se déroule l'entraînement", ["Vous indiquez le poste visé et votre niveau, et vous pouvez coller le texte de l'offre. L'IA prépare 6 questions proches de celles d'un vrai recruteur. Pour chaque réponse, vous recevez une note sur 10, ce qui va, ce qu'il faut améliorer et un exemple de réponse plus forte."]),
   ("Répondre avec la bonne méthode", ["Une réponse convaincante tient en trois temps : la situation, ce que vous avez fait, le résultat obtenu. Préparez trois ou quatre exemples vécus : ils serviront pour presque toutes les questions. Notre guide des <a href=\"/blog/entretien-embauche-questions/\">questions d'entretien d'embauche</a> détaille les plus fréquentes."]),
   ("Avant le jour J", ["Relisez l'offre et votre CV, renseignez-vous sur l'entreprise et préparez deux questions à poser à la fin. Pour un entretien à distance, lisez <a href=\"/blog/entretien-en-visio/\">réussir un entretien en visio</a>, et pour la question d'ouverture, <a href=\"/blog/se-presenter-en-entretien/\">comment se présenter</a>."])],
  [("Mes réponses sont-elles conservées ?", "Non. Elles sont envoyées à l'IA pour être évaluées, puis ne sont pas gardées."),
   ("Puis-je répondre à voix haute ?", "Oui : sur ordinateur et sur téléphone, utilisez le micro de votre clavier ou de l'appli iPhone CVLibre."),
   ("Est-ce gratuit ?", "Oui, l'entraînement est gratuit et sans inscription.")], "Questions fréquentes"),
"offres-emploi": bloc("Trouver une offre d'emploi près de chez vous",
  "CVLibre regroupe des offres d'emploi partout en France : celles publiées directement par des entreprises vérifiées, et celles de partenaires spécialisés. Vous pouvez filtrer par métier, ville, rayon en kilomètres, type de contrat et temps de travail.",
  [("Les offres publiées sur CVLibre", ["Les entreprises qui publient sur CVLibre indiquent leur SIREN ou leur SIRET, vérifié automatiquement dans l'annuaire officiel des entreprises, et chaque offre est relue avant publication. Vous pouvez y postuler directement avec votre CV CVLibre."]),
   ("Bien chercher", ["<ul><li>Commencez par le nom du métier tel qu'il apparaît dans les annonces.</li><li>Élargissez le rayon si vous trouvez peu d'offres.</li><li>Créez une alerte pour recevoir les nouvelles offres, au plus un e-mail par jour.</li></ul>"]),
   ("Avant de postuler", ["Adaptez le titre et les compétences de votre CV à l'offre, et préparez une lettre courte. Nos guides : <a href=\"/blog/organiser-sa-recherche-d-emploi/\">organiser sa recherche d'emploi</a>, <a href=\"/blog/candidature-spontanee/\">la candidature spontanée</a> et <a href=\"/blog/inscription-france-travail/\">s'inscrire à France Travail</a>."])],
  [("Faut-il un compte pour postuler ?", "Non pour les offres externes, que vous ouvrez sur le site d'origine. Pour les offres publiées sur CVLibre, vous postulez avec votre CV, sans compte."),
   ("Les offres sont-elles à jour ?", "Oui, la recherche interroge les offres en cours à chaque fois. Les offres publiées sur CVLibre restent en ligne 60 jours au maximum."),
   ("Je suis recruteur, comment publier ?", "Depuis l'<a href=\"/recruteurs/\">espace recruteur</a>, gratuitement, après vérification de votre entreprise.")], "Questions fréquentes"),
"appli": bloc("Ce que permet l'appli CVLibre",
  "L'appli iPhone CVLibre reprend les outils du site pour les avoir toujours sous la main : créer et modifier son CV, l'exporter en PDF, écrire une lettre de motivation, chercher des offres d'emploi et suivre ses candidatures.",
  [("Les fonctions principales", ["<ul><li>CV : 4 modèles, 16 couleurs, PDF sans filigrane et sans mention CVLibre.</li><li>Offres d'emploi près de chez vous, avec un score de correspondance avec votre CV.</li><li>Alertes : une notification le matin ou un e-mail par jour au maximum.</li><li>Suivi de candidatures, avec rappel le jour de la relance.</li><li>Entraînement à l'entretien : répondez à voix haute, l'IA joue le recruteur.</li><li>Conseils et guides pour l'entretien, la recherche d'emploi et France Travail.</li></ul>"]),
   ("Vos données", ["Votre CV et vos candidatures restent sur votre téléphone. Un compte gratuit, sans mot de passe, permet de les retrouver aussi sur le site. Vous pouvez supprimer votre compte vous-même à tout moment."])],
  [], ""),
}
P_EN = {
"en/application-tracker": bloc("How to track your job applications",
  "When you apply to several jobs, it is easy to forget who you wrote to and when to follow up. The CVLibre application tracker keeps everything in one place: the company, the job, the date you applied, the status and the follow-up date.",
  [("When to follow up", ["After applying with no answer, a follow-up after 7 to 10 days is well received. After an interview, send a thank-you email the same day or the next. The tracker works out the date and highlights it in orange on the day."]),
   ("Following up without being pushy", ["Keep it short: the job, your interest and your availability. One follow-up is usually enough, two at most. Templates: <a href=\"/en/thank-you-email-after-interview/\">thank-you email after an interview</a> and <a href=\"/en/interview-follow-up-email/\">interview follow-up email</a>."])],
  [("Are my applications saved online?", "By default they stay on your device. With a free account (no password), they are also saved and you can get an email on follow-up day."),
   ("How many applications should I send?", "A few tailored applications a week work better than sending the same resume everywhere.")], "Frequently asked questions"),
"en/interview-practice": bloc("Why practice your interview out loud?",
  "An answer that sounds clear in your head is rarely clear the first time you say it. Practicing on real questions helps you find your words, prepare concrete examples and feel calmer on the day.",
  [("How it works", ["Enter the job you are applying for and your level, and optionally paste the job posting. The AI prepares 6 questions close to a real recruiter's. For each answer you get a score out of 10, what works, what to improve and a stronger example answer."]),
   ("Answer with a simple method", ["A convincing answer has three parts: the situation, what you did, and the result. Prepare three or four real examples: they work for almost every question."])],
  [("Are my answers stored?", "No. They are sent to the AI to be assessed, then not kept."),
   ("Is it free?", "Yes, interview practice is free and needs no sign-up.")], "Frequently asked questions"),
"en/jobs": bloc("Finding a job near you",
  "CVLibre brings together job openings across the United States: jobs posted directly by verified employers, and jobs from partner job boards. Filter by job title, city, distance and hours.",
  [("Jobs posted on CVLibre", ["Employers who post on CVLibre are verified before their first job goes live, and every posting is reviewed. You can apply directly with your CVLibre resume."]),
   ("Searching well", ["<ul><li>Use the job title as it appears in postings.</li><li>Increase the distance if you find few jobs.</li><li>Create an alert to get new jobs, at most one email a day.</li></ul>"])],
  [("Do I need an account to apply?", "No. External jobs open on the original site, and jobs posted on CVLibre accept your resume without an account."),
   ("Are the jobs up to date?", "Yes, each search looks at current openings. Jobs posted on CVLibre stay online for 60 days at most.")], "Frequently asked questions"),
}

def ajouter(rel, h):
    f = os.path.join(ROOT, rel, "index.html"); s = open(f, encoding="utf-8").read()
    if MARK in s: return False
    s = s.replace("</main>", h + "</main>", 1); open(f, "w", encoding="utf-8").write(s); return True

for k, v in {**P, **P_EN}.items(): print(k, ajouter(k, v))

# Pages À propos
APROPOS = {
"fr": ("a-propos", "À propos de CVLibre", "CVLibre aide les candidats à créer un CV gratuit, à trouver des offres d'emploi qui leur correspondent et à préparer leurs candidatures, sans inscription obligatoire.",
"""<h1>À propos de CVLibre</h1>
<p>CVLibre est un site d'emploi gratuit pour les candidats. On y crée son CV en quelques minutes, on trouve des offres d'emploi près de chez soi, classées selon son CV, et on prépare ses candidatures : lettre de motivation, suivi des relances et entraînement à l'entretien.</p>
<h2>Notre idée</h2>
<p>Chercher un emploi est déjà assez difficile : un CV ne devrait pas être payant, ni marqué d'un filigrane, ni bloqué derrière une inscription. Sur CVLibre, le CV se télécharge en PDF gratuitement, sans mention du site, et reste sur votre appareil tant que vous ne créez pas de compte.</p>
<h2>D'où viennent les offres d'emploi</h2>
<ul><li><strong>Offres publiées sur CVLibre</strong> : déposées gratuitement par des entreprises dont le SIREN ou le SIRET est vérifié automatiquement dans l'annuaire officiel des entreprises. Chaque offre est relue avant d'être mise en ligne, et retirée après 60 jours.</li>
<li><strong>Offres de partenaires</strong> : Careerjet et La bonne alternance. Pour ces offres, vous postulez sur le site d'origine.</li></ul>
<h2>Nos guides et conseils</h2>
<p>Les guides du <a href="/blog/">blog</a> sont rédigés avec l'aide de l'IA, puis relus et vérifiés. Les informations sur les démarches (France Travail, droits, contrats) sont contrôlées sur les sites officiels comme service-public.gouv.fr et francetravail.fr, et la date de mise à jour figure sur chaque article. Ils sont pensés pour être concrets : des étapes, des exemples, des modèles.</p>
<h2>Gratuit pour les candidats</h2>
<p>Créer son CV, chercher des offres, postuler, suivre ses candidatures et s'entraîner à l'entretien sont gratuits. Les recruteurs publient aussi leurs offres gratuitement pour l'instant.</p>
<h2>Vos données</h2>
<p>Votre CV n'est pas revendu et n'est transmis à un recruteur que si vous postulez à son offre. Les détails sont dans la <a href="/confidentialite/">politique de confidentialité</a>. Vous pouvez supprimer votre compte vous-même à tout moment.</p>
<h2>Nous contacter</h2>
<p>Une question, une erreur dans une offre ou un guide : écrivez à <a href="mailto:contact@cvlibre.com">contact@cvlibre.com</a>.</p>"""),
"en": ("en/about", "About CVLibre", "CVLibre helps job seekers build a free resume, find jobs that fit them and prepare their applications, with no sign-up required.",
"""<h1>About CVLibre</h1>
<p>CVLibre is a free job site for job seekers. Build your resume in minutes, find jobs near you ranked for your resume, and prepare your applications: cover letter, follow-up tracking and interview practice.</p>
<h2>Our idea</h2>
<p>Looking for a job is hard enough: a resume should not cost money, carry a watermark or sit behind a sign-up wall. On CVLibre, your resume downloads as a free PDF with no branding, and stays on your device unless you create an account.</p>
<h2>Where the jobs come from</h2>
<ul><li><strong>Jobs posted on CVLibre</strong>: posted for free by employers who are verified before their first job goes live. Every posting is reviewed and removed after 60 days.</li>
<li><strong>Partner jobs</strong>: from Careerjet. You apply on the original site.</li></ul>
<h2>Our guides</h2>
<p>Our guides are written with the help of AI, then reviewed. Each one shows its update date and is designed to be practical: steps, examples and templates.</p>
<h2>Your data</h2>
<p>Your resume is never sold and is only sent to an employer when you apply to their job. Details are in our <a href="/en/privacy/">privacy policy</a>. You can delete your account yourself at any time.</p>
<h2>Contact</h2>
<p>A question, or a mistake in a job or a guide: email <a href="mailto:contact@cvlibre.com">contact@cvlibre.com</a>.</p>"""),
}
for lg, (rel, title, desc, body) in APROPOS.items():
    src = os.path.join(ROOT, "mentions-legales" if lg == "fr" else "en/privacy", "index.html"); s = open(src, encoding="utf-8").read()
    url = "https://cvlibre.com/" + rel + "/"
    s = re.sub(r"<title>.*?</title>", "<title>%s</title>" % html.escape(title + (" | CVLibre" if lg == "fr" else " | CVLibre")), s, flags=re.S)
    s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + html.escape(desc), s)
    s = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, s)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, s)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + html.escape(title), s)
    s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + html.escape(desc), s)
    s = re.sub(r'<link rel="alternate" hreflang[^>]*>\s*', "", s)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', "", s, flags=re.S)
    a = s.index("<main"); b = s.index("</main>") + 7
    s = s[:a] + '<main id="main" class="wrap prose legal" style="max-width:760px;padding:32px 20px 48px">\n' + body + "\n</main>" + s[b:]
    assert "—" not in s and "–" not in s and "Dacier" not in s and "Charantonnay" not in s
    os.makedirs(os.path.join(ROOT, rel), exist_ok=True); open(os.path.join(ROOT, rel, "index.html"), "w", encoding="utf-8").write(s)
    print("ok", rel)

# Pied de page : lien À propos
n = 0
for f in glob.glob(os.path.join(ROOT, "**/index.html"), recursive=True):
    s = open(f, encoding="utf-8").read(); o = s
    if '<a href="/mentions-legales/">Mentions légales</a>' in s and 'href="/a-propos/"' not in s:
        s = s.replace('<a href="/mentions-legales/">Mentions légales</a>', '<a href="/a-propos/">À propos</a>\n      <a href="/mentions-legales/">Mentions légales</a>', 1)
    if '<a href="/en/privacy/">' in s and 'href="/en/about/"' not in s and "/en/" in f.replace(ROOT, ""):
        s = re.sub(r'(<a href="/en/privacy/">)', r'<a href="/en/about/">About</a>\n      \1', s, count=1)
    if s != o: open(f, "w", encoding="utf-8").write(s); n += 1
print("pieds de page", n)
sm = os.path.join(ROOT, "sitemap.xml"); x = open(sm, encoding="utf-8").read()
for u in ["https://cvlibre.com/a-propos/", "https://cvlibre.com/en/about/"]:
    if u not in x: x = x.replace("</urlset>", "  <url><loc>%s</loc><lastmod>2026-12-31</lastmod></url>\n</urlset>" % u, 1)
open(sm, "w", encoding="utf-8").write(x)
