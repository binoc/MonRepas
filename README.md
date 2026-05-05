# MonRepas

Application PWA locale de carnet d’auto-observation alimentaire et comportementale (21 jours), avec profils séparés `Marc` et `Christine`.

## Lancement local

```bash
npm install
npm run dev
```

## Build production

```bash
npm run build
```

## Prévisualisation du build

```bash
npm run preview
```

## Installation sur iPhone (PWA)

1. Lancer l’application localement, ou l’héberger temporairement sur le réseau local.
2. Ouvrir l’adresse de l’application dans Safari sur l’iPhone.
3. Appuyer sur **Partager**.
4. Choisir **Ajouter à l’écran d’accueil**.
5. Lancer **MonRepas** depuis l’icône créée.

## Fonctionnalités implémentées

- Profils séparés Marc/Christine.
- Saisie en 5 étapes d’une prise alimentaire.
- Compression locale des photos (image + miniature).
- Historique filtrable, modification et suppression.
- Synthèse graphique locale.
- Export ZIP (`entries.json`, `entries.csv`, `summary.json`, `photos/`).
- Génération de synthèse PDF locale.
- Page confidentialité.
- Actions de suppression des données locales.
- Données de démonstration (mode dev).
- Service worker + manifest pour usage offline/PWA.
