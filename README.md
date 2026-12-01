# netoffres-site

Site vitrine de Net'Offres (https://netoffres.fr), HTML/CSS statique servi par GitHub Pages.

| Fichier | Contenu |
|---|---|
| `index.html` | Accueil : promesse, fonctionnement, 4 formules, essai 7 jours (formulaire Tally), questions |
| `mentions-legales.html`, `cgv.html`, `confidentialite.html` | Pages légales (les champs `[…]` en jaune sont à compléter) |
| `style.css` | Couleurs #13233F (bleu nuit) et #C9A46A (or), mise en page mobile |
| `CNAME` | Domaine personnalisé `netoffres.fr` pour GitHub Pages |

## Formulaire Tally (à créer dans Tally, puis identifiant `BEkxj4`, intégré dans `index.html`)

Les intitulés comptent : l'import automatique (`tally_import.py` dans boamp_alertes) reconnaît les questions par leur titre.

| Question (titre exact) | Type Tally | Obligatoire |
|---|---|---|
| Nom | Texte court | oui |
| Société | Texte court | oui |
| E-mail | E-mail | oui |
| Téléphone | Téléphone | non |
| Formule | Choix unique : Nettoyage, Essentiel, Premium, Max | oui |
| Métiers | Cases à cocher : Nettoyage, Peinture, Plomberie / chauffage, Électricité, Couverture / charpente, Maçonnerie / gros œuvre, Menuiserie, Plâtrerie / isolation, Films & vitrage | oui |
| Départements | Texte court (ex. « 75, 92, 93 ») | oui |
| Types d'alertes | Cases à cocher : Tous les marchés, Petits marchés, Sous-traitance | oui |
| CGV | Case à cocher « J'accepte les conditions générales de vente » (lien vers /cgv.html) | oui |

## Mise en ligne (faite le 01/12/2026)

1. Activer GitHub Pages sur la branche `main` (Settings > Pages), domaine `netoffres.fr`, « Enforce HTTPS ».
2. Chez OVH, zone DNS de netoffres.fr : **ne modifier que les enregistrements du site**, jamais les MX
   (mx1/mx2/mx3.mail.ovh.net) ni les TXT SPF / DKIM / DMARC (mails Brevo et OVH) :
   - remplacer l'enregistrement A actuel de `netoffres.fr` (213.186.33.5, hébergement OVH) par
     185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 ;
   - `www` : CNAME vers `mozzazz.github.io.`

## Parcours (branche `parcours`)

| Page | Contenu |
|---|---|
| `index.html` | « Vous êtes… ? » : particulier ou professionnel |
| `particuliers.html` | 3 étapes, formulaire Tally `PARTICULIERS_FORM_ID` (à remplacer dans le script en bas de page), mention RGPD |
| `pros.html` | Étape 1 métiers, étape 2 formules adaptées, étape 3 formulaire BEkxj4 pré-rempli |

Pré-remplissage (pros.html) : le site ajoute `?formule=Premium&metiers=Peinture, Électricité` à l'adresse du formulaire.
Dans Tally, ajouter un bloc **Champs cachés** (Hidden fields) avec les deux champs `formule` et `metiers` ;
l'import les lit comme les questions visibles (titres « formule » et « metiers »).

Formulaire Tally « particuliers » (titres exacts, reconnus par `particuliers.py` dans boamp_alertes) :

| Question | Type Tally | Obligatoire |
|---|---|---|
| Nom | Texte court | oui |
| Téléphone | Téléphone | oui |
| E-mail | E-mail | oui |
| Code postal | Texte court | oui |
| Type de travaux | Choix unique : Nettoyage, Peinture, Plomberie / chauffage, Électricité, Couverture / charpente, Maçonnerie / gros œuvre, Menuiserie, Plâtrerie / isolation, Films & vitrage | oui |
| Description | Texte long | oui |
| Délai | Choix unique : Urgent, Sous 1 mois, Sous 3 mois, Pas pressé | oui |
| Budget | Texte court | non |
| Consentement | Case à cocher « J'accepte que ma demande et mes coordonnées soient transmises à 3 professionnels au maximum de mon secteur, qui pourront me recontacter » | oui |
