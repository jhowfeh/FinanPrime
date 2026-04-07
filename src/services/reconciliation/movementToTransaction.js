/**
 * Monta um modelValue compatível com FinancialEntryForm.vue
 * a partir de um movimento bancário.
 */
export function movementToTransactionModel(movement) {
  if (!movement) return {};

  const amount = Number(movement.amount || 0);

  return {
    // o form espera: type, value, date, description, accountId etc.
    type: amount >= 0 ? 'income' : 'expense',
    value: Math.abs(amount),

    // FinancialEntryForm vai fazer: date: toDate(v?.date)
    // então aqui pode ser "YYYY-MM-DD"
    date: movement.postedAt || new Date().toISOString().slice(0, 10),

    description: movement.description || movement.rawMemo || '',

    accountId: movement.accountId || null,

    status: 'paid',
    recurrence: 'none',

    // manter vazio pra usuário escolher
    categoryId: null,
    sourceId: null,
    paymentMethodId: null,
  };
}
