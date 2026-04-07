import { useReconciliationsStore } from '@/stores/reconciliations';
import { loadRootState, saveSlice } from '@/utils/storage';
import { generateUUID } from '@/utils/uuid';
import { defineStore } from 'pinia';

export const useFinancialEntriesStore = defineStore('financialEntries', {
  state: () => ({
    financialEntries: [],
    loaded: false,
  }),

  getters: {
    all: (state) => () => {
      return state.financialEntries || [];
    },
    
    incomes(state) {
      return state.financialEntries.filter(t => t.type === 'income');
    },
    expenses(state) {
      return state.financialEntries.filter(t => t.type === 'expense');
    },

    totalIncomeExpected(state) {
      return state.financialEntries
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.value || 0), 0);
    },
    totalExpenseExpected(state) {
      return state.financialEntries
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.value || 0), 0);
    },
    balanceExpected() {
      return this.totalIncomeExpected - this.totalExpenseExpected;
    },

    totalIncomeRealized(state) {
      return state.financialEntries
        .filter(t => t.type === 'income' && t.status === 'received')
        .reduce((sum, t) => sum + Number(t.value || 0), 0);
    },
    totalExpenseRealized(state) {
      return state.financialEntries
        .filter(t => t.type === 'expense' && t.status === 'received')
        .reduce((sum, t) => sum + Number(t.value || 0), 0);
    },
    balanceRealized() {
      return this.totalIncomeRealized - this.totalExpenseRealized;
    },

    // ✅ N:N (derivado)
    reconciled(state) {
      const rec = useReconciliationsStore();
      return state.financialEntries.filter(e => rec.hasEntry(e.id));
    },
    unreconciled(state) {
      const rec = useReconciliationsStore();
      return state.financialEntries.filter(e => !rec.hasEntry(e.id));
    },

    getById: (state) => (id) =>
      state.financialEntries.find(e => e.id === id) || null,

    // ✅ entries vinculadas a um movement (N:N)
    getByBankMovementId: (state) => (bankMovementId) => {
      const rec = useReconciliationsStore();
      const links = rec.byMovement(bankMovementId);
      const ids = new Set(links.map(l => l.financialEntryId));
      return state.financialEntries.filter(e => ids.has(e.id));
    },
  },

  actions: {
    loadFromStorage() {
      if (this.loaded) return;

      const root = loadRootState();
      if (Array.isArray(root.financialEntries)) {
        // mantém compatibilidade com campos antigos, mas não usa como regra
        this.financialEntries = root.financialEntries.map(e => ({
          ...e,
          value: Number(e.value || 0),
          bankMovementId: e.bankMovementId ?? null, // legacy
          reconciledAt: e.reconciledAt ?? null,     // legacy
        }));
      }

      this.loaded = true;
    },

    saveToStorage() {
      saveSlice('financialEntries', this.financialEntries);
    },

    resetAll() {
      this.financialEntries = [];
      this.saveToStorage();
    },

    createFinancialEntry(payload) {
      const now = new Date().toISOString();

      const entry = {
        id: generateUUID(),

        type: payload.type || 'income', // 'income' | 'expense'
        description: payload.description || '',
        value: Number(payload.value || 0),

        date: payload.date || new Date().toISOString().slice(0, 10),
        receivedAt: payload.receivedAt || null,
        status: payload.status || 'pending', // 'received' | 'pending' | 'late'

        categoryId: payload.categoryId || null,
        sourceId: payload.sourceId || null,
        paymentMethodId: payload.paymentMethodId || null,
        accountId: payload.accountId || null,

        recurrence: payload.recurrence || 'none',
        endDate: payload.endDate || null,

        notes: payload.notes || '',
        tagIds: Array.isArray(payload.tagIds) ? payload.tagIds : [],
        attachment: payload.attachment || null,

        createdAt: now,
        updatedAt: now,
      };

      this.financialEntries.push(entry);
      this.saveToStorage();
      return entry;
    },

    updateFinancialEntry(id, patch) {
      const index = this.financialEntries.findIndex(e => e.id === id);
      if (index === -1) return null;

      const current = this.financialEntries[index];
      const now = new Date().toISOString();

      const updated = {
        ...current,
        ...patch,
        value: patch.value !== undefined ? Number(patch.value) : current.value,
        tagIds: patch.tagIds !== undefined
          ? (Array.isArray(patch.tagIds) ? patch.tagIds : current.tagIds)
          : current.tagIds,
        updatedAt: now,
      };

      this.financialEntries[index] = updated;
      this.saveToStorage();
      return updated;
    },

    deleteFinancialEntry(id) {
      this.financialEntries = this.financialEntries.filter(e => e.id !== id);
      this.saveToStorage();
    },
  },
});
