/**
 * Formata um valor monetário de forma segura para exibição.
 *
 * @param {number|string} value
 *   Valor a ser formatado.
 *
 * @param {object} [options]
 * @param {string} [options.locale='pt-BR']
 *   Locale utilizado na formatação.
 *
 * @param {string} [options.currency='BRL']
 *   Moeda utilizada na formatação.
 *
 * @param {number} [options.minimumFractionDigits=2]
 *   Número mínimo de casas decimais.
 *
 * @param {number} [options.maximumFractionDigits=2]
 *   Número máximo de casas decimais.
 *
 * @returns {string}
 *   Valor formatado como moeda.
 */
export function formatCurrency(
  value,
  {
    locale = 'pt-BR',
    currency = 'BRL',
    minimumFractionDigits = 2,
    maximumFractionDigits = 2,
  } = {}
) {
  const v = Number(value || 0);

  return v.toLocaleString(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits,
    maximumFractionDigits,
  });
}

/**
 * Converte um texto monetário formatado em número.
 *
 * Exemplos:
 * - "R$ 1.234,56" → 1234.56
 * - "1.234,56"    → 1234.56
 *
 * @param {string} text
 *   Texto contendo um valor monetário formatado.
 *
 * @param {string} [locale='pt-BR']
 *   Locale esperado do texto (reservado para uso futuro).
 *
 * @returns {number}
 *   Valor numérico convertido.
 */
export function parseCurrency(text, locale = 'pt-BR') {
  if (!text) return 0;

  return Number(
    text
      .replace(/[^\d,.-]/g, '')
      .replace(/\./g, '')
      .replace(',', '.')
  );
}

/**
 * Converte um valor monetário (float ou string) para centavos (inteiro).
 *
 * Usado para cálculos financeiros internos, evitando erros de ponto flutuante.
 *
 * Exemplos:
 * - 10        → 1000
 * - 10.5      → 1050
 * - "10.99"   → 1099
 *
 * @param {number|string} value
 *   Valor monetário a ser convertido.
 *
 * @returns {number}
 *   Valor convertido para centavos (inteiro).
 */
export function toCents(value) {
  return Math.round(Number(value || 0) * 100);
}

/**
 * Converte um valor em centavos (inteiro) para valor monetário (float).
 *
 * Usado principalmente para exibição após cálculos internos.
 *
 * Exemplos:
 * - 1000 → 10
 * - 1050 → 10.5
 * - 1099 → 10.99
 *
 * @param {number} cents
 *   Valor em centavos.
 *
 * @returns {number}
 *   Valor monetário convertido.
 */
export function fromCents(cents) {
  return Number(cents || 0) / 100;
}

/**
 * Retorna o valor absoluto de um valor monetário.
 *
 * Útil para cálculos financeiros onde o sinal
 * (positivo/negativo) não deve influenciar
 * validações de limite, conciliações e somatórios.
 *
 * Exemplos:
 * -  10      → 10
 * - -10      → 10
 * - "5.25"   → 5.25
 * - "-7.99"  → 7.99
 *
 * @param {number|string} value
 *   Valor monetário (positivo ou negativo).
 *
 * @returns {number}
 *   Valor absoluto como número.
 */
export function absMoney(value) {
  return Math.abs(Number(value || 0));
}