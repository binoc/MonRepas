import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import type { FoodEntry } from "../models/types";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Legend, Tooltip);

type Props = { entries: FoodEntry[]; onBack: () => void };

export function Summary({ entries, onBack }: Props) {
  const byDay = entries.reduce<Record<string, FoodEntry[]>>((acc, e) => {
    const day = e.dateTime.slice(0, 10);
    acc[day] = acc[day] ?? [];
    acc[day].push(e);
    return acc;
  }, {});
  const days = Object.keys(byDay).sort();
  const avg = (arr: Array<number | null>) => {
    const v = arr.filter((n): n is number => typeof n === "number");
    return v.length ? Number((v.reduce((a, b) => a + b, 0) / v.length).toFixed(2)) : null;
  };

  const hungerSeries = days.map((d) => avg(byDay[d].map((e) => e.hungerBefore)) ?? 0);
  const satietySeries = days.map((d) => avg(byDay[d].map((e) => e.satietyAfter)) ?? 0);
  const listenSeries = days.map((d) => avg(byDay[d].map((e) => e.foodListeningScore)) ?? 0);
  const controlSeries = days.map((d) => avg(byDay[d].map((e) => e.mentalControlScore)) ?? 0);
  const reasons = entries.reduce<Record<string, number>>((acc, e) => ((acc[e.mainReason] = (acc[e.mainReason] ?? 0) + 1), acc), {});
  const triggers = entries.flatMap((e) => e.lossOfControlTriggers).reduce<Record<string, number>>((acc, t) => ((acc[t] = (acc[t] ?? 0) + 1), acc), {});
  const withActivity = entries.filter((e) => e.simultaneousActivity !== "aucune").length;
  const withoutActivity = entries.length - withActivity;

  return (
    <section className="card">
      <h1>Synthèse</h1>
      <button onClick={onBack}>Retour</button>
      <p>Nombre de prises alimentaires renseignées : {entries.length}</p>
      <p>Nombre de prises avec faim faible : {entries.filter((e) => (e.hungerBefore ?? 99) <= 3).length}</p>
      <p>Nombre de repas pris en faisant autre chose : {withActivity}</p>
      <Line data={{ labels: days, datasets: [{ label: "Faim avant", data: hungerSeries }] }} />
      <Line data={{ labels: days, datasets: [{ label: "Satiété après", data: satietySeries }] }} />
      <Line data={{ labels: days, datasets: [{ label: "Écoute", data: listenSeries }, { label: "Contrôle", data: controlSeries }] }} />
      <Bar data={{ labels: ["Sans activité", "Avec activité"], datasets: [{ label: "Prises", data: [withoutActivity, withActivity] }] }} />
      <Bar data={{ labels: Object.keys(reasons), datasets: [{ label: "Raisons principales", data: Object.values(reasons) }] }} />
      <Bar data={{ labels: Object.keys(triggers), datasets: [{ label: "Déclencheurs perte de contrôle", data: Object.values(triggers) }] }} />
    </section>
  );
}
