import type { FoodEntry, Profile } from "../models/types";

function escapeCsv(value: unknown): string {
  if (value === null || value === undefined) return "";
  const s = String(value).replace(/"/g, '""');
  return `"${s}"`;
}

export function entriesToCsv(entries: FoodEntry[], profiles: Profile[]): string {
  const profileMap = new Map(profiles.map((p) => [p.id, p.name]));
  const headers = [
    "profileId",
    "profileName",
    "dateTime",
    "mealType",
    "location",
    "company",
    "simultaneousActivity",
    "eatingWhileDoingSomething",
    "foodsSummary",
    "mainReason",
    "foodListeningScore",
    "mentalControlScore",
    "controlThoughts",
    "hungerBefore",
    "satietyAfter",
    "desireToContinueEating",
    "stopReason",
    "postMealComfort",
    "discomfortSymptoms",
    "lossOfControlLevel",
    "lossOfControlDetails",
    "lossOfControlTriggers",
    "hasPhoto",
    "comment",
  ];
  const lines = [headers.map(escapeCsv).join(",")];
  for (const entry of entries) {
    lines.push(
      [
        entry.profileId,
        profileMap.get(entry.profileId) ?? "",
        entry.dateTime,
        entry.mealType,
        entry.location,
        entry.company,
        entry.simultaneousActivity,
        entry.eatingWhileDoingSomething,
        entry.foods.map((f) => `${f.name}${f.quantity ? ` (${f.quantity} ${f.unit ?? ""})` : ""}`).join(" | "),
        entry.mainReason,
        entry.foodListeningScore,
        entry.mentalControlScore,
        entry.controlThoughts.join(" | "),
        entry.hungerBefore,
        entry.satietyAfter,
        entry.desireToContinueEating,
        entry.stopReason,
        entry.postMealComfort,
        entry.discomfortSymptoms.join(" | "),
        entry.lossOfControlLevel,
        entry.lossOfControlDetails.join(" | "),
        entry.lossOfControlTriggers.join(" | "),
        Boolean(entry.photoId),
        entry.comment ?? "",
      ]
        .map(escapeCsv)
        .join(","),
    );
  }
  return lines.join("\n");
}
