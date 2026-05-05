import Dexie, { type Table } from "dexie";
import type { AppSettings, FoodEntry, Photo, Profile } from "../models/types";

export class MonRepasDB extends Dexie {
  profiles!: Table<Profile, string>;
  foodEntries!: Table<FoodEntry, string>;
  photos!: Table<Photo, string>;
  settings!: Table<AppSettings, "main">;

  constructor() {
    super("monrepas-db");
    this.version(1).stores({
      profiles: "id,name",
      foodEntries: "id,profileId,dateTime,mealType,hungerBefore,lossOfControlLevel",
      photos: "id,entryId,profileId",
      settings: "id",
    });
    this.version(2).stores({
      profiles: "id,name",
      foodEntries: "id,profileId,dateTime,mealType,hungerBefore,lossOfControlLevel",
      photos: "id,entryId,profileId",
      settings: "id",
    });
  }
}

export const db = new MonRepasDB();

export async function ensureDefaultProfiles(): Promise<Profile[]> {
  const current = await db.profiles.toArray();
  if (current.length > 0) {
    const normalized = current.map((p) => ({
      ...p,
      thumbWidthCm: typeof p.thumbWidthCm === "number" ? p.thumbWidthCm : null,
    }));
    await db.profiles.bulkPut(normalized);
    return normalized;
  }
  const now = new Date().toISOString();
  const defaults: Profile[] = [
    { id: "marc", name: "Marc", createdAt: now, isDefault: true, thumbWidthCm: null },
    { id: "christine", name: "Christine", createdAt: now, isDefault: true, thumbWidthCm: null },
  ];
  await db.profiles.bulkAdd(defaults);
  await db.settings.put({
    id: "main",
    trackingStartDate: null,
    lastExportAtByProfile: { marc: null, christine: null, all: null },
  });
  return defaults;
}
