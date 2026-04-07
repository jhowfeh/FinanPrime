import { formatCurrency } from '@/utils/money';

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

export function suggestMovements(entry, bankMovements) {
  if (!entry) return [];

  const eMs = toMsSafe(entry.date);
  const targetAbs = Math.abs(Number(entry.value || entry.amount || 0));

  return (bankMovements || [])
    // em M:N você NÃO deve depender de movement.reconciled/transactionId;
    // o ideal é filtrar por “ainda tem saldo disponível”, mas isso exige reconciliationsStore.
    // então aqui deixe aberto e filtre na UI com available > 0, se quiser.
    .map(m => {
      const vAbs = Math.abs(Number(m.amount || m.value || 0));
      const sameAmount = Math.abs(vAbs - targetAbs) < 0.00001;

      const mMs = toMsSafe(m.postedAt);
      const dayDiff =
        (eMs !== null && mMs !== null)
          ? Math.abs(eMs - mMs) / 86400000
          : 999;

      let score = 0;
      if (sameAmount) score += 100;
      if (dayDiff <= 3) score += (20 - dayDiff);

      const label = `${m.description || m.rawMemo || '—'} • ${formatCurrency(m.amount)}`;

      return {
        id: m.id,
        score,
        label,
        meta: `Δdias ${dayDiff === 999 ? '—' : dayDiff.toFixed(0)} • score ${score.toFixed(1)}`,
        movementValue: Number(m.amount || 0),
      };
    })
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}
