/**
 * Converte texto para Title Case
 * Ex:
 * "DESTILARIA MARCHESI" -> "Destilaria Marchesi"
 * "SAFRA CFI S.A." -> "Safra Cfi S.A."
 */
const KEEP_UPPER = ['PIX', 'ATM', 'S.A.', 'TED', 'DOC'];

export function toTitleCase(text) {
  return text
    .toLowerCase()
    .split(' ')
    .map(word => {
      if (KEEP_UPPER.includes(word.toUpperCase())) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}