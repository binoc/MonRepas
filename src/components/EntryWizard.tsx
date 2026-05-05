import { useMemo, useState } from "react";
import type {
  CompanyType,
  ControlThought,
  DesireLevel,
  DiscomfortSymptom,
  FoodEntry,
  FoodUnit,
  FoodItem,
  LocationType,
  LossOfControlDetail,
  LossOfControlLevel,
  LossOfControlTrigger,
  MainReasonType,
  MealType,
  SimultaneousActivityType,
  StopReasonType,
} from "../models/types";
import { dateInputNow } from "../utils/dates";

const mealTypes: MealType[] = ["petit-déjeuner", "déjeuner", "dîner", "collation", "grignotage", "boisson", "autre"];
const locations: LocationType[] = ["domicile", "travail", "restaurant", "déplacement", "famille/amis", "autre"];
const companies: CompanyType[] = ["seul", "conjoint/famille", "amis", "collègues", "autre"];
const activities: SimultaneousActivityType[] = ["aucune", "lecture", "travail", "télévision", "radio/podcast", "ordinateur", "téléphone", "conduite", "autre"];
const reasons: MainReasonType[] = ["faim", "envie", "plaisir", "habitude", "disponibilité alimentaire", "stress", "fatigue", "contrariété", "convivialité", "obligation sociale", "autre"];
const controlThoughtsAll: ControlThought[] = ["c’est trop gras", "c’est trop sucré", "j’en ai déjà mangé aujourd’hui", "je n’aurais pas dû manger", "je n’aurais pas dû me resservir", "je dois limiter la quantité", "demain je recommence vraiment", "j’ai été tenté", "autre"];
const desireLevels: DesireLevel[] = ["pas du tout", "un peu", "beaucoup"];
const stopReasons: StopReasonType[] = ["je n’avais plus faim", "je n’avais plus envie de manger", "il n’y avait plus rien", "j’ai décidé d’arrêter", "je me sentais plein", "je ne pouvais plus avaler", "je devais reprendre une activité", "autre"];
const discomforts: DiscomfortSymptom[] = ["lourdeur", "pesanteur", "douleur abdominale", "nausée", "écœurement", "autre"];
const lossLevels: LossOfControlLevel[] = ["aucune", "légère", "nette", "totale"];
const lossDetailsAll: LossOfControlDetail[] = ["je ne pouvais pas m’empêcher de manger", "je ne pouvais pas m’arrêter", "j’ai mangé plus que prévu", "j’ai mangé sans faim", "j’ai mangé pour gérer une émotion", "je me suis dit que je reprendrais demain", "autre"];
const lossTriggersAll: LossOfControlTrigger[] = ["ennui", "fatigue", "stress", "contrariété", "frustration", "solitude", "disponibilité alimentaire", "écran", "autre"];
const foodUnits: FoodUnit[] = ["grammes", "assiette", "bol", "verre", "cuillère à soupe", "cuillère à café", "tranche", "paquet", "morceau", "portion", "autre"];
const standardFoods = [
  "Pain",
  "Beurre",
  "Confiture",
  "Yaourt",
  "Fromage",
  "Pâtes",
  "Riz",
  "Poulet",
  "Poisson",
  "Oeufs",
  "Salade",
  "Légumes",
  "Fruits",
  "Soupe",
  "Pizza",
  "Sandwich",
  "Biscuits",
  "Chocolat",
  "Eau",
  "Café",
  "Thé",
];
const FAVORITES_STORAGE_KEY = "monrepas-favorite-templates";

type Props = {
  profileId: string;
  historicalEntries: FoodEntry[];
  thumbWidthCm: number | null;
  initial?: FoodEntry | null;
  onCancel: () => void;
  onSave: (entry: FoodEntry, saveAndNew: boolean, photoFile: File | null) => void;
};

function toggle<T extends string>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}

