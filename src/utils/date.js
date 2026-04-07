export function toDate(value) {
  if (!value) return null;

  // já é Date
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }

  // tenta parse direto
  let d = new Date(value);
  if (!isNaN(d.getTime())) return d;

  // tenta corrigir ISO sem timezone
  d = new Date(`${value}Z`);
  if (!isNaN(d.getTime())) return d;

  return null;
}

export function toISODate(value) {
  const d = toDate(value);
  return d ? d.toISOString() : null;
}