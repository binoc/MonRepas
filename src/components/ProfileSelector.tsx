import type { Profile } from "../models/types";

type Props = {
  profiles: Profile[];
  onSelect: (profileId: string) => void;
};

export function ProfileSelector({ profiles, onSelect }: Props) {
  return (
    <section className="card">
      <h1>Qui utilise MonRepas ?</h1>
      <div className="row">
        {profiles.map((profile) => (
          <button key={profile.id} className="big-button" onClick={() => onSelect(profile.id)}>
            {profile.name}
          </button>
        ))}
      </div>
    </section>
  );
}
