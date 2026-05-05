type Props = {
  trackingStartDate: string | null;
  onBack: () => void;
  onSave: (date: string | null) => void;
};

export function Settings({ trackingStartDate, onBack, onSave }: Props) {
  return (
    <section className="card">
      <h1>Paramètres</h1>
      <button onClick={onBack}>Retour</button>
      <label>Date de début du suivi
        <input type="date" value={trackingStartDate?.slice(0, 10) ?? ""} onChange={(e) => onSave(e.target.value ? new Date(e.target.value).toISOString() : null)} />
      </label>
    </section>
  );
}
