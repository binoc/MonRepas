# Prompt Cursor AI — MonRepas

## Contexte général

Je souhaite créer une petite application nommée **MonRepas**.

Cette application doit remplacer une feuille papier de suivi alimentaire comportemental donnée par une nutritionniste.

Elle sera utilisée uniquement par deux personnes : **Marc** et **Christine**.

L’objectif n’est pas de créer une application de régime, ni un compteur de calories, ni un outil médical automatisé.  
L’application doit être un **carnet d’auto-observation alimentaire et comportementale** sur une période de **21 jours**.

Elle doit permettre de renseigner rapidement, après chaque repas ou prise alimentaire, les éléments suivants :

1. Contexte du repas
2. Aliments consommés
3. Choix des aliments et contrôle mental
4. Sensations alimentaires
5. Éventuelle perte de contrôle
6. Photo facultative de l’assiette principale

L’application doit fonctionner sur iPhone, sous forme de **PWA installable sur l’écran d’accueil**, avec stockage local et export manuel régulier.

---

## Principes fonctionnels à respecter

### Ce que l’application doit être

- Un carnet alimentaire comportemental.
- Un outil descriptif d’auto-observation.
- Une aide à la discussion avec la nutritionniste.
- Une application sobre, rapide, non culpabilisante.
- Une application utilisable réellement pendant 21 jours.

### Ce que l’application ne doit pas être

- Pas une application de régime.
- Pas un compteur de calories.
- Pas une base alimentaire.
- Pas un outil de diagnostic.
- Pas un outil de recommandation nutritionnelle.
- Pas de notation “bon repas / mauvais repas”.
- Pas de score culpabilisant.
- Pas de message moralisateur.
- Pas d’envoi automatique des données sur Internet.

---

## Contraintes techniques

### Plateforme

- Application web mobile-first.
- Optimisée pour iPhone.
- Installable comme PWA depuis Safari.
- Utilisable hors ligne après installation.
- Responsive, mais priorité absolue à l’usage iPhone.

### Stack souhaitée

Utiliser de préférence :

- React avec Vite
- TypeScript si possible
- CSS simple, lisible et maintenable
- IndexedDB via Dexie.js
- Chart.js pour les graphiques
- JSZip pour les exports ZIP
- FileSaver.js ou équivalent pour le téléchargement local

Tous les packages doivent être installés localement dans le projet.  
Ne pas utiliser de CDN.

### Confidentialité

- Aucune API externe.
- Aucun serveur.
- Aucune authentification en ligne.
- Aucune synchronisation cloud.
- Aucune télémétrie.
- Aucun analytics.
- Aucun tracker.
- Aucun appel réseau après installation.
- Les données restent sur l’iPhone.
- L’export est manuel.

---

## Architecture générale de l’application

Créer une application structurée avec les écrans suivants :

1. Sélection du profil
2. Accueil
3. Ajout / modification d’une prise alimentaire
4. Historique
5. Synthèse graphique
6. Export / sauvegarde
7. Confidentialité / données
8. Paramètres simples

---

# 1. Gestion des profils

## Objectif

L’application sera utilisée par deux personnes :

- Marc
- Christine

Les données doivent rester séparées.

## Fonctionnement

Au premier lancement, créer automatiquement deux profils :

- Marc
- Christine

Au lancement de l’application, afficher :

> Qui utilise MonRepas ?

Avec deux gros boutons :

- Marc
- Christine

Le profil sélectionné devient le profil actif.

Prévoir un bouton discret dans l’interface :

- Changer de profil

## Table IndexedDB : `Profiles`

Champs :

```ts
type Profile = {
  id: string;
  name: "Marc" | "Christine";
  createdAt: string;
  isDefault: boolean;
};
```

## Règle importante

Toutes les entrées alimentaires, les photos, les historiques, les graphiques et les exports doivent être filtrés par `profileId`.

Par défaut, ne jamais mélanger les données des deux profils.

---

# 2. Écran d’accueil

## Objectif

L’écran d’accueil doit donner une vision très simple de l’état du suivi.

Afficher :

- Nom du profil actif
- Jour du suivi : J1 à J21
- Date du jour
- Nombre d’entrées aujourd’hui
- Dernière entrée enregistrée
- Date du dernier export
- Message discret si aucun export récent

## Boutons principaux

