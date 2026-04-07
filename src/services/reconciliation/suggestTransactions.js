import { formatCurrency } from '@/utils/money'; // ou de onde estiver

function toMsSafe(d) {
  if (!d) return null;

  if (d instanceof Date) {
    const ms = d.getTime();
    return Number.isNaN(ms) ? null : ms;
  }

  const s = String(d).trim();
  if (!s) return null;

  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const ms = new Date(s.length === 10 ? `${s}T00:00:00` : s).getTime();
    return Number.isNaN(ms) ? null : ms;
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) {
    const [dd, mm, yyyy] = s.split('/');
    const ms = new Date(`${yyyy}-${mm}-${dd}T00:00:00`).getTime();
    return Number.isNaN(ms) ? null : ms;
  }

  const ms = new Date(s).getTime();
  return Number.isNaN(ms) ? null : ms;
}

export function suggestTransactions(movement, financialEntries) {
  if (!movement) return [];

  const mMs = toMsSafe(movement.postedAt);
  const targetAbs = Math.abs(Number(movement.amount || 0));

  return (financialEntries || [])
    .filter(tx => !tx.bankMovementId)
    .map(tx => {
      const vAbs = Math.abs(Number(tx.value || 0));
      const sameAmount = Math.abs(vAbs - targetAbs) < 0.00001;

      const txMs = toMsSafe(tx.date);
      const dayDiff =
        (mMs !== null && txMs !== null)
          ? Math.abs(mMs - txMs) / 86400000
          : 999;

      let score = 0;
      if (sameAmount) score += 100;
      if (dayDiff <= 3) score += (20 - dayDiff);

      return {
        id: tx.id,
        score,
        label: `${tx.description || '—'} • ${formatCurrency(tx.value)}`,
        meta: `Δdias ${dayDiff === 999 ? '—' : dayDiff.toFixed(0)} • score ${score.toFixed(1)}`,
        entryValue: Number(tx.value || 0)
      };
    })
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}
