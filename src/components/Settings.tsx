import { useEffect, useState } from "react";
import type { Profile } from "../models/types";

type Props = {
  profile: Profile;
  trackingStartDate: string | null;
  onBack: () => void;
  onSave: (date: string | null) => void;
  onSaveThumbWidth: (value: number | null) => void;
};

export function Settings({ profile, trackingStartDate, onBack, onSave, onSaveThumbWidth }: Props) {
  const [thumbInput, setThumbInput] = useState("");

  useEffect(() => {
    setThumbInput(profile.thumbWidthCm === null ? "" : profile.thumbWidthCm.toFixed(1));
  }, [profile.thumbWidthCm]);

  const persistThumbWidth = () => {
    const parsed = Number.parseFloat(thumbInput.replace(",", "."));
    if (!thumbInput.trim()) {
      onSaveThumbWidth(null);
      return;
    }
    if (Number.isNaN(parsed) || parsed <= 0) return;
    onSaveThumbWidth(Number(parsed.toFixed(1)));
  };

  return (
    <section className="card">
      <h1>Paramètres</h1>
      <button onClick={onBack}>Retour</button>
      <label>Date de début du suivi
        <input type="date" value={trackingStartDate?.slice(0, 10) ?? ""} onChange={(e) => onSave(e.target.value ? new Date(e.target.value).toISOString() : null)} />
      </label>
      <label>
        Largeur du pouce de {profile.name} (cm, 1 décimale)
        <input
          type="number"
          inputMode="decimal"
          step="0.1"
          min="0.1"
          placeholder="ex: 2.4"
          value={thumbInput}
          onChange={(e) => setThumbInput(e.target.value)}
          onBlur={persistThumbWidth}
        />
      </label>
      <p className="field-help">
        Mesurer au niveau le plus large du pouce. Lors de la photo, placer le pouce visible à côté de l’assiette pour une estimation visuelle.
      </p>
    </section>
  );
}
