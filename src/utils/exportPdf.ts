import { jsPDF } from "jspdf";
import type { FoodEntry, Profile } from "../models/types";

function avg(values: Array<number | null>): string {
  const v = values.filter((n): n is number => typeof n === "number");
  if (!v.length) return "Donnée insuffisante";
  return (v.reduce((a, b) => a + b, 0) / v.length).toFixed(2);
}

export async function buildPdfSummary(
  profiles: Profile[],
  entries: FoodEntry[],
  scope: "marc" | "christine" | "all",
): Promise<Blob> {
  const selectedProfiles = scope === "all" ? profiles : profiles.filter((p) => p.id === scope);
  const selectedIds = new Set(selectedProfiles.map((p) => p.id));
  const filtered = entries.filter((e) => selectedIds.has(e.profileId));

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  let y = 50;
  doc.setFontSize(18);
  doc.text("MonRepas - Synthèse", 40, y);
  y += 30;
  doc.setFontSize(12);
  doc.text(`Profil: ${scope === "all" ? "Tous" : selectedProfiles[0]?.name ?? "Non renseigné"}`, 40, y);
  y += 20;
  doc.text(`Date: ${new Date().toLocaleDateString("fr-FR")}`, 40, y);
  y += 30;
  doc.text(`Nombre total de prises: ${filtered.length}`, 40, y);
  y += 20;
  doc.text(`Faim moyenne: ${avg(filtered.map((e) => e.hungerBefore))}`, 40, y);
  y += 20;
  doc.text(`Satiete moyenne: ${avg(filtered.map((e) => e.satietyAfter))}`, 40, y);
  y += 20;
  doc.text(`Ecoute alimentaire moyenne: ${avg(filtered.map((e) => e.foodListeningScore))}`, 40, y);
  y += 20;
  doc.text(`Controle mental moyen: ${avg(filtered.map((e) => e.mentalControlScore))}`, 40, y);
  y += 20;
  doc.text(
    `Prises avec faim faible (<=3): ${filtered.filter((e) => (e.hungerBefore ?? 99) <= 3).length}`,
    40,
    y,
  );
  y += 20;
  doc.text(
    `Prises avec activite simultanee: ${filtered.filter((e) => e.simultaneousActivity !== "aucune").length}`,
    40,
    y,
  );
  y += 20;
  doc.text(
    `Prises avec perte de controle: ${filtered.filter((e) => e.lossOfControlLevel !== "aucune").length}`,
    40,
    y,
  );

  doc.addPage();
  y = 50;
  doc.setFontSize(15);
  doc.text("Tableau synthetique (par jour)", 40, y);
  y += 24;
  doc.setFontSize(10);
  const byDay: Record<string, FoodEntry[]> = {};
  for (const e of filtered) {
    const day = e.dateTime.slice(0, 10);
    byDay[day] = byDay[day] ?? [];
    byDay[day].push(e);
  }
  const days = Object.keys(byDay).sort();
  for (const day of days) {
    const items = byDay[day];
    const line = `${day} | prises: ${items.length} | faim: ${avg(items.map((i) => i.hungerBefore))} | satiete: ${avg(items.map((i) => i.satietyAfter))}`;
    doc.text(line, 40, y);
    y += 16;
    if (y > 780) {
      doc.addPage();
      y = 40;
    }
  }
  return doc.output("blob");
}
