# Gestes d'urgence en dialyse — portail de la formation

Adresse : https://sylvainbonnal-crypto.github.io/urgence-dialyse/

Ce site est le point d'entrée unique de la formation. Sa page d'accueil renvoie vers les trois espaces :

| Espace | Où | Pages |
|---|---|---|
| 1 · Quiz | ce dépôt | `module-1.html`, `module-2.html` |
| 2 · Supports pédagogiques | dépôt `jeux-istat` + ce dépôt | analyseur sanguin (`istat.html` + `jeu-istat.html`, `equilibre.html`), volémie et mesure (`volemie.html`, `volemie-biais.html`), `rvs.html` + `jeu-rvs.html` |
| 3 · Simulateur | dépôt `Simu-im60` | moniteur EDAN iM60 (tablette + télécommande téléphone), éditeur de scénarios (`editeur.html`) |

## Fichiers de ce dépôt

| Fichier | Contenu |
|---|---|
| `index.html` | Accueil : module 1, module 2, simulateur, espace formateur |
| `portail-module-1.html` | Module 1 : session du jour, présentation, jeux, supports, quiz, simulateur |
| `portail-module-2.html` | Module 2 : session du jour, présentation, Kahoot, quiz, simulateur |
| `session.js` | Section 1 des portails « La session du jour » (dépliante) : choix de la formation et des participants, ouverte tant qu'elle n'est pas validée dans la journée. Même liste que l'espace formateur (et liste commune Google). Le bloc COMMUN est une copie de celui de `formateur.html` |
| `a-faire.js` | Bouton « 📝 À faire » (accueil en bas à gauche, portails et espace formateur) : listes Module 1, Module 2 et Générale, notes tapées ou dictées, catégories, date « pour le », rappel agenda, copie et mail. « Programmer l'envoi du quiz » (session du jour) crée une note avec le lien `formateur.html#o=<formation>` ; elle se coche seule quand le quiz est noté envoyé. Partagée entre formateurs par la liste commune Google (programme version 5, onglet « À faire ») |
| `module-1.html`, `module-2.html` | Quiz |
| `evaluation.html` | Évaluation de fin de formation : écran formateur (QR, réponses, PDF pour la direction) ; avec `#e=…` formulaire du téléphone de l'apprenant. Réponses dans l'onglet « Évaluations » du tableau Google |
| `jeu-equipe.html` + `jeu-equipe-tel.html` | Jeu d'équipe « Du fauteuil au 4e choc » : écran projeté (QR, équipes en direct, classement, pièges, replay en BD avec scope) et téléphone d'équipe |
| `data-equipe.js` | Les 7 phases du jeu d'équipe (actions, ordre, pièges, dialogues) : c'est ici qu'on modifie le jeu |
| `salle.js` | La salle animée du quiz (lit, machine, scope, chariot, équipiers), réutilisée par le replay du jeu d'équipe |
| `depart.js` | En tête des portails : « Commencer la formation » (module marqué sélectionné, aussi sur l'accueil ; émargement ouvert sur les deux tablettes ; matin puis après-midi au module 1, matin ou après-midi au module 2) |
| `tablette.html` + `tablettes.js` + `tablettes-cle.js` | Les deux tablettes d'équipe : un seul QR code, scanné une seule fois, puis choix de la couleur. Rouge = équipe rouge et poste examens, bleue = équipe bleue et scope. `tablettes.js` (portails, accueil, émargement, écrans des jeux) lance l'émargement, les jeux ou le simulateur sur les tablettes depuis le PC. Messages chiffrés avec la clé du QR code |
| `parcours.js` | Portails en quatre étapes (Préparer, Animer, Terminer, Suivre) : déplace les blocs existants, ordre des activités dans `ORDRE` |
| `suivi.js` | Où en est chaque formation : mails envoyés, signatures, évaluations ; partagé par le programme Google (12) |
| `quiz-resultats.js` | Résultats du quiz d’entrée du module 2 pour le mail de fin |
| `qr.js` | Fabrication des QR codes (utilisé par `evaluation.html`) |
| `appareils.js` | QR codes des appareils du simulateur (scope, télécommande, poste examens, téléphone d'appel, poste médecin) pour une session : sur les portails, la session du jour du module (matin / après-midi) ; sur l'accueil, au choix, plus une session test (PIN 0000). Chaque session a son PIN, calculé à partir de la session |
| `comment-agir.html` | « Comment agir ? » (diaporama d'introduction) : arbre de décision animé, du moins grave au plus grave |
| `rvs.html` | PA = débit × RVS (page projetée) : équation à résoudre, animation, cas clinique, QR code, votes en direct |
| `jeu-rvs.html` | Page téléphone des participants (ouverte par le QR code) |
| `relais-im60.js` | Envoi vers la télécommande du simulateur (code de salon) : utilisé par les jeux pour le topo de la journée |
| `equipes.js` | Équipes rouge / bleue gardées toute la formation et scores de chaque jeu (sur l'appareil qui projette). Utilisé par les jeux (chocs, RVS, gaz du sang, du fauteuil au choc) et par `fin-formation.html` |
| `fin-formation.html` | Fin de formation : récapitulatif (équipes, scores, bonus Kahoot, questions en suspens, supports, vidéo, photo) → mail aux cadres, participants et formateurs, PDF et page HTML |
| `data-rvs.js` | Les 4 cas de la diapo 8 « À vous de jouer » (débit × RVS = PA ?) et les cas cliniques, partagés par `rvs.html` et `jeu-rvs.html` : c'est ici qu'on modifie un cas |
| `terminer.js` | Bouton « ✓ Terminer » de tous les jeux (chocs, RVS, gaz du sang, du fauteuil au choc). Écran du formateur : 2 touchers → scores enregistrés et envoyés pour le récap de fin de formation, téléphones prévenus, nouvelle session la prochaine fois, retour à la page du module. Téléphone : 2 touchers → dernières réponses envoyées, page fermée (ou écran « Merci, vous pouvez fermer cet onglet »). Les portails notent `atir-retour` pour savoir où revenir |

## Utiliser PA = débit × RVS

1. Projeter `rvs.html` (écran en paysage, tout tient sans défiler), cliquer **QR code** : les participants scannent et entrent leur prénom.
2. Le formateur fait avancer les cas avec ◀ ▶ (ou le menu « Aller au cas »). Seul le numéro est affiché, pas le titre. Le cas s'affiche tout seul sur les téléphones.
3. Comme dans la diapo 8 : le débit cardiaque et les RVS sont donnés, chacun touche le « ? » de la PA pour la remplir (monte, stable, baisse, s'effondre). Dès que c'est juste, le titre du cas, l'explication et le cas clinique apparaissent (à l'écran si on répond au tableau, sur le téléphone pour chacun).
4. Le tableau « Participants » montre qui a trouvé (✓) et qui cherche (●), sans classement. La solution s'affiche toute seule quand tout le monde a trouvé, ou avec « Donner la solution ».
5. **↺ Réinitialiser le jeu** (deux clics) : nouveau QR code affiché en grand, tableau vidé, retour au cas 1. Les anciens téléphones affichent « rescannez le nouveau QR code ».

Clavier : ← → changer de cas · Espace pause · S solution.

Les réponses passent par le service gratuit ntfy.sh : prénoms ou noms d'équipe uniquement.

## Mettre à jour une page

1. **Add file › Upload files**, déposer le fichier en gardant exactement le même nom.
2. **Commit changes**. La page en ligne est à jour en une à deux minutes.

Modèles pédagogiques simplifiés : les valeurs illustrent les mécanismes et ne sont pas des seuils cliniques.

## Voix des quiz

Dossier `audio/` : voix de synthèse Piper, SIWIS (CC BY 4.0) et Tom (AGPL v3).

## Ajouter un lien PowerPoint ou Kahoot

- Kahoot : dans `liens.js`, coller l'adresse (commençant par https://) entre les guillemets. Elle sert à l'accueil et au portail du module 2.
- Diaporamas : en bas de `portail-module-1.html` et `portail-module-2.html`, dans `const LIENS`.

Tant que c'est vide, la tuile est grisée avec « Lien à venir ».