- Ajouter une prise alimentaire
- Historique
- Synthèse
- Exporter
- Changer de profil

## Date de début du suivi

Prévoir dans les paramètres une date de début du suivi.

Le jour courant est calculé ainsi :

- J1 = date de début
- J21 = 21e jour

Si la date de début n’est pas encore définie, proposer de la définir au premier lancement.

---

# 3. Saisie d’une prise alimentaire

## Objectif

La saisie doit être rapide.  
Idéalement, une prise alimentaire doit pouvoir être enregistrée en moins d’une minute.

Créer un parcours en 5 étapes :

1. Contexte
2. Aliments
3. Choix
4. Sensations
5. Perte de contrôle

Ajouter une section photo facultative accessible simplement.

## Navigation

- Bouton Suivant
- Bouton Précédent
- Bouton Enregistrer
- Bouton Enregistrer et ajouter une autre prise
- Bouton Annuler
- Indicateur d’étape : 1/5, 2/5, etc.

---

# 4. Modèle de données principal

Créer une table IndexedDB `FoodEntries`.

```ts
type FoodEntry = {
  id: string;
  profileId: string;

  createdAt: string;
  updatedAt: string;
  dateTime: string;

  mealType: MealType;

  // Bloc contexte
  location: LocationType;
  company: CompanyType;
  simultaneousActivity: SimultaneousActivityType;
  eatingWhileDoingSomething: boolean;

  // Bloc aliments
  foods: FoodItem[];

  // Bloc choix
  mainReason: MainReasonType;
  foodListeningScore: number | null;
  mentalControlScore: number | null;
  controlThoughts: ControlThought[];

  // Bloc sensations
  hungerBefore: number | null;
  satietyAfter: number | null;
  desireToContinueEating: DesireLevel | null;
  stopReason: StopReasonType | null;
  postMealComfort: number | null;
  discomfortSymptoms: DiscomfortSymptom[];

  // Bloc perte de contrôle
  lossOfControlLevel: LossOfControlLevel;
  lossOfControlDetails: LossOfControlDetail[];
  lossOfControlTriggers: LossOfControlTrigger[];

  // Photo
  photoId?: string | null;

  // Commentaire
  comment?: string;

  // Métadonnées
  schemaVersion: number;
};
```

---

# 5. Bloc 1 — Contexte

## Champs

### Type de prise alimentaire

```ts
type MealType =
  | "petit-déjeuner"
  | "déjeuner"
  | "dîner"
  | "collation"
  | "grignotage"
  | "boisson"
  | "autre";
```

Afficher ces choix sous forme de gros boutons.

### Lieu

```ts
type LocationType =
  | "domicile"
  | "travail"
  | "restaurant"
  | "déplacement"
  | "famille/amis"
  | "autre";
```

### Avec qui ?

```ts
type CompanyType =
  | "seul"
  | "conjoint/famille"
  | "amis"
  | "collègues"
  | "autre";
```

### Activité simultanée

```ts
type SimultaneousActivityType =
  | "aucune"
  | "lecture"
  | "travail"
  | "télévision"
  | "radio/podcast"
  | "ordinateur"
  | "téléphone"
  | "conduite"
  | "autre";
```

### Manger en faisant autre chose

Champ booléen :

```ts
eatingWhileDoingSomething: boolean;
```

Si `simultaneousActivity` vaut `"aucune"`, alors `eatingWhileDoingSomething` doit être `false`.

---

# 6. Bloc 2 — Aliments

## Objectif

Permettre de noter simplement les aliments consommés, sans calcul nutritionnel.

## Modèle

```ts
type FoodItem = {
  id: string;
  name: string;
  quantity?: number | string;
  unit?: FoodUnit;
};
```

## Unités proposées

```ts
type FoodUnit =
  | "grammes"
  | "assiette"
  | "bol"
  | "verre"
  | "cuillère à soupe"
  | "cuillère à café"
  | "tranche"
  | "paquet"
  | "morceau"
  | "portion"
  | "autre";
```

## Interface

Permettre d’ajouter plusieurs lignes :

- Aliment
- Quantité
- Unité

Boutons :

- Ajouter un aliment
- Supprimer la ligne

Ne pas utiliser de base alimentaire.  
Ne pas calculer les calories.  
Ne pas calculer les macronutriments.

---

