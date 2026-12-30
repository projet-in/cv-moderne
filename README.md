# CV moderne

Application web autonome pour créer des CV modernes sur iPhone, Android et ordinateur.

- Aucun serveur, aucun compte, aucune donnée envoyée.
- CV, photo et historique conservés dans le `localStorage` du navigateur.
- 12 modèles : moderne couleur, minimaliste noir/blanc, créatif, classique pro, colonne sombre, timeline, élégant serif, tech/développeur, santé/soignant, commercial dynamique, académique, photo plein bandeau.
- Couleur personnalisable, aperçu A4 en direct, export PDF en vrai fichier généré sur l’appareil (aperçu rendu en image JPEG pleine page A4, PDF écrit en JS pur, aucun serveur ni CDN) : partage/enregistrement via la feuille de partage du système quand elle accepte les fichiers (iPhone : Fichiers, Mail, AirDrop…), sinon téléchargement direct. Nom de fichier `CV-Prenom-Nom.pdf`.
- Plusieurs CV, duplication, import/export JSON de sauvegarde.
- Bibliothèque de 31 postes courants (Belgique francophone) avec recherche : titre et accroche type proposés sans écraser les textes déjà saisis (confirmation), compétences, qualités, missions types et formations/certifications sélectionnables en cases à cocher ; changer de poste conserve les choix et saisies manuelles. Poste personnalisé en texte libre possible.
- Conseils photo adaptés au poste choisi (tenue, expression, fond, cadrage, à éviter) dans la section photo, conseils généraux sans poste ; rappel de vérification après ajout de la photo, sans analyse d’image.
- Exemple fictif étiqueté comme tel et bouton « Partir de zéro ».

## Publication GitHub Pages

Publié : https://projet-in.github.io/cv-moderne/ (GitHub Pages, `main` / `/docs`).

`docs/index.html` est la copie servie par GitHub Pages ; `web/index.html` est une copie identique. Toute modification doit être appliquée aux deux fichiers.

## Limites

- Le PDF généré est une image pleine page A4 (rendu x2) : le texte n’y est pas sélectionnable ni cherchable.
- Si le navigateur bloque la génération du fichier (par exemple canvas souillé par le rendu SVG sous Safari iPhone), un panneau propose le repli impression : bouton « Ouvrir l’impression » (appel synchrone au toucher), avec la consigne iPhone Safari : Partager → Imprimer, pincer l’aperçu pour enregistrer en PDF ; sur ordinateur, « Enregistrer au format PDF », A4, marges « Aucune ».
- Le contenu est conçu pour une page A4 ; un CV très long peut déborder de la page.
- Les données sont propres au navigateur/appareil : exporter le JSON pour transférer ou sauvegarder.
- Safari iPhone réel non testé à la création.
