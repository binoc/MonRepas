import { useState } from "react";
import type { FoodEntry } from "../models/types";
import { formatDateTime } from "../utils/dates";

type Props = {
  entries: FoodEntry[];
  onBack: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};

type Filter = "all" | "main-meals" | "snacks" | "loss" | "activity" | "low-hunger";

export function History({ entries, onBack, onEdit, onDelete }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const filtered = entries.filter((e) => {
    if (filter === "main-meals") return ["petit-déjeuner", "déjeuner", "dîner"].includes(e.mealType);
    if (filter === "snacks") return ["collation", "grignotage"].includes(e.mealType);
    if (filter === "loss") return e.lossOfControlLevel !== "aucune";
    if (filter === "activity") return e.simultaneousActivity !== "aucune";
    if (filter === "low-hunger") return e.hungerBefore !== null && e.hungerBefore <= 3;
    return true;
  });
  const byDay = filtered.reduce<Record<string, FoodEntry[]>>((acc, e) => {
    const day = e.dateTime.slice(0, 10);
    acc[day] = acc[day] ?? [];
    acc[day].push(e);
    return acc;
  }, {});
  const days = Object.keys(byDay).sort((a, b) => b.localeCompare(a));
  return (
    <section className="card">
      <h1>Historique</h1>
      <div className="row wrap">
        <button onClick={onBack}>Retour</button>
        <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
          <option value="all">Tous</option>
          <option value="main-meals">Repas principaux</option>
          <option value="snacks">Collations / grignotages</option>
          <option value="loss">Avec perte de contrôle</option>
          <option value="activity">Avec activité simultanée</option>
          <option value="low-hunger">Avec faim faible</option>
        </select>
      </div>
      {days.map((day) => (
        <div key={day} className="day-block">
          <h3>{new Date(day).toLocaleDateString("fr-FR")}</h3>
          {byDay[day].map((e) => (
            <div key={e.id} className="entry-item">
              <p>{formatDateTime(e.dateTime)} - {e.mealType}</p>
              <p>{e.foods.map((f) => f.name).filter(Boolean).join(", ") || "Non renseigné"}</p>
              <p>Faim: {e.hungerBefore ?? "NR"} | Satiété: {e.satietyAfter ?? "NR"} | Activité: {e.simultaneousActivity !== "aucune" ? "oui" : "non"} | Perte: {e.lossOfControlLevel !== "aucune" ? "oui" : "non"}</p>
              <div className="row">
                <button onClick={() => onEdit(e.id)}>Modifier</button>
                <button onClick={() => onDelete(e.id)}>Supprimer</button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