# 7. Bloc 3 — Choix des aliments

## Objectif

Documenter pourquoi la prise alimentaire a eu lieu et si elle était guidée par l’écoute alimentaire ou par le contrôle mental.

## Raison principale

```ts
type MainReasonType =
  | "faim"
  | "envie"
  | "plaisir"
  | "habitude"
  | "disponibilité alimentaire"
  | "stress"
  | "fatigue"
  | "contrariété"
  | "convivialité"
  | "obligation sociale"
  | "autre";
```

## Score d’écoute alimentaire

```ts
foodListeningScore: number | null;
```

Curseur de 0 à 10.

Libellés :

- 0 = aucune écoute de la faim/envie
- 10 = pleine écoute de la faim/envie

## Score de contrôle mental

```ts
mentalControlScore: number | null;
```

Curseur de 0 à 10.

Libellés :

- 0 = aucun contrôle mental
- 10 = contrôle mental très présent

## Pensées de contrôle

Multi-sélection :

```ts
type ControlThought =
  | "c’est trop gras"
  | "c’est trop sucré"
  | "j’en ai déjà mangé aujourd’hui"
  | "je n’aurais pas dû manger"
  | "je n’aurais pas dû me resservir"
  | "je dois limiter la quantité"
  | "demain je recommence vraiment"
  | "j’ai été tenté"
  | "autre";
```

Interface sous forme de boutons activables.

---

# 8. Bloc 4 — Sensations alimentaires

## Objectif

Documenter les sensations avant, pendant et après le repas.

## Faim avant

```ts
hungerBefore: number | null;
```

Curseur de 0 à 10.

Libellés :

- 0 = aucune faim
- 10 = faim très intense

## Satiété après

```ts
satietyAfter: number | null;
```

Curseur de 0 à 10.

Libellés :

- 0 = pas rassasié
- 10 = trop plein

## Envie de continuer à manger

```ts
type DesireLevel =
  | "pas du tout"
  | "un peu"
  | "beaucoup";
```

## Raison d’arrêt du repas

```ts
type StopReasonType =
  | "je n’avais plus faim"
  | "je n’avais plus envie de manger"
  | "il n’y avait plus rien"
  | "j’ai décidé d’arrêter"
  | "je me sentais plein"
  | "je ne pouvais plus avaler"
  | "je devais reprendre une activité"
  | "autre";
```

## Confort / inconfort après repas

```ts
postMealComfort: number | null;
```

Curseur de 0 à 10.

Libellés :

- 0 = très confortable
- 10 = très inconfortable

## Symptômes d’inconfort

Multi-sélection :

```ts
type DiscomfortSymptom =
  | "lourdeur"
  | "pesanteur"
  | "douleur abdominale"
  | "nausée"
  | "écœurement"
  | "autre";
```

---

# 9. Bloc 5 — Perte de contrôle

## Objectif

Documenter les épisodes éventuels de perte de contrôle alimentaire sans jugement.

## Niveau de perte de contrôle

```ts
type LossOfControlLevel =
  | "aucune"
  | "légère"
  | "nette"
  | "totale";
```

## Détails

Multi-sélection :

```ts
type LossOfControlDetail =
  | "je ne pouvais pas m’empêcher de manger"
  | "je ne pouvais pas m’arrêter"
  | "j’ai mangé plus que prévu"
  | "j’ai mangé sans faim"
  | "j’ai mangé pour gérer une émotion"
  | "je me suis dit que je reprendrais demain"
  | "autre";
```

## Déclencheurs

Multi-sélection :

```ts
type LossOfControlTrigger =
  | "ennui"
  | "fatigue"
  | "stress"
  | "contrariété"
  | "frustration"
  | "solitude"
  | "disponibilité alimentaire"
  | "écran"
  | "autre";
```

---

# 10. Photo facultative de l’assiette principale

## Objectif

Permettre d’associer une photo à une prise alimentaire.

La photo sert uniquement de support visuel d’auto-observation et de discussion avec la nutritionniste.

Ne jamais faire d’analyse automatique calorique à partir de l’image.

## Fonctionnalités

- Bouton “Ajouter une photo de l’assiette”.
- Sur iPhone, ouvrir prioritairement la caméra arrière.
- Autoriser aussi le choix depuis la photothèque.
- Afficher une miniature après sélection.
- Afficher une miniature dans l’historique.
- Permettre de remplacer la photo.
- Permettre de supprimer la photo.

