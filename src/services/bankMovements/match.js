import { normalizeISODate } from './normalize';

export function findCandidatesForMovement(movement, financialEntries, { daysWindow = 1 } = {}) {
  if (!movement?.postedAt) return [];

  const toMs = (d) => new Date(d + 'T00:00:00').getTime();
  const mMs = toMs(movement.postedAt);
  const minMs = mMs - daysWindow * 86400000;
  const maxMs = mMs + daysWindow * 86400000;

  const targetAbs = Math.abs(Number(movement.amount || 0));

  return (financialEntries || [])
    .filter(t => !t.reconciled)
    .filter(t => String(t.accountId) === String(movement.accountId))
    .filter(t => {
      const td = normalizeISODate(t.date);
      if (!td) return false;

      const ms = toMs(td);
      if (ms < minMs || ms > maxMs) return false;

      const tv = Number(t.value ?? t.amount ?? 0);
      return Number.isFinite(tv) && tv === targetAbs;
    });
}
