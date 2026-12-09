# Gestes d'urgence en dialyse — portail de la formation

Adresse : https://sylvainbonnal-crypto.github.io/urgence-dialyse/

Ce site est le point d'entrée unique de la formation. Sa page d'accueil renvoie vers les trois espaces :

| Espace | Où | Pages |
|---|---|---|
| 1 · Quiz | ce dépôt | `module-1.html`, `module-2.html` |
| 2 · Supports pédagogiques | dépôt `jeux-istat` + ce dépôt | analyseur sanguin (`istat.html` + `jeu-istat.html`, `equilibre.html`), volémie et mesure (`volemie.html`, `volemie-biais.html`), `rvs.html` + `jeu-rvs.html` |
| 3 · Simulateur | dépôt `Simu-im60` | moniteur EDAN iM60 (tablette + télécommande téléphone) |

## Fichiers de ce dépôt

| Fichier | Contenu |
|---|---|
| `index.html` | Portail de la formation |
| `module-1.html`, `module-2.html` | Quiz |
| `rvs.html` | PA = débit × RVS (page projetée) : équation à résoudre, animation, cas clinique, QR code, votes en direct |
| `jeu-rvs.html` | Page téléphone des participants (ouverte par le QR code) |
| `data-rvs.js` | Les 7 cas et les cas cliniques, partagés par `rvs.html` et `jeu-rvs.html` : c'est ici qu'on modifie un cas |

## Utiliser PA = débit × RVS

1. Projeter `rvs.html`, cliquer **Afficher en grand** : les participants scannent le QR code.
2. Choisir un cas : il s'affiche tout seul sur les téléphones. L'animation tourne en boucle (frise : Début, Fin, Rejouer).
3. Les votes arrivent à droite. Cliquer **Résoudre l'équation** : la solution et le cas clinique s'affichent, à l'écran et sur les téléphones.

Clavier : ← → changer de cas · Entrée résoudre · Espace pause.

Les réponses passent par le service gratuit ntfy.sh, sans nom (réponses anonymes).

## Mettre à jour une page

1. **Add file › Upload files**, déposer le fichier en gardant exactement le même nom.
2. **Commit changes**. La page en ligne est à jour en une à deux minutes.

Modèles pédagogiques simplifiés : les valeurs illustrent les mécanismes et ne sont pas des seuils cliniques.
