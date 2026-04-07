// src/data/financialEntryOptions.js

// Tipos da transação
export const TRANSACTION_TYPE_OPTIONS = [
  {
    value: "income",
    labelKey: "financialEntry.types.income"
  },
  {
    value: "expense",
    labelKey: "financialEntry.types.expense"
  },
  {
    value: "transfer",
    labelKey: "financialEntry.types.transfer"
  }
];

// Status possíveis da transação
export const TRANSACTION_STATUS_OPTIONS = [
  {
    value: "pending",
    labelKey: "financialEntry.statuses.pending"
  },
  {
    value: "received",
    labelKey: "financialEntry.statuses.received"
  },
  {
    value: "late",
    labelKey: "financialEntry.statuses.late"
  },
  {
    value: "planned",
    labelKey: "financialEntry.statuses.planned"
  },
  {
    value: "paid",
    labelKey: "financialEntry.statuses.paid"
  },
  {
    value: "canceled",
    labelKey: "financialEntry.statuses.canceled"
  }
];

// Recorrência da transação
export const TRANSACTION_RECURRENCE_OPTIONS = [
  {
    value: "none",
    labelKey: "financialEntry.recurrence.none"
  },
  {
    value: "monthly",
    labelKey: "financialEntry.recurrence.monthly"
  },
  {
    value: "yearly",
    labelKey: "financialEntry.recurrence.yearly"
  }
];