## Champ HTML recommandé

Utiliser un champ de type :

```html
<input type="file" accept="image/*" capture="environment">
```

## Compression

Ne jamais stocker la photo originale.

Avant stockage :

- redimensionner l’image
- largeur maximale : 1280 px
- compression JPEG qualité 0.7
- stocker la version compressée uniquement

Créer aussi une miniature :

- largeur maximale : 320 px
- compression JPEG qualité 0.7

## Table IndexedDB : `Photos`

```ts
type Photo = {
  id: string;
  entryId: string;
  profileId: string;

  blob: Blob;
  thumbnailBlob: Blob;

  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;

  thumbnailWidth: number;
  thumbnailHeight: number;
  thumbnailSizeBytes: number;

  createdAt: string;
};
```

## Sécurité

Les photos doivent rester locales.  
Aucun upload automatique.  
Aucun appel réseau.

---

# 11. Historique

## Objectif

Afficher les entrées alimentaires du profil actif.

## Affichage

Grouper par jour.

Pour chaque entrée, afficher :

- heure
- type de prise
- résumé court des aliments
- miniature photo si présente
- faim avant
- satiété après
- activité simultanée oui/non
- perte de contrôle oui/non

## Actions

- Ouvrir / modifier l’entrée
- Dupliquer éventuellement l’entrée
- Supprimer après confirmation

## Filtrage

Filtres utiles :

- Tous
- Repas principaux
- Collations / grignotages
- Prises avec perte de contrôle
- Prises avec activité simultanée
- Prises avec faim faible

Définir “faim faible” comme :

```ts
hungerBefore !== null && hungerBefore <= 3
```

---

# 12. Synthèse graphique

## Objectif

Afficher des données descriptives utiles pour l’auto-observation et la discussion avec la nutritionniste.

Les graphiques doivent toujours être filtrés par profil actif, sauf si l’utilisateur choisit explicitement “Tous”.

## Graphiques à créer

### 1. Faim avant repas sur 21 jours

Courbe ou nuage de points :

- axe X : date
- axe Y : faim avant, de 0 à 10

### 2. Satiété après repas sur 21 jours

Courbe ou nuage de points :

- axe X : date
- axe Y : satiété après, de 0 à 10

### 3. Contrôle mental vs écoute alimentaire

Graphique comparant :

- score moyen d’écoute alimentaire par jour
- score moyen de contrôle mental par jour

### 4. Prises alimentaires avec activité simultanée

Afficher :

- nombre de prises sans activité simultanée
- nombre de prises avec activité simultanée

### 5. Raisons principales de prise alimentaire

Histogramme des `mainReason`.

### 6. Pertes de contrôle par déclencheur

Histogramme des `lossOfControlTriggers`.

### 7. Prises avec faim faible

Afficher le nombre de prises où :

```ts
hungerBefore <= 3
```

### 8. Inconfort après repas

Courbe ou histogramme du `postMealComfort`.

## Formulations descriptives autorisées

L’application peut afficher des phrases neutres comme :

- “Nombre de prises alimentaires renseignées : X”
- “Nombre de prises avec faim faible : X”
- “Nombre de repas pris en faisant autre chose : X”
- “Déclencheurs les plus fréquents : …”
- “Score moyen d’écoute alimentaire : …”
- “Score moyen de contrôle mental : …”

## Formulations interdites

Ne jamais afficher :

- “vous mangez trop”
- “vous avez échoué”
- “mauvais repas”
- “écart”
- “régime non respecté”
- “aliment interdit”
- “vous devez”
- “il faut absolument”

---

# 13. Export manuel

## Objectif

Permettre une sauvegarde régulière et une transmission éventuelle à la nutritionniste.

## Options d’export

Créer trois boutons :

1. Exporter Marc
2. Exporter Christine
3. Exporter les deux profils

## Format

Chaque export doit produire un fichier ZIP.

Nom des fichiers :

```text
MonRepas_Export_Marc_YYYY-MM-DD.zip
MonRepas_Export_Christine_YYYY-MM-DD.zip
MonRepas_Export_Tous_YYYY-MM-DD.zip
```

## Contenu du ZIP

```text
entries.json
entries.csv
summary.json
photos/
```

