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

## Parcours (branche `parcours`) : assistant pas à pas

`assistant.js` : une question par écran, barre de progression, retour, glissement + fondu 250 ms, coche animée
après l'envoi du formulaire (message `Tally.FormSubmitted`), animations coupées si « réduire les animations » est actif.

| Page | Écrans |
|---|---|
| `index.html` | 2 cartes : particulier / professionnel |
| `pros.html` | métiers (plusieurs) → départements → types d'alertes (plusieurs) → formule adaptée → Tally BEkxj4 |
| `particuliers.html` | type de travaux → code postal (vérifié par geo.api.gouv.fr) → délai → description + budget → Tally 7X2NOR |

### Tally BEkxj4 (essai pro)

| Garder | Retirer | Champs cachés à créer (nom exact) |
|---|---|---|
| Nom, Société, E-mail, Téléphone, CGV | Formule, Métiers, Départements, Types d'alertes | `formule`, `metiers`, `departements`, `types` |

### Tally 7X2NOR (demande de particulier)

| Garder | Retirer | Champs cachés à créer (nom exact) |
|---|---|---|
| Nom, Téléphone, E-mail, Consentement | Code postal, Type de travaux, Description, Délai, Budget | `travaux`, `code_postal`, `delai`, `budget`, `description` |

Valeurs envoyées : `formule` = Nettoyage / Essentiel / Premium / Max ; `metiers` = libellés séparés par des virgules ;
`departements` = numéros séparés par des espaces ; `types` = tous / petits / sous-traitance ; `travaux` = un libellé de métier ;
`code_postal` = 5 chiffres ; `delai` = Urgent / Sous 1 mois / Sous 3 mois / Pas pressé ; `budget` = tranche (peut être vide).
