type Props = { onBack: () => void };

export function Privacy({ onBack }: Props) {
  return (
    <section className="card">
      <h1>Confidentialité</h1>
      <button onClick={onBack}>Retour</button>
      <p>MonRepas fonctionne localement sur cet appareil.</p>
      <p>Les données saisies, les photos et les synthèses restent stockées dans le navigateur de votre iPhone.</p>
      <p>Aucune donnée n’est envoyée automatiquement sur Internet.</p>
      <p>L’application n’utilise pas de compte utilisateur, pas de suivi publicitaire et pas d’outil d’analyse d’audience.</p>
      <p>Vous pouvez exporter vos données manuellement au format ZIP, CSV et JSON.</p>
      <p>Vous pouvez supprimer les données à tout moment depuis la page Données.</p>
    </section>
  );
}
