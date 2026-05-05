import type { FoodEntry, Profile } from "../models/types";
import { daysSince, dayNumberFromStart, formatDateTime } from "../utils/dates";

type Props = {
  profile: Profile;
  entries: FoodEntry[];
  trackingStartDate: string | null;
  lastExportAt: string | null;
  onNavigate: (view: string) => void;
};

export function Home({ profile, entries, trackingStartDate, lastExportAt, onNavigate }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const todayEntries = entries.filter((e) => e.dateTime.slice(0, 10) === today);
  const lastEntry = entries.slice().sort((a, b) => b.dateTime.localeCompare(a.dateTime))[0];
  const dayNumber = dayNumberFromStart(trackingStartDate);
  const daysFromExport = daysSince(lastExportAt);

  return (
    <section className="card">
      <h1>Accueil</h1>
      <p>Profil actif : {profile.name}</p>
      <p>Jour du suivi : {dayNumber ? `J${dayNumber}` : "Non renseigné"}</p>
      <p>Entrées aujourd’hui : {todayEntries.length}</p>
      <p>Dernière entrée : {lastEntry ? formatDateTime(lastEntry.dateTime) : "Aucune"}</p>
      <p>
        Dernier export :{" "}
        {lastExportAt ? `${new Date(lastExportAt).toLocaleDateString("fr-FR")} (${daysFromExport} jour(s))` : "jamais"}
      </p>
      {daysFromExport !== null && daysFromExport > 4 ? <p className="hint">Pensez à sauvegarder vos données.</p> : null}
      <div className="grid-actions">
        <button onClick={() => onNavigate("entry")}>Ajouter une prise alimentaire</button>
        <button onClick={() => onNavigate("history")}>Historique</button>
        <button onClick={() => onNavigate("summary")}>Synthèse</button>
        <button onClick={() => onNavigate("export")}>Exporter</button>
        <button onClick={() => onNavigate("settings")}>Paramètres</button>
        <button onClick={() => onNavigate("privacy")}>Confidentialité</button>
        <button onClick={() => onNavigate("data")}>Données</button>
      </div>
    </section>
  );
}
