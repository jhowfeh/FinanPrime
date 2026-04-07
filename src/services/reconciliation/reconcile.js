import { absMoney, fromCents, toCents } from '@/utils/money';

function getMovementValue(m) {
  // compatível com seus objetos (amount/value)
  return absMoney(m.amount ?? m.value ?? 0);
}
function getEntryValue(e) {
  // compatível com FinancialEntry (value)
  return absMoney(e.value ?? e.amount ?? 0);
}

/**
 * Orquestrador único para conciliação M:N
 *
 * baseType: 'movement' | 'entry'
 * baseId: id do lado base
 * allocations: lista do outro lado
 *   - se baseType='movement' => allocations: [{ financialEntryId, amount }]
 *   - se baseType='entry'    => allocations: [{ bankMovementId, amount }]
 *
 * mode:
 *  - 'append'  => mantém conciliações existentes e soma
 *  - 'replace' => remove as conciliações do lado base e recria
 */
export function reconcileManyToMany({
  baseType,
  baseId,
  allocations = [],
  mode = 'append',

  bankMovementsStore,
  financialEntriesStore,
  reconciliationsStore,
}) {
  console.log('reconcileManyToMany called with:', {
    baseType,
    baseId,
    allocations,
    mode,
  });
  
  if (!baseType || !['movement', 'entry'].includes(baseType)) {
    return { ok: false, code: 'invalid_base_type' };
  }
  if (!baseId) return { ok: false, code: 'missing_base_id' };
  if (!Array.isArray(allocations) || allocations.length === 0) {
    return { ok: false, code: 'missing_allocations' };
  }

  const isBaseMovement = baseType === 'movement';

  // ---------- resolve base ----------
  const baseObj = isBaseMovement
    ? bankMovementsStore.getById(baseId)
    : financialEntriesStore.getById(baseId);

  if (!baseObj) return { ok: false, code: 'base_not_found' };

  const baseValue = isBaseMovement ? getMovementValue(baseObj) : getEntryValue(baseObj);
  const baseValueCents = toCents(baseValue);

  const baseAlready = isBaseMovement
    ? absMoney(reconciliationsStore.sumByMovement(baseId))
    : absMoney(reconciliationsStore.sumByEntry(baseId));

  const baseAlreadyCents = toCents(baseAlready);

  const baseAvailableCents =
    mode === 'append' ? (baseValueCents - baseAlreadyCents) : baseValueCents;

  // ---------- normalize allocations ----------
  let sumAllocCents = 0;

  const normalized = allocations.map((a) => {
    const otherId = isBaseMovement ? a?.financialEntryId : a?.bankMovementId;
    const amount = Number(a?.amount || 0);
    const amountCents = toCents(amount);

    return { otherId, amount, amountCents };
  });

  for (const n of normalized) {
    if (!n.otherId) return { ok: false, code: 'missing_other_id' };
    if (!(n.amountCents > 0)) return { ok: false, code: 'invalid_amount' };
    sumAllocCents += n.amountCents;
  }

  // ---------- validate base limit ----------
  if (sumAllocCents > baseAvailableCents) {
    return {
      ok: false,
      code: 'base_overallocated',
      baseType,
      baseValue: fromCents(baseValueCents),
      alreadyAllocated: fromCents(baseAlreadyCents),
      tryingToAllocate: fromCents(sumAllocCents),
      available: fromCents(baseAvailableCents),
    };
  }

  // mode replace: remove tudo do lado base
  if (mode === 'replace') {
    if (isBaseMovement) reconciliationsStore.removeByMovement(baseId);
    else reconciliationsStore.removeByEntry(baseId);
  }

  // ---------- validate each other side & create links ----------
  const created = [];

  for (const n of normalized) {
    const otherObj = isBaseMovement
      ? financialEntriesStore.getById(n.otherId)
      : bankMovementsStore.getById(n.otherId);

    if (!otherObj) {
      return { ok: false, code: 'other_not_found', otherId: n.otherId };
    }

    const otherValue = isBaseMovement ? getEntryValue(otherObj) : getMovementValue(otherObj);
    const otherValueCents = toCents(otherValue);

    const otherAlready = isBaseMovement
      ? absMoney(reconciliationsStore.sumByEntry(n.otherId))
      : absMoney(reconciliationsStore.sumByMovement(n.otherId));

    const otherAlreadyCents = toCents(otherAlready);

    const otherAvailableCents = otherValueCents - otherAlreadyCents;

    if (n.amountCents > otherAvailableCents) {
      return {
        ok: false,
        code: 'other_overallocated',
        baseType,
        otherId: n.otherId,
        otherValue: fromCents(otherValueCents),
        alreadyAllocated: fromCents(otherAlreadyCents),
        tryingToAllocate: fromCents(n.amountCents),
        available: fromCents(otherAvailableCents),
      };
    }

    // monta payload padrão do pivô
    const payload = isBaseMovement
      ? { bankMovementId: baseId, financialEntryId: n.otherId, amount: fromCents(n.amountCents) }
      : { bankMovementId: n.otherId, financialEntryId: baseId, amount: fromCents(n.amountCents) };

    created.push(reconciliationsStore.create(payload));
  }

  return { ok: true, code: 'linked', baseType, baseId, created };
}