Le dossier `photos/` contient les photos compressées avec un nom du type :

```text
YYYY-MM-DD_HH-mm_profileName_entryId.jpg
```

## CSV

Le CSV doit contenir une ligne par prise alimentaire.

Inclure au minimum :

- profileId
- profileName
- dateTime
- mealType
- location
- company
- simultaneousActivity
- eatingWhileDoingSomething
- foodsSummary
- mainReason
- foodListeningScore
- mentalControlScore
- controlThoughts
- hungerBefore
- satietyAfter
- desireToContinueEating
- stopReason
- postMealComfort
- discomfortSymptoms
- lossOfControlLevel
- lossOfControlDetails
- lossOfControlTriggers
- hasPhoto
- comment

## JSON

Le JSON doit contenir les données complètes, y compris les aliments sous forme structurée et les métadonnées des photos.

## Summary

Créer un fichier `summary.json` contenant :

- période couverte
- profil exporté
- nombre total d’entrées
- nombre d’entrées par jour
- nombre de photos
- moyenne faim avant
- moyenne satiété après
- moyenne écoute alimentaire
- moyenne contrôle mental
- nombre de prises avec activité simultanée
- nombre de prises avec faim faible
- nombre de pertes de contrôle
- principaux déclencheurs
- date de l’export

## Dernier export

Stocker localement :

```ts
lastExportAtByProfile
```

Sur l’écran d’accueil, afficher :

- “Dernier export : jamais”
- ou “Dernier export : il y a X jours”

Si plus de 4 jours depuis le dernier export, afficher discrètement :

> Pensez à sauvegarder vos données.

Pas de notification système obligatoire.

---

# 14. Suppression des données

## Page Données / confidentialité

Prévoir une page permettant de :

- exporter les données
- supprimer les données du profil actif
- supprimer toutes les données
- supprimer uniquement les photos
- réinitialiser la date de début du suivi

Toute suppression doit demander confirmation.

Exemple :

> Cette action supprimera définitivement les données locales de Marc. Continuer ?

---

# 14 bis. Fichier PDF de synthèse pour la nutritionniste

## Objectif

Prévoir, pour chaque profil, une sortie de synthèse au format PDF pouvant être transmise à la nutritionniste.

Ce PDF ne doit pas remplacer l’export complet JSON/CSV/photos.  
Il doit être un **document lisible**, synthétique, imprimable, et exploitable en consultation.

## Options de génération

Ajouter dans l’écran Export :

1. Générer la synthèse PDF de Marc
2. Générer la synthèse PDF de Christine
3. Générer les synthèses PDF des deux profils

Le PDF doit être généré localement dans le navigateur, sans serveur.

Utiliser une librairie locale, par exemple :

- jsPDF
- html2canvas si nécessaire
- ou une génération HTML imprimable avec `window.print()` et export PDF via le système

La solution retenue doit rester simple, robuste et compatible iPhone.

## Nom du fichier PDF

Format souhaité :

```text
MonRepas_Synthese_Marc_YYYY-MM-DD.pdf
MonRepas_Synthese_Christine_YYYY-MM-DD.pdf
```

Pour un export global :

```text
MonRepas_Synthese_Tous_YYYY-MM-DD.pdf
```

## Contenu du PDF

Le PDF doit contenir, pour chaque profil :

### Page 1 — Résumé général

- Nom du profil
- Période couverte
- Date de début du suivi
- Date de fin ou date d’export
- Nombre total de jours renseignés
- Nombre total de prises alimentaires renseignées
- Nombre moyen de prises par jour
- Nombre de photos associées
- Date de génération du PDF

### Page 2 — Synthèse comportementale

Inclure des indicateurs descriptifs :

- Score moyen de faim avant repas
- Score moyen de satiété après repas
- Score moyen d’écoute alimentaire
- Score moyen de contrôle mental
- Nombre de prises avec faim faible (`hungerBefore <= 3`)
- Nombre de prises avec activité simultanée
- Nombre de prises avec perte de contrôle légère, nette ou totale
- Principales raisons de prise alimentaire
- Principaux déclencheurs de perte de contrôle

Les formulations doivent rester neutres et descriptives.

Exemples autorisés :

