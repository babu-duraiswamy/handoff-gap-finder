import type { Person } from '../lib/data';

type Props = {
  action: (formData: FormData) => Promise<void>;
  person?: Person;
  people: Person[];
  parentIds: string[];
  partnerIds: string[];
  submitLabel: string;
  error?: string;
};

export function PersonForm({ action, person, people, parentIds, partnerIds, submitLabel, error }: Props) {
  const options = people.filter((p) => p.id !== person?.id);
  const optionLabel = (p: Person) => (p.generation ? `${p.fullName} (gen ${p.generation})` : p.fullName);

  return (
    <form action={action} encType="multipart/form-data" className="card person-form">
      {error && <p className="error">{error}</p>}

      <label>
        Full name
        <input name="full_name" required defaultValue={person?.fullName ?? ''} />
      </label>

      <div className="row">
        <label>
          Gender
          <select name="gender" defaultValue={person?.gender ?? ''}>
            <option value="">—</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>
          Birth year
          <input name="birth_year" type="number" min="1800" max="2100" defaultValue={person?.birthYear ?? ''} />
        </label>
        <label>
          Generation
          <input name="generation" type="number" min="1" max="20" defaultValue={person?.generation ?? ''} />
        </label>
      </div>
      <p className="hint" style={{ marginTop: 0 }}>Generation 1 is the oldest. Use the same number for people at the same level.</p>

      <label>
        What they do (occupation)
        <input name="occupation" defaultValue={person?.occupation ?? ''} />
      </label>
      <label>
        About them
        <textarea name="bio" rows={6} defaultValue={person?.bio ?? ''} />
      </label>
      <div className="row">
        <label>
          Likes (one per line)
          <textarea name="likes" rows={4} defaultValue={person?.likes ?? ''} />
        </label>
        <label>
          Dislikes (one per line)
          <textarea name="dislikes" rows={4} defaultValue={person?.dislikes ?? ''} />
        </label>
      </div>

      <div className="row">
        <label>
          Parents (pick up to 2; hold Ctrl or Cmd for more than one)
          <select name="parent_ids" multiple size={6} defaultValue={parentIds}>
            {options.map((p) => (
              <option key={p.id} value={p.id}>{optionLabel(p)}</option>
            ))}
          </select>
        </label>
        <label>
          Married to (hold Ctrl or Cmd for more than one)
          <select name="partner_ids" multiple size={6} defaultValue={partnerIds}>
            {options.map((p) => (
              <option key={p.id} value={p.id}>{optionLabel(p)}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="row">
        <label>
          Photo {person?.photoUrl ? '(choose a new one to replace it)' : ''}
          <input name="photo" type="file" accept="image/*" />
        </label>
        {person?.photoUrl && <img className="thumb" src={person.photoUrl} alt="" />}
      </div>

      <label className="inline">
        <input name="is_placeholder" type="checkbox" defaultChecked={person?.isPlaceholder ?? false} />
        Name not known yet (placeholder)
      </label>

      <div>
        <button type="submit">{submitLabel}</button>
      </div>
    </form>
  );
}
