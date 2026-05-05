type Props = {
  onBack: () => void;
  onDeleteProfileData: () => void;
  onDeleteAllData: () => void;
  onDeletePhotos: () => void;
  onResetStartDate: () => void;
};

export function DataPanel({
  onBack,
  onDeleteProfileData,
  onDeleteAllData,
  onDeletePhotos,
  onResetStartDate,
}: Props) {
  return (
    <section className="card">
      <h1>Données / confidentialité</h1>
      <button onClick={onBack}>Retour</button>
      <div className="stack">
        <button onClick={onDeleteProfileData}>Supprimer les données du profil actif</button>
        <button onClick={onDeleteAllData}>Supprimer toutes les données</button>
        <button onClick={onDeletePhotos}>Supprimer uniquement les photos</button>
        <button onClick={onResetStartDate}>Réinitialiser la date de début du suivi</button>
      </div>
    </section>
  );
}