export function EntryWizard({ profileId, historicalEntries, thumbWidthCm, initial, onCancel, onSave }: Props) {
  const [step, setStep] = useState(1);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [entry, setEntry] = useState<FoodEntry>(
    initial ?? {
      id: crypto.randomUUID(),
      profileId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dateTime: dateInputNow(),
      mealType: "déjeuner",
      location: "domicile",
      company: "seul",
      simultaneousActivity: "aucune",
      eatingWhileDoingSomething: false,
      foods: [{ id: crypto.randomUUID(), name: "", quantity: "", unit: "portion" }],
      mainReason: "faim",
      foodListeningScore: 5,
      mentalControlScore: 5,
      controlThoughts: [],
      hungerBefore: 5,
      satietyAfter: 5,
      desireToContinueEating: null,
      stopReason: null,
      postMealComfort: 2,
      discomfortSymptoms: [],
      lossOfControlLevel: "aucune",
      lossOfControlDetails: [],
      lossOfControlTriggers: [],
      photoId: null,
      comment: "",
      schemaVersion: 1,
    },
  );
  const [favoriteTemplates, setFavoriteTemplates] = useState<FoodItem[]>(() => {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as Record<string, Partial<Record<MealType, FoodItem[]>>>;
      return parsed[profileId]?.[initial?.mealType ?? "déjeuner"] ?? [];
    } catch {
      return [];
    }
  });

  const stepLabel = useMemo(() => `Étape ${step}/5`, [step]);
  const learnedSuggestions = useMemo(() => {
    const scoreByFood = new Map<string, number>();
    for (const item of historicalEntries) {
      for (const food of item.foods) {
        const name = (food.name ?? "").trim();
        if (!name) continue;
        const current = scoreByFood.get(name) ?? 0;
        // Priorise les aliments déjà vus sur le même type de prise.
        scoreByFood.set(name, current + (item.mealType === entry.mealType ? 3 : 1));
      }
    }
    return [...scoreByFood.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
  }, [historicalEntries, entry.mealType]);
  const learnedMealTemplates = useMemo(() => {
    const templates = new Map<string, { foods: FoodItem[]; score: number }>();
    for (const item of historicalEntries) {
      if (item.mealType !== entry.mealType) continue;
      const cleanedFoods = item.foods
        .map((food) => ({
          ...food,
          name: (food.name ?? "").trim(),
        }))
        .filter((food) => food.name);
      if (!cleanedFoods.length) continue;
      const key = cleanedFoods
        .map((food) => food.name.toLowerCase())
        .sort()
        .join("|");
      const existing = templates.get(key);
      if (!existing) {
        templates.set(key, {
          foods: cleanedFoods.slice(0, 8).map((food) => ({
            id: crypto.randomUUID(),
            name: food.name,
            quantity: food.quantity ?? "1",
            unit: food.unit ?? "portion",
          })),
          score: 1,
        });
      } else {
        existing.score += 1;
      }
    }
    return [...templates.values()]
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [historicalEntries, entry.mealType]);
  const combinedSuggestions = useMemo(() => {
    const unique = new Set<string>();
    for (const item of learnedSuggestions) unique.add(item);
    for (const item of standardFoods) unique.add(item);
    return [...unique];
  }, [learnedSuggestions]);
  const favoriteTemplatesForMeal = useMemo(() => {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as Record<string, Partial<Record<MealType, FoodItem[]>>>;
      const templates = parsed[profileId]?.[entry.mealType] ?? [];
      return templates.map((food) => ({
        id: crypto.randomUUID(),
        name: food.name,
        quantity: food.quantity ?? "1",
        unit: food.unit ?? "portion",
      }));
    } catch {
      return [];
    }
  }, [profileId, entry.mealType, favoriteTemplates]);

  const addSuggestedFood = (foodName: string) => {
    const firstEmpty = entry.foods.find((f) => !String(f.name ?? "").trim());
    if (firstEmpty) {
      setFood(firstEmpty.id, "name", foodName);
      return;
    }
    setEntry((prev) => ({
      ...prev,
      foods: [...prev.foods, { id: crypto.randomUUID(), name: foodName, quantity: "1", unit: "portion" }],
    }));
  };
  const applyMealTemplate = (templateFoods: FoodItem[]) => {
    setEntry((prev) => ({
      ...prev,
      foods: templateFoods.map((food) => ({
        id: crypto.randomUUID(),
        name: food.name,
        quantity: food.quantity ?? "1",
        unit: food.unit ?? "portion",
      })),
    }));
  };
  const appendMealTemplate = (templateFoods: FoodItem[]) => {
    setEntry((prev) => ({
      ...prev,
      foods: [
        ...prev.foods,
        ...templateFoods.map((food) => ({
          id: crypto.randomUUID(),
          name: food.name,
          quantity: food.quantity ?? "1",
          unit: food.unit ?? "portion",
        })),
      ],
    }));
  };
  const saveCurrentFoodsAsFavorite = () => {
    const currentFoods = entry.foods
      .map((food) => ({
        id: crypto.randomUUID(),
        name: (food.name ?? "").trim(),
        quantity: food.quantity ?? "1",
        unit: food.unit ?? "portion",
      }))
      .filter((food) => food.name);
    if (!currentFoods.length) return;

    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    let parsed: Record<string, Partial<Record<MealType, FoodItem[]>>> = {};
    if (raw) {
      try {
        parsed = JSON.parse(raw) as Record<string, Partial<Record<MealType, FoodItem[]>>>;
      } catch {
        parsed = {};
      }
    }
    parsed[profileId] = parsed[profileId] ?? {};
    parsed[profileId][entry.mealType] = currentFoods;
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(parsed));
    setFavoriteTemplates(currentFoods);
  };

  const setFood = (id: string, key: keyof FoodItem, value: string) => {
    setEntry((prev) => ({
      ...prev,
      foods: prev.foods.map((f) => (f.id === id ? { ...f, [key]: value } : f)),
    }));
  };

  return (
    <section className="card">
      <h1>Saisie d’une prise alimentaire</h1>
      <p>{stepLabel}</p>
      <p className="field-help">
        Saisie rapide : complétez uniquement ce qui est utile, les champs peuvent rester partiels.
      </p>
      <label>Date et heure<input type="datetime-local" value={entry.dateTime} onChange={(e) => setEntry({ ...entry, dateTime: e.target.value })} /></label>

      {step === 1 ? (
        <div className="stack">
          <label>Type
            <select value={entry.mealType} onChange={(e) => setEntry({ ...entry, mealType: e.target.value as MealType })}>{mealTypes.map((v) => <option key={v}>{v}</option>)}</select>
          </label>
          <label>Lieu
            <select value={entry.location} onChange={(e) => setEntry({ ...entry, location: e.target.value as LocationType })}>{locations.map((v) => <option key={v}>{v}</option>)}</select>
          </label>
          <label>Avec qui
            <select value={entry.company} onChange={(e) => setEntry({ ...entry, company: e.target.value as CompanyType })}>{companies.map((v) => <option key={v}>{v}</option>)}</select>
          </label>
          <label>Activité simultanée
            <select value={entry.simultaneousActivity} onChange={(e) => setEntry({ ...entry, simultaneousActivity: e.target.value as SimultaneousActivityType, eatingWhileDoingSomething: e.target.value === "aucune" ? false : entry.eatingWhileDoingSomething })}>{activities.map((v) => <option key={v}>{v}</option>)}</select>
          </label>
          <label><input type="checkbox" checked={entry.eatingWhileDoingSomething} disabled={entry.simultaneousActivity === "aucune"} onChange={(e) => setEntry({ ...entry, eatingWhileDoingSomething: e.target.checked })} /> Manger en faisant autre chose</label>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="stack">
          <p className="field-help">
            <strong>Quantité</strong> = nombre (ex: 2, 150). <strong>Unité</strong> = mesure associée (ex: tranche, grammes, bol).
          </p>
          <div>
            <p className="field-help">
              Suggestions automatiques (selon vos habitudes sur ce profil) :
            </p>
            <div className="chips">
              {combinedSuggestions.slice(0, 10).map((foodName) => (
                <button key={foodName} type="button" className="chip" onClick={() => addSuggestedFood(foodName)}>
                  + {foodName}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="field-help">Favori manuel ({entry.mealType}) :</p>
            <div className="chips">
              <button type="button" className="chip active" onClick={saveCurrentFoodsAsFavorite}>
                Mémoriser ce repas comme favori
              </button>
              {favoriteTemplatesForMeal.length ? (
                <>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => applyMealTemplate(favoriteTemplatesForMeal)}
                  >
                    Remplacer par le favori ({favoriteTemplatesForMeal.map((f) => f.name).slice(0, 3).join(", ")}
                    {favoriteTemplatesForMeal.length > 3 ? "..." : ""})
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => appendMealTemplate(favoriteTemplatesForMeal)}
                  >
                    Ajouter le favori au repas courant
                  </button>
                </>
              ) : null}
            </div>
          </div>
          {learnedMealTemplates.length ? (
            <div>
              <p className="field-help">
                Repas type ({entry.mealType}) en 1 clic :
              </p>
              <div className="chips">
                {learnedMealTemplates.map((template, index) => (
                  <div key={`template-${index}`} className="template-actions">
                    <button
                      type="button"
                      className="chip"
                      onClick={() => applyMealTemplate(template.foods)}
                    >
                      {`Remplacer par type ${index + 1}: ${template.foods.map((f) => f.name).slice(0, 3).join(", ")}${template.foods.length > 3 ? "..." : ""}`}
                    </button>
                    <button
                      type="button"
                      className="chip"
                      onClick={() => appendMealTemplate(template.foods)}
                    >
                      Ajouter type {index + 1}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          {entry.foods.map((food) => (
            <div key={food.id} className="food-row">
              <input
                list={`foods-${food.id}`}
                placeholder="Aliment (ex: Pain)"
                value={food.name}
                onChange={(e) => setFood(food.id, "name", e.target.value)}
              />
              <datalist id={`foods-${food.id}`}>
                {combinedSuggestions.map((v) => (
                  <option key={v} value={v} />
                ))}
              </datalist>
              <input
                inputMode="decimal"
                placeholder="Quantité (ex: 2)"
                value={String(food.quantity ?? "")}
                onChange={(e) => setFood(food.id, "quantity", e.target.value)}
              />
              <select value={food.unit ?? "portion"} onChange={(e) => setFood(food.id, "unit", e.target.value)}>
                {foodUnits.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <button onClick={() => setEntry({ ...entry, foods: entry.foods.filter((f) => f.id !== food.id) })}>Supprimer</button>
            </div>
          ))}
          <button onClick={() => setEntry({ ...entry, foods: [...entry.foods, { id: crypto.randomUUID(), name: "", quantity: "", unit: "portion" }] })}>
            Ajouter un aliment
          </button>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="stack">
          <label>Raison principale
            <select value={entry.mainReason} onChange={(e) => setEntry({ ...entry, mainReason: e.target.value as MainReasonType })}>{reasons.map((v) => <option key={v}>{v}</option>)}</select>
          </label>
          <label>
            Écoute alimentaire: {entry.foodListeningScore ?? "Non renseigné"} / 10
            <input type="range" min={0} max={10} value={entry.foodListeningScore ?? 5} onChange={(e) => setEntry({ ...entry, foodListeningScore: Number(e.target.value) })} />
            <span className="scale-caption">Échelle 0 à 10 — 0 = aucune écoute de la faim/envie, 10 = pleine écoute de la faim/envie.</span>
          </label>
          <label>
            Contrôle mental: {entry.mentalControlScore ?? "Non renseigné"} / 10
            <input type="range" min={0} max={10} value={entry.mentalControlScore ?? 5} onChange={(e) => setEntry({ ...entry, mentalControlScore: Number(e.target.value) })} />
            <span className="scale-caption">Échelle 0 à 10 — 0 = aucun contrôle mental, 10 = contrôle mental très présent.</span>
          </label>
          <p>Pensées de contrôle</p>
          <div className="chips">{controlThoughtsAll.map((v) => <button key={v} className={entry.controlThoughts.includes(v) ? "chip active" : "chip"} onClick={() => setEntry({ ...entry, controlThoughts: toggle(entry.controlThoughts, v) })}>{v}</button>)}</div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="stack">
          <label>
            Faim avant: {entry.hungerBefore ?? "Non renseigné"} / 10
            <input type="range" min={0} max={10} value={entry.hungerBefore ?? 5} onChange={(e) => setEntry({ ...entry, hungerBefore: Number(e.target.value) })} />
            <span className="scale-caption">Échelle 0 à 10 — 0 = aucune faim, 10 = faim très intense.</span>
          </label>
          <label>
            Satiété après: {entry.satietyAfter ?? "Non renseigné"} / 10
            <input type="range" min={0} max={10} value={entry.satietyAfter ?? 5} onChange={(e) => setEntry({ ...entry, satietyAfter: Number(e.target.value) })} />
            <span className="scale-caption">Échelle 0 à 10 — 0 = pas rassasié, 10 = trop plein.</span>
          </label>
          <label>Envie de continuer
            <select value={entry.desireToContinueEating ?? ""} onChange={(e) => setEntry({ ...entry, desireToContinueEating: (e.target.value || null) as DesireLevel | null })}><option value="">Non renseigné</option>{desireLevels.map((v) => <option key={v}>{v}</option>)}</select>
          </label>
          <label>Raison d’arrêt
            <select value={entry.stopReason ?? ""} onChange={(e) => setEntry({ ...entry, stopReason: (e.target.value || null) as StopReasonType | null })}><option value="">Non renseigné</option>{stopReasons.map((v) => <option key={v}>{v}</option>)}</select>
          </label>
          <label>
            Confort/inconfort: {entry.postMealComfort ?? "Non renseigné"} / 10
            <input type="range" min={0} max={10} value={entry.postMealComfort ?? 2} onChange={(e) => setEntry({ ...entry, postMealComfort: Number(e.target.value) })} />
            <span className="scale-caption">Échelle 0 à 10 — 0 = très confortable, 10 = très inconfortable.</span>
          </label>
          <div className="chips">{discomforts.map((v) => <button key={v} className={entry.discomfortSymptoms.includes(v) ? "chip active" : "chip"} onClick={() => setEntry({ ...entry, discomfortSymptoms: toggle(entry.discomfortSymptoms, v) })}>{v}</button>)}</div>
        </div>
      ) : null}

      {step === 5 ? (
        <div className="stack">
          <label>Niveau de perte de contrôle
            <select value={entry.lossOfControlLevel} onChange={(e) => setEntry({ ...entry, lossOfControlLevel: e.target.value as LossOfControlLevel })}>{lossLevels.map((v) => <option key={v}>{v}</option>)}</select>
          </label>
          <p>Détails</p>
          <div className="chips">{lossDetailsAll.map((v) => <button key={v} className={entry.lossOfControlDetails.includes(v) ? "chip active" : "chip"} onClick={() => setEntry({ ...entry, lossOfControlDetails: toggle(entry.lossOfControlDetails, v) })}>{v}</button>)}</div>
          <p>Déclencheurs</p>
          <div className="chips">{lossTriggersAll.map((v) => <button key={v} className={entry.lossOfControlTriggers.includes(v) ? "chip active" : "chip"} onClick={() => setEntry({ ...entry, lossOfControlTriggers: toggle(entry.lossOfControlTriggers, v) })}>{v}</button>)}</div>
          <label>Commentaire<textarea value={entry.comment ?? ""} onChange={(e) => setEntry({ ...entry, comment: e.target.value })} /></label>
          <label>Ajouter une photo de l’assiette
            <input type="file" accept="image/*" capture="environment" onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)} />
          </label>
          <p className="field-help">
            Pensez à montrer le pouce sur le côté de l’assiette pour aider à estimer les dimensions.
            {thumbWidthCm !== null ? ` (largeur enregistrée: ${thumbWidthCm.toFixed(1)} cm)` : " (largeur du pouce non renseignée dans Paramètres)."}
          </p>
          {photoFile ? <p>Photo sélectionnée : {photoFile.name}</p> : null}
        </div>
      ) : null}

      <div className="row wrap">
        <button onClick={onCancel}>Annuler</button>
        <button disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>Précédent</button>
        <button disabled={step === 5} onClick={() => setStep((s) => Math.min(5, s + 1))}>Suivant</button>
        <button onClick={() => onSave({ ...entry, updatedAt: new Date().toISOString(), profileId }, false, photoFile)}>Enregistrer</button>
        <button onClick={() => onSave({ ...entry, updatedAt: new Date().toISOString(), profileId, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, true, photoFile)}>Enregistrer et ajouter une autre prise</button>
      </div>
    </section>
  );
}
