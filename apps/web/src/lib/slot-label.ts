import type { SlotId } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill } from '@/i18n/format';

/** The name of a prize slot as a person says it: "Primer premio", "Cuarto premio 2", "Quinto premio 8". */
export function slotLabel(id: SlotId, labels: Dictionary['manual']['labels']): string {
  if (id === 'first' || id === 'second' || id === 'third') return labels[id];
  const group = id.startsWith('fourth') ? 'fourth' : 'fifth';
  return fill(labels[group], { n: id.slice(-1) });
}
