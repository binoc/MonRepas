import { useEffect, useMemo, useState } from "react";
import "./styles/app.css";
import { DataPanel } from "./components/DataPanel";
import { EntryWizard } from "./components/EntryWizard";
import { ExportPanel } from "./components/ExportPanel";
import { History } from "./components/History";
import { Home } from "./components/Home";
import { Privacy } from "./components/Privacy";
import { ProfileSelector } from "./components/ProfileSelector";
import { Settings } from "./components/Settings";
import { Summary } from "./components/Summary";
import { db, ensureDefaultProfiles } from "./db/db";
import type { FoodEntry, Profile } from "./models/types";
import { exportData } from "./utils/exportZip";
import { buildPdfSummary } from "./utils/exportPdf";
import { processPhoto } from "./utils/photos";

type View = "home" | "entry" | "history" | "summary" | "export" | "privacy" | "settings" | "data";

function App() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [view, setView] = useState<View>("home");
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [trackingStartDate, setTrackingStartDate] = useState<string | null>(null);
  const [lastExportAtByProfile, setLastExportAtByProfile] = useState<Record<string, string | null>>({});

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? null,
    [profiles, activeProfileId],
  );

  useEffect(() => {
    async function init() {
      const p = await ensureDefaultProfiles();
      setProfiles(p);
      const savedProfile = localStorage.getItem("monrepas-active-profile");
      setActiveProfileId(savedProfile && p.some((x) => x.id === savedProfile) ? savedProfile : p[0]?.id ?? null);
      const settings = await db.settings.get("main");
      setTrackingStartDate(settings?.trackingStartDate ?? null);
      setLastExportAtByProfile(settings?.lastExportAtByProfile ?? {});
      const allEntries = await db.foodEntries.toArray();
      setEntries(allEntries);
    }
    void init();
  }, []);

  useEffect(() => {
    if (activeProfileId) localStorage.setItem("monrepas-active-profile", activeProfileId);
  }, [activeProfileId]);

  const profileEntries = useMemo(
    () => entries.filter((e) => e.profileId === activeProfileId).sort((a, b) => b.dateTime.localeCompare(a.dateTime)),
    [entries, activeProfileId],
  );

  async function persistSettings(next: Partial<{ trackingStartDate: string | null; lastExportAtByProfile: Record<string, string | null> }>) {
    const current = (await db.settings.get("main")) ?? { id: "main", trackingStartDate: null, lastExportAtByProfile: {} };
    const merged = { ...current, ...next };
    await db.settings.put(merged);
    setTrackingStartDate(merged.trackingStartDate);
    setLastExportAtByProfile(merged.lastExportAtByProfile);
  }

  async function handleSave(entry: FoodEntry, saveAndNew: boolean, photoFile: File | null) {
    await db.foodEntries.put(entry);
    if (photoFile) {
      const p = await processPhoto(photoFile);
      const photoId = entry.photoId ?? crypto.randomUUID();
      await db.photos.put({
        id: photoId,
        entryId: entry.id,
        profileId: entry.profileId,
        blob: p.blob,
        thumbnailBlob: p.thumbnailBlob,
        mimeType: "image/jpeg",
        width: p.width,
        height: p.height,
        sizeBytes: p.blob.size,
        thumbnailWidth: p.thumbnailWidth,
        thumbnailHeight: p.thumbnailHeight,
        thumbnailSizeBytes: p.thumbnailBlob.size,
        createdAt: new Date().toISOString(),
      });
      await db.foodEntries.update(entry.id, { photoId });
    }
    setEntries(await db.foodEntries.toArray());
    setEditingEntryId(null);
    setView(saveAndNew ? "entry" : "home");
  }

  async function handleSaveThumbWidth(value: number | null) {
    if (!activeProfile) return;
    await db.profiles.update(activeProfile.id, { thumbWidthCm: value });
    setProfiles(await db.profiles.toArray());
  }

  async function handleDeleteEntry(id: string) {
    if (!confirm("Cette action supprimera définitivement cette entrée. Continuer ?")) return;
    await db.foodEntries.delete(id);
    await db.photos.where("entryId").equals(id).delete();
    setEntries(await db.foodEntries.toArray());
  }

  async function handleExport(scope: "marc" | "christine" | "all", includePdf: boolean) {
    const allEntries = await db.foodEntries.toArray();
    const pdf = includePdf ? await buildPdfSummary(profiles, allEntries, scope) : null;
    await exportData(profiles, scope, pdf);
    const next = {
      ...lastExportAtByProfile,
      [scope]: new Date().toISOString(),
    };
    await persistSettings({ lastExportAtByProfile: next });
  }

  async function insertDemoData() {
    if (profiles.length < 2) return;
    const now = new Date();
    const demo: FoodEntry[] = [];
    for (let d = 0; d < 7; d += 1) {
      for (const profile of profiles) {
        demo.push({
          id: crypto.randomUUID(),
          profileId: profile.id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          dateTime: new Date(now.getTime() - d * 86400000 + 12 * 3600000).toISOString().slice(0, 16),
          mealType: d % 2 ? "déjeuner" : "dîner",
          location: "domicile",
          company: d % 3 ? "seul" : "conjoint/famille",
          simultaneousActivity: d % 2 ? "aucune" : "télévision",
          eatingWhileDoingSomething: d % 2 === 0,
          foods: [{ id: crypto.randomUUID(), name: d % 2 ? "salade" : "pâtes", quantity: "1", unit: "assiette" }],
          mainReason: d % 2 ? "faim" : "plaisir",
          foodListeningScore: 4 + (d % 4),
          mentalControlScore: 3 + (d % 5),
          controlThoughts: d % 3 ? [] : ["je dois limiter la quantité"],
          hungerBefore: 2 + (d % 5),
          satietyAfter: 5 + (d % 4),
          desireToContinueEating: d % 2 ? "un peu" : "pas du tout",
          stopReason: "j’ai décidé d’arrêter",
          postMealComfort: d % 3,
          discomfortSymptoms: d % 4 ? [] : ["lourdeur"],
          lossOfControlLevel: d % 6 ? "aucune" : "légère",
          lossOfControlDetails: d % 6 ? [] : ["j’ai mangé plus que prévu"],
          lossOfControlTriggers: d % 6 ? [] : ["fatigue"],
          photoId: null,
          comment: "",
          schemaVersion: 1,
        });
      }
    }
    await db.foodEntries.bulkPut(demo);
    setEntries(await db.foodEntries.toArray());
  }

  if (!activeProfile) return <ProfileSelector profiles={profiles} onSelect={setActiveProfileId} />;

  const editingEntry = editingEntryId ? profileEntries.find((e) => e.id === editingEntryId) ?? null : null;
  return (
    <main className="app">
      <header className="topbar">
        <strong>MonRepas</strong>
        <button onClick={() => setActiveProfileId(null)}>Changer de profil</button>
      </header>
      {view === "home" ? (
        <Home
          profile={activeProfile}
          entries={profileEntries}
          trackingStartDate={trackingStartDate}
          lastExportAt={lastExportAtByProfile[activeProfile.id] ?? null}
          onNavigate={(v) => setView(v as View)}
        />
      ) : null}
      {view === "entry" ? (
        <EntryWizard
          profileId={activeProfile.id}
          historicalEntries={profileEntries}
          thumbWidthCm={activeProfile.thumbWidthCm}
          initial={editingEntry}
          onCancel={() => {
            setEditingEntryId(null);
            setView("home");
          }}
          onSave={(entry, saveAndNew, photoFile) => void handleSave(entry, saveAndNew, photoFile)}
        />
      ) : null}
      {view === "history" ? (
        <History
          entries={profileEntries}
          onBack={() => setView("home")}
          onEdit={(id) => {
            setEditingEntryId(id);
            setView("entry");
          }}
          onDelete={(id) => void handleDeleteEntry(id)}
        />
      ) : null}
      {view === "summary" ? <Summary entries={profileEntries} onBack={() => setView("home")} /> : null}
      {view === "export" ? <ExportPanel profiles={profiles} entries={profileEntries} onBack={() => setView("home")} onExport={(s, p) => void handleExport(s, p)} /> : null}
      {view === "privacy" ? <Privacy onBack={() => setView("home")} /> : null}
      {view === "settings" ? (
        <Settings
          profile={activeProfile}
          trackingStartDate={trackingStartDate}
          onBack={() => setView("home")}
          onSave={(d) => void persistSettings({ trackingStartDate: d })}
          onSaveThumbWidth={(v) => void handleSaveThumbWidth(v)}
        />
      ) : null}
      {view === "data" ? (
        <DataPanel
          onBack={() => setView("home")}
          onDeleteProfileData={() => {
            if (!confirm(`Cette action supprimera définitivement les données locales de ${activeProfile.name}. Continuer ?`)) return;
            void (async () => {
              const ids = profileEntries.map((e) => e.id);
              await db.foodEntries.bulkDelete(ids);
              await db.photos.where("profileId").equals(activeProfile.id).delete();
              setEntries(await db.foodEntries.toArray());
            })();
          }}
          onDeleteAllData={() => {
            if (!confirm("Cette action supprimera définitivement toutes les données locales. Continuer ?")) return;
            void (async () => {
              await db.foodEntries.clear();
              await db.photos.clear();
              await persistSettings({ trackingStartDate: null, lastExportAtByProfile: {} });
              setEntries([]);
            })();
          }}
          onDeletePhotos={() => {
            if (!confirm("Supprimer toutes les photos locales ?")) return;
            void (async () => {
              await db.photos.clear();
              const all = await db.foodEntries.toArray();
              await Promise.all(all.map((e) => db.foodEntries.update(e.id, { photoId: null })));
              setEntries(await db.foodEntries.toArray());
            })();
          }}
          onResetStartDate={() => void persistSettings({ trackingStartDate: null })}
        />
      ) : null}
      {import.meta.env.DEV ? (
        <footer className="dev-tools">
          <button onClick={() => void insertDemoData()}>Insérer données de démonstration</button>
        </footer>
      ) : null}
    </main>
  );
}

export default App;
