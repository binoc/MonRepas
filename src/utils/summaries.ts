import type { FoodEntry, Profile } from "../models/types";

function avg(values: Array<number | null | undefined>): number | null {
  const valid = values.filter((v): v is number => typeof v === "number");
  if (!valid.length) return null;
  return Number((valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(2));
}

export function buildSummary(entries: FoodEntry[], profiles: Profile[], profileLabel: string) {
  const profileMap = new Map(profiles.map((p) => [p.id, p.name]));
  const perDay: Record<string, number> = {};
  const triggerCount: Record<string, number> = {};
  let withActivity = 0;
  let withLowHunger = 0;
  let withLoss = 0;
  for (const e of entries) {
    const day = e.dateTime.slice(0, 10);
    perDay[day] = (perDay[day] ?? 0) + 1;
    if (e.simultaneousActivity !== "aucune") withActivity += 1;
    if (typeof e.hungerBefore === "number" && e.hungerBefore <= 3) withLowHunger += 1;
    if (e.lossOfControlLevel !== "aucune") withLoss += 1;
    for (const t of e.lossOfControlTriggers) {
      triggerCount[t] = (triggerCount[t] ?? 0) + 1;
    }
  }
  const sortedDates = Object.keys(perDay).sort();
  return {
    exportedProfile: profileLabel,
    period: {
      start: sortedDates[0] ?? null,
      end: sortedDates[sortedDates.length - 1] ?? null,
    },
    totalEntries: entries.length,
    entriesPerDay: perDay,
    photosCount: entries.filter((e) => e.photoId).length,
    averageHungerBefore: avg(entries.map((e) => e.hungerBefore)),
    averageSatietyAfter: avg(entries.map((e) => e.satietyAfter)),
    averageFoodListening: avg(entries.map((e) => e.foodListeningScore)),
    averageMentalControl: avg(entries.map((e) => e.mentalControlScore)),
    entriesWithSimultaneousActivity: withActivity,
    entriesWithLowHunger: withLowHunger,
    entriesWithLossOfControl: withLoss,
    mainTriggers: Object.entries(triggerCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
    exportDate: new Date().toISOString(),
    profiles: profileMap,
  };
}
