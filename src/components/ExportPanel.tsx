import type { FoodEntry, Profile } from "../models/types";

type Props = {
  profiles: Profile[];
  entries: FoodEntry[];
  onBack: () => void;
  onExport: (scope: "marc" | "christine" | "all", includePdf: boolean) => void;
};

export function ExportPanel({ onBack, onExport }: Props) {
  return (
    <section className="card">
      <h1>Export / sauvegarde</h1>
      <button onClick={onBack}>Retour</button>
      <div className="stack">
        <button onClick={() => onExport("marc", false)}>Exporter Marc</button>
        <button onClick={() => onExport("christine", false)}>Exporter Christine</button>
        <button onClick={() => onExport("all", false)}>Exporter les deux profils</button>
        <button onClick={() => onExport("marc", true)}>Générer la synthèse PDF de Marc</button>
        <button onClick={() => onExport("christine", true)}>Générer la synthèse PDF de Christine</button>
        <button onClick={() => onExport("all", true)}>Générer les synthèses PDF des deux profils</button>
      </div>
    </section>
  );
}