```text
Nombre de prises alimentaires avec faim faible : X.
Nombre de repas pris en faisant une autre activité : X.
Les raisons principales les plus fréquentes sont : ...
Les déclencheurs de perte de contrôle les plus souvent renseignés sont : ...
```

Formulations interdites :

```text
Vous mangez trop.
Vous avez fait des écarts.
Le suivi est mauvais.
Le régime n’a pas été respecté.
```

### Page 3 — Graphiques

Inclure, si techniquement possible :

1. Courbe ou nuage de points de la faim avant repas
2. Courbe ou nuage de points de la satiété après repas
3. Comparaison contrôle mental / écoute alimentaire
4. Histogramme des raisons principales
5. Histogramme des pertes de contrôle par déclencheur

Les graphiques doivent être lisibles en noir et blanc ou sur écran.

### Page 4 — Tableau synthétique

Ajouter un tableau résumé, une ligne par jour :

Colonnes :

- Date
- Nombre de prises renseignées
- Faim moyenne
- Satiété moyenne
- Écoute alimentaire moyenne
- Contrôle mental moyen
- Nombre de prises avec activité simultanée
- Nombre de prises avec faim faible
- Nombre de pertes de contrôle

### Annexe facultative — Extraits d’entrées

Prévoir une option :

```text
Inclure quelques exemples d’entrées détaillées
```

Si activée, inclure les entrées pertinentes :

- prises avec faim faible
- prises avec perte de contrôle
- prises avec inconfort important
- prises avec activité simultanée

Chaque entrée doit être résumée sans jugement :

- date et heure
- type de prise
- aliments résumés
- contexte
- faim avant
- satiété après
- contrôle mental
- écoute alimentaire
- perte de contrôle
- commentaire éventuel

Ne pas inclure toutes les photos dans le PDF par défaut, pour éviter un fichier trop lourd.

## Photos dans le PDF

Prévoir trois options :

1. PDF sans photos
2. PDF avec miniatures des photos sélectionnées
3. PDF avec uniquement les photos des entrées marquées comme importantes

Par défaut : **PDF sans photos**.

Les photos complètes restent disponibles dans l’export ZIP.

## Relation avec l’export ZIP

L’export ZIP doit pouvoir inclure :

```text
entries.json
entries.csv
summary.json
synthese.pdf
photos/
```

Si l’utilisateur exporte Marc, inclure :

```text
MonRepas_Synthese_Marc_YYYY-MM-DD.pdf
```

Si l’utilisateur exporte Christine, inclure :

```text
MonRepas_Synthese_Christine_YYYY-MM-DD.pdf
```

## Qualité du PDF

Le PDF doit être :

- lisible sur ordinateur
- imprimable
- sobre
- sans éléments décoratifs inutiles
- sans jugement alimentaire
- utilisable en consultation avec la nutritionniste

## Données manquantes

Si certaines données sont absentes, ne pas inventer.

Afficher :

```text
Non renseigné
```

ou

```text
Donnée insuffisante
```

selon le cas.


---

# 15. Confidentialité

Créer une page “Confidentialité”.

Texte à afficher dans l’application :

```text
MonRepas fonctionne localement sur cet appareil.

Les données saisies, les photos et les synthèses restent stockées dans le navigateur de votre iPhone.

Aucune donnée n’est envoyée automatiquement sur Internet.

L’application n’utilise pas de compte utilisateur, pas de suivi publicitaire et pas d’outil d’analyse d’audience.

Vous pouvez exporter vos données manuellement au format ZIP, CSV et JSON.

Vous pouvez supprimer les données à tout moment depuis la page Données.
```

---

# 16. Design et ergonomie

## Style général

- Interface sobre.
- Fond clair.
- Gros boutons.
- Typographie lisible.
- Très peu de texte par écran.
- Boutons suffisamment grands pour l’usage au doigt.
- Curseurs bien visibles.
- Aucune surcharge visuelle.

## Ton

L’application doit utiliser un vocabulaire neutre.

Préférer :

- “prise alimentaire”
- “sensation”
- “contexte”
- “observation”
- “synthèse”

Éviter :

- “écart”
- “faute”
- “craquage”
- “mauvais”
- “interdit”
- “régime raté”

---

# 17. Installation PWA

Prévoir :

- `manifest.json`
- icônes d’application
- `service-worker.js`
- fonctionnement offline
- nom court : MonRepas
- nom long : MonRepas — Carnet alimentaire

