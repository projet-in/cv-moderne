# CV moderne

Application web autonome pour créer des CV modernes sur iPhone, Android et ordinateur.

- Aucun serveur, aucun compte, aucune donnée envoyée.
- CV, photo et historique conservés dans le `localStorage` du navigateur.
- 4 modèles : moderne couleur, minimaliste noir/blanc, créatif, classique pro.
- Couleur personnalisable, aperçu A4 en direct, export PDF via l’impression du navigateur.
- Plusieurs CV, duplication, import/export JSON de sauvegarde.
- Exemple fictif étiqueté comme tel et bouton « Partir de zéro ».

## Publication GitHub Pages

Le dépôt reste à créer. Une fois créé, pousser ce projet puis activer :
**Settings → Pages → Deploy from a branch → `main` / `/docs`**.

`docs/index.html` est la copie servie par GitHub Pages ; `web/index.html` est une copie identique. Toute modification doit être appliquée aux deux fichiers.

## Limites

- L’export PDF passe par la boîte d’impression du navigateur : choisir « Enregistrer au format PDF », format A4 et marges « Aucune » si proposées.
- Le contenu est conçu pour une page A4 ; un CV très long peut déborder de la page.
- Les données sont propres au navigateur/appareil : exporter le JSON pour transférer ou sauvegarder.
- Safari iPhone réel non testé à la création.
