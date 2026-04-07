import { generateUUID } from '@/utils/uuid';

export function normalizeISODate(input) {
  if (!input) return null;
  const s = String(input);

  const ymd = s.match(/^(\d{4})(\d{2})(\d{2})/); // OFX
  if (ymd) return `${ymd[1]}-${ymd[2]}-${ymd[3]}`;

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;   // ISO
  return null;
}

export function normalizeText(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function isBadExternalId(id) {
  if (!id) return true;
  const s = String(id).trim();
  return s === '' || s === '0' || s === '000000' || /^0+$/.test(s);
}

export function makeUniqueKey(m) {
  const { accountId, externalType, externalId } = m;

  if (!isBadExternalId(externalId)) {
    return `${accountId}:${externalType}:${externalId}`;
  }

  const dt = m.postedAt || m.date || '';
  const amt = Number(m.amount ?? 0).toFixed(2);
  const memo = (m.memo || m.description || '').trim().toUpperCase();
  const check = (m.checknum || m.checkNum || '').trim();

  return `${accountId}:${externalType}:FB:${dt}|${amt}|${memo}|${check}`;
}

// hash simples (sem crypto) para externalId sintético
export function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return ('00000000' + h.toString(16)).slice(-8);
}

function isBadFitId(id) {
  if (id == null) return true;
  const s = String(id).trim();
  return s === '' || s === '0' || s === '000000' || /^0+$/.test(s);
}

export function normalizeMovement(m) {
  const postedAt = normalizeISODate(m.postedAt || m.date || m.dtPosted);
  const amount = Number(m.amount ?? m.value ?? 0);

  const rawMemo = normalizeText(m.rawMemo || m.memo || '');
  const description = normalizeText(m.description || rawMemo);

  const baseForSyntheticId = `${postedAt}|${amount}|${rawMemo}`;

  // ✅ usa externalId se vier bom; senão usa FITID se for bom; senão usa sintético
  const externalId =
    (m.externalId != null && String(m.externalId).trim() !== '')
      ? String(m.externalId).trim()
      : (!isBadFitId(m.fitId)
          ? String(m.fitId).trim()
          : `syn_${fnv1a(baseForSyntheticId)}`);

  return {
    id: m.id || generateUUID(),
    accountId: String(m.accountId),
    institutionId: m.institutionId ? String(m.institutionId) : null,

    externalType: m.externalType || 'ofx',
    externalId,

    postedAt,
    amount,
    description,
    rawMemo,

    importId: m.importId || null,
    importedAt: m.importedAt || new Date().toISOString(),

    reconciled: !!m.reconciled,
    transactionId: m.transactionId || null,

    tags: Array.isArray(m.tags) ? m.tags : [],
    notes: m.notes || null
  };
}