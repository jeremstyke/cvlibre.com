# -*- coding: utf-8 -*-
"""31 déc 2026 (Jeremy) : assets/en/employers.js fabriqué depuis assets/recruteurs.js (espace employeur anglais, entreprise avec EIN).
Relancer après chaque changement de recruteurs.js : python3 tools/en/employers_js.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s = open(os.path.join(ROOT, "assets/recruteurs.js"), encoding="utf-8").read()
R = [
 ('/* Espace recruteurs : publier une offre (gratuit), suivre sa validation, la modifier ou la retirer. */', '/* English (US) employer space, made by tools/en/employers_js.py from assets/recruteurs.js. Do not edit by hand. */'),
 ('"En cours de vérification"', '"Under review"'), ('approved: "En ligne"', 'approved: "Online"'), ('rejected: "Refusée"', 'rejected: "Rejected"'), ('closed: "Retirée"', 'closed: "Closed"'),
 ('$("#rc-contract").value = "CDI";', '$("#rc-contract").value = "Full-time";'),
 ('k === "contract" ? "CDI" : ""', 'k === "contract" ? "Full-time" : ""'),
 ('"Publier une offre"', '"Post a job"'), ('"Envoyer pour vérification"', '"Send for review"'),
 ('"Remplissez l\'entreprise, l\'intitulé, la ville et la description."', '"Fill in the company, job title, city and description."'),
 ('"La description est trop courte : décrivez les missions et le profil recherché (80 caractères minimum)."', '"The description is too short: describe the duties and requirements (80 characters minimum)."'),
 ('"Le lien pour postuler doit commencer par https://"', '"The application link must start with https://"'),
 ('"Cochez la case de certification pour envoyer l\'offre."', '"Tick the confirmation box to send the job."'),
 ('msg.textContent = "Envoi...";', 'msg.textContent = "Sending...";'),
 ('"Indiquez d\'abord votre entreprise (SIREN ou SIRET)."', '"Add your company details first."'),
 ('"Vous avez publié beaucoup d\'offres aujourd\'hui. Réessayez demain."', '"You have posted many jobs today. Try again tomorrow."'),
 ('"L\'envoi a échoué. Vérifiez les champs et réessayez."', '"Sending failed. Check the fields and try again."'),
 ('"Merci ! Votre offre est en cours de vérification. Elle sera en ligne dès qu\'elle aura été validée."', '"Thank you! Your job is under review. It will go live once approved."'),
 ('"Merci ! Votre offre est en cours de vérification. Elle sera en ligne dès qu\'elle aura été validée, en général dans la journée."', '"Thank you! Your job is under review. It will go live once approved, usually within a day."'),
 ('"Chargement impossible pour le moment."', '"Cannot load right now."'),
 ('"Aucune offre pour l\'instant. Publiez votre première offre, c\'est gratuit."', '"No jobs yet. Post your first job, it\'s free."'),
 ('"Expirée"', '"Expired"'), ('" jusqu\'au "', '" until "'), ('toLocaleDateString("fr-FR")', 'toLocaleDateString("en-US")'),
 ('"👁 Vue " + v + " fois · 👆 " + k + " clic" + (k > 1 ? "s" : "") + " sur Postuler"', '"👁 Viewed " + v + " times · 👆 " + k + " click" + (k === 1 ? "" : "s") + " on Apply"'),
 ('"Republier" : "Modifier"', '"Repost" : "Edit"'),
 ('"Modifier l\'offre"', '"Edit the job"'), ('"Envoyer la modification"', '"Send the changes"'),
 ('"Après modification, l\'offre repasse en vérification avant d\'être de nouveau en ligne."', '"After editing, the job goes back under review before it is online again."'),
 ('cb.textContent = "Candidatures";', 'cb.textContent = "Applications";'),
 ('cb.textContent = "Candidatures (" + x.count + ")"', 'cb.textContent = "Applications (" + x.count + ")"'),
 ('btn.textContent = "Candidatures (" + r.data.length + ")"', 'btn.textContent = "Applications (" + r.data.length + ")"'),
 ('cl.textContent = "Retirer";', 'cl.textContent = "Close";'), ('cl.textContent = "Confirmer";', 'cl.textContent = "Confirm";'),
 ('cl.textContent = "Échec"', 'cl.textContent = "Failed"'),
 ('nouvelle: "Nouvelle", vue: "Vue", retenue: "Retenue", refusee: "Refusée"', 'nouvelle: "New", vue: "Seen", retenue: "Shortlisted", refusee: "Rejected"'),
 ('"<p class=\'hint\'>CV non fourni.</p>"', '"<p class=\'hint\'>No resume provided.</p>"'),
 ("<b>Expériences</b>", "<b>Experience</b>"), ("<b>Formation</b>", "<b>Education</b>"), ("<b>Compétences</b>", "<b>Skills</b>"), ("<b>Langues</b>", "<b>Languages</b>"),
 ('"<p class=\'hint\'>Chargement des candidatures...</p>"', '"<p class=\'hint\'>Loading applications...</p>"'),
 ('"<p class=\'hint\'>Chargement impossible pour le moment.</p>"', '"<p class=\'hint\'>Cannot load right now.</p>"'),
 ('"<p class=\'hint\'>Aucune candidature pour l\'instant. Les candidats postulent avec leur CV CVLibre depuis la page de l\'offre.</p>"', '"<p class=\'hint\'>No applications yet. Candidates apply with their CVLibre resume from the job page.</p>"'),
 ('encodeURIComponent("Votre candidature : " + o.title)', 'encodeURIComponent("Your application: " + o.title)'),
 ("aria-label='Statut de la candidature'", "aria-label='Application status'"),
 ('data-del>Supprimer</button>', 'data-del>Delete</button>'), ('"Confirmer la suppression"', '"Confirm delete"'),
 ('"Aucune candidature avec ce statut."', '"No applications with this status."'),
 ('"Aucune candidature pour l\'instant. Les candidats postulent avec leur CV CVLibre depuis la page de votre offre."', '"No applications yet. Candidates apply with their CVLibre resume from your job page."'),
 ('t.textContent = "Candidatures" + (n ? " (" + n + ")" : "");', 't.textContent = "Applications" + (n ? " (" + n + ")" : "");'),
 ('"Non renseigné"', '"Not provided"'),
 ('"Ce logo est trop lourd. Essayez une image plus simple."', '"This logo is too large. Try a simpler image."'),
 ('"Logo prêt. Pensez à enregistrer votre fiche."', '"Logo ready. Remember to save your profile."'),
 ('"Cette image ne peut pas être lue. Choisissez un fichier JPG ou PNG."', '"This image cannot be read. Choose a JPG or PNG file."'),
 ('m.textContent = "Enregistrement...";', 'm.textContent = "Saving...";'),
 ('"Ce logo est trop lourd." : "L\'enregistrement a échoué. Réessayez."', '"This logo is too large." : "Saving failed. Try again."'),
 ('"Fiche enregistrée. Elle apparaît sur vos offres et sur votre page entreprise."', '"Profile saved. It shows on your jobs and on your company page."'),
 ('"Entreprise vérifiée. Complétez votre fiche, puis publiez votre première offre."', '"Business details saved. Complete your profile, then post your first job."'),
 ('"Modifier mon entreprise" : "Votre entreprise"', '"Change business details" : "Your company"'),
 ('$("#co-page").href = "/entreprise/?e=" + encodeURIComponent(c.slug || "");', '$("#co-page").href = "/en/company/?c=" + encodeURIComponent(c.slug || "");'),
 ('localStorage.setItem("cvlibre.mo"', 'localStorage.setItem("cvlibre.en.mo"'),
]
for a, b in R:
    if a not in s: print("absent :", a[:70]); continue
    s = s.replace(a, b)
# entreprise américaine (EIN, contrôle manuel) au lieu du SIREN vérifié par l'annuaire
s = re.sub(r'  var CE = \{.*?\};\n', '  var CE = { name: "Enter your legal business name.", ein: "Enter a valid 9-digit EIN (for example 12-3456789).", fr: "This account is a French employer account.", save: "Saving failed. Try again." };\n', s, count=1, flags=re.S)
s = s.replace('''    $("#co-siren").textContent = c.siren.replace(/(\\d{3})(\\d{3})(\\d{3})/, "$1 $2 $3");''', '''    $("#co-siren").textContent = String(c.reg_no || "").replace(/^(\\d{2})(\\d{7})$/, "$1-$2");
    $("#co-vline").textContent = c.verified_at ? "✅ Verified employer: " + c.name : "⏳ Business details will be checked with your first job: " + c.name;''')
s = s.replace('''    if (on && edit && CO) { $("#rc-co-num").value = CO.siret || CO.siren; $("#rc-co-contact").value = CO.contact_name || ""; $("#rc-co-phone").value = CO.phone || ""; }''', '''    if (on && edit && CO) { $("#rc-co-name").value = CO.name || ""; $("#rc-co-num").value = String(CO.reg_no || "").replace(/^(\\d{2})(\\d{7})$/, "$1-$2"); $("#rc-co-addr").value = CO.address || ""; $("#rc-co-city").value = CO.city || ""; $("#rc-co-contact").value = CO.contact_name || ""; $("#rc-co-phone").value = CO.phone || ""; }''')
a = s.index('  $("#rc-co-form").addEventListener("submit"'); b = s.index('  $("#rc-login")')
s = s[:a] + '''  $("#rc-co-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $("#rc-co-num").value.replace(/\\D/g, ""), nm = $("#rc-co-name").value.trim(), m = $("#rc-co-msg"), b = $("#rc-co-go");
    if (nm.length < 2) { m.textContent = CE.name; return; }
    if (n.length !== 9) { m.textContent = CE.ein; return; }
    b.disabled = true; m.textContent = "Saving...";
    A.sb.rpc("company_save_us", { p_name: nm, p_ein: n, p_address: $("#rc-co-addr").value.trim() || null, p_city: $("#rc-co-city").value.trim() || null, p_contact: $("#rc-co-contact").value.trim() || null, p_phone: $("#rc-co-phone").value.trim() || null }).then(function (r) {
      b.disabled = false;
      var j = r.data || {};
      if (r.error || !j.ok) { m.textContent = CE[j.error] || CE.save; return; }
      m.textContent = ""; stat("rc_company");
      A.sb.from("companies").select("*").eq("user_id", A.user().id).maybeSingle().then(function (x) {
        if (x.data) showCo(x.data); step(false); var wasFirst = first; load(); tab("co"); first = false;
        if (wasFirst) $("#co-msg").textContent = "Business details saved. Complete your profile, then post your first job.";
      });
    });
  });
''' + s[b:]
# un compte entreprise française ne s'affiche pas dans l'espace américain
s = s.replace('''      if (x.data) { showCo(x.data); step(false); load(); } else step(true);''', '''      if (x.data && x.data.country === "FR") { location.replace("/recruteurs/"); return; }
      if (x.data) { showCo(x.data); step(false); load(); } else step(true);''')
s = s.replace('''.insert(Object.assign({ user_id: u.id }, d))''', '''.insert(Object.assign({ user_id: u.id, country: "US" }, d))''')
left = [x for x in re.findall(r'"[^"]*"', s) if re.search(r'[éèàùç]|\b(Votre|Vous|offre|candidat|entreprise|Chargement|Aucune|Merci)\b', x)]
if left: print("Reste du français :", left[:10])
open(os.path.join(ROOT, "assets/en/employers.js"), "w", encoding="utf-8").write(s)
print("ok")