## Manifest

Paramètres souhaités :

```json
{
  "name": "MonRepas — Carnet alimentaire",
  "short_name": "MonRepas",
  "start_url": ".",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#ffffff",
  "orientation": "portrait"
}
```

Prévoir des icônes simples temporaires si aucune icône définitive n’est fournie.

---

# 18. Qualité du code

## Exigences

- Code structuré.
- Composants React simples.
- Séparation claire :
  - base de données
  - modèles de données
  - composants UI
  - logique d’export
  - logique photo
  - logique de synthèse
- Types TypeScript si possible.
- Fonctions utilitaires testables.
- Pas de logique métier dispersée dans les composants.

## Structure de projet suggérée

```text
monrepas/
  package.json
  vite.config.ts
  index.html
  public/
    manifest.json
    icons/
  src/
    main.tsx
    App.tsx
    db/
      db.ts
      schema.ts
    models/
      types.ts
    components/
      ProfileSelector.tsx
      Home.tsx
      EntryWizard.tsx
      FoodItemsEditor.tsx
      SliderField.tsx
      ButtonGroup.tsx
      PhotoCapture.tsx
      History.tsx
      Summary.tsx
      ExportPanel.tsx
      Privacy.tsx
      Settings.tsx
    utils/
      dates.ts
      photos.ts
      exportZip.ts
      csv.ts
      summaries.ts
    styles/
      app.css
```

---

# 19. Données de démonstration

Créer une fonction permettant d’insérer des données fictives sur 7 jours pour tester l’application.

Les données de démonstration doivent inclure :

- Marc
- Christine
- plusieurs types de repas
- quelques entrées avec photo fictive ou sans photo
- des scores variés
- des pertes de contrôle rares mais présentes
- des repas avec activité simultanée

Prévoir un bouton réservé au développement :

> Insérer données de démonstration

Ce bouton peut être masqué ou désactivé facilement en production.

---

# 20. Tests manuels attendus

Prévoir une check-list de tests :

1. Lancement de l’application
2. Création automatique des profils Marc et Christine
3. Sélection du profil Marc
4. Ajout d’une prise alimentaire sans photo
5. Ajout d’une prise alimentaire avec photo
6. Vérification compression photo
7. Modification d’une entrée
8. Suppression d’une entrée
9. Changement de profil
10. Vérification que les données de Marc et Christine restent séparées
11. Affichage historique
12. Affichage synthèse
13. Export Marc
14. Export Christine
15. Export Tous
16. Vérification du contenu du ZIP
17. Suppression des données d’un profil
18. Fonctionnement hors ligne

---

# 21. Commandes attendues

Fournir les commandes pour lancer le projet localement :

```bash
npm install
npm run dev
```

Fournir aussi la commande de build :

```bash
npm run build
```

Et la commande de prévisualisation :

```bash
npm run preview
```

---

# 22. Instructions d’installation sur iPhone

Fournir dans le README une section expliquant :

1. Lancer l’application localement ou l’héberger temporairement sur le réseau local.
2. Ouvrir l’adresse dans Safari sur l’iPhone.
3. Appuyer sur Partager.
4. Choisir “Ajouter à l’écran d’accueil”.
5. Lancer MonRepas depuis l’icône créée.

---

# 23. Livrables attendus

Je veux obtenir :

- Application complète fonctionnelle
- Code source clair
- README d’installation
- PWA installable
- Stockage local IndexedDB
- Gestion Marc / Christine
- Saisie en 5 étapes
- Photo facultative compressée
- Historique
- Graphiques
- Export ZIP avec JSON, CSV et photos
- Page confidentialité
- Fonction de suppression des données
- Données de démonstration

---

# 24. Priorité de développement

Procéder par étapes.

## Étape 1

Créer le projet Vite/React, les profils, l’accueil et IndexedDB.

## Étape 2

Créer le formulaire de saisie complet sans photo.

## Étape 3

Créer l’historique et la modification/suppression.

## Étape 4

Ajouter la photo compressée.

## Étape 5

Créer les graphiques.

## Étape 6

Créer l’export ZIP CSV/JSON/photos.

## Étape 7

Ajouter PWA/offline.

## Étape 8

Polir l’interface et le README.

Ne pas essayer de tout complexifier dès le départ.
