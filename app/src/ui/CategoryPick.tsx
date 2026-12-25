import { entryCategories } from '../content/reflections';
import type { EntryCategory } from '../domain/types';

export const categoryIds = Object.keys(entryCategories) as EntryCategory[];
/** A tag that can be changed. */
export const CategoryPick = ({ value, onChange, lit }: { value: EntryCategory; onChange: (c: EntryCategory) => void; lit?: boolean }) =>
  <span className="pick"><select className={`tag ${lit ? '' : 'line'}`} aria-label="Category" value={value} onChange={(e) => onChange(e.target.value as EntryCategory)}>{categoryIds.map((c) => <option key={c} value={c}>{entryCategories[c].name}</option>)}</select></span>;
