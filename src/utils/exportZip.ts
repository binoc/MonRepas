import JSZip from "jszip";
import { saveAs } from "file-saver";
import { db } from "../db/db";
import type { Profile } from "../models/types";
import { entriesToCsv } from "./csv";
import { buildSummary } from "./summaries";

export async function exportData(
  profiles: Profile[],
  scope: "marc" | "christine" | "all",
  pdfBlob?: Blob | null,
): Promise<void> {
  const zip = new JSZip();
  const selectedProfiles = scope === "all" ? profiles : profiles.filter((p) => p.id === scope);
  const selectedIds = new Set(selectedProfiles.map((p) => p.id));
  const entries = (await db.foodEntries.toArray()).filter((e) => selectedIds.has(e.profileId));
  const photos = (await db.photos.toArray()).filter((p) => selectedIds.has(p.profileId));

  zip.file("entries.json", JSON.stringify(entries, null, 2));
  zip.file("entries.csv", entriesToCsv(entries, profiles));
  zip.file(
    "summary.json",
    JSON.stringify(
      buildSummary(
        entries,
        profiles,
        scope === "all" ? "Tous" : selectedProfiles[0]?.name ?? "Non renseigné",
      ),
      null,
      2,
    ),
  );

  if (pdfBlob) {
    const day = new Date().toISOString().slice(0, 10);
    const pdfName =
      scope === "all"
        ? `MonRepas_Synthese_Tous_${day}.pdf`
        : `MonRepas_Synthese_${selectedProfiles[0]?.name ?? "Profil"}_${day}.pdf`;
    zip.file(pdfName, pdfBlob);
  }

  const photosFolder = zip.folder("photos");
  for (const photo of photos) {
    const profileName = profiles.find((p) => p.id === photo.profileId)?.name ?? "Profil";
    const entry = entries.find((e) => e.id === photo.entryId);
    const datePart = (entry?.dateTime ?? photo.createdAt).replaceAll(":", "-").replace("T", "_").slice(0, 16);
    photosFolder?.file(`${datePart}_${profileName}_${photo.entryId}.jpg`, photo.blob);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  const day = new Date().toISOString().slice(0, 10);
  const fileName =
    scope === "all"
      ? `MonRepas_Export_Tous_${day}.zip`
      : `MonRepas_Export_${selectedProfiles[0]?.name ?? "Profil"}_${day}.zip`;
  saveAs(blob, fileName);
}
