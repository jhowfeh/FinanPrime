import { loadRootState, saveSlice } from '@/utils/storage';
import { generateUUID } from '@/utils/uuid';
import { defineStore } from 'pinia';

export const useReconciliationsStore = defineStore('reconciliations', {
  state: () => ({
    items: [],
    loaded: false,
  }),

  getters: {
    all: (state) => () => {
      return state.items || [];
    },

    byMovement: (state) => (bankMovementId) =>
      state.items.filter(r => r.bankMovementId === bankMovementId),

    byEntry: (state) => (financialEntryId) =>
      state.items.filter(r => r.financialEntryId === financialEntryId),

    sumByMovement: (state) => (bankMovementId) =>
      state.items
        .filter(r => r.bankMovementId === bankMovementId)
        .reduce((sum, r) => sum + Number(r.amount || 0), 0),

    sumByEntry: (state) => (financialEntryId) =>
      state.items
        .filter(r => r.financialEntryId === financialEntryId)
        .reduce((sum, r) => sum + Number(r.amount || 0), 0),

    hasMovement: (state) => (bankMovementId) =>
      state.items.some(r => r.bankMovementId === bankMovementId),

    hasEntry: (state) => (financialEntryId) =>
      state.items.some(r => r.financialEntryId === financialEntryId),
  },

  actions: {
    loadFromStorage() {
      if (this.loaded) return;

      const root = loadRootState({ suffix: 'recon' });

      if (Array.isArray(root.reconciliations)) {
        this.items = root.reconciliations.map(r => ({
          id: r.id || generateUUID(),
          bankMovementId: r.bankMovementId,
          financialEntryId: r.financialEntryId,
          amount: Number(r.amount || 0),
          createdAt: r.createdAt || new Date().toISOString(),
        }));
      }

      this.loaded = true;
    },

    saveToStorage() {
      saveSlice('reconciliations', this.items, { suffix: 'recon' });
    },

    resetAll() {
      this.items = [];
      this.saveToStorage();
    },

    create({ bankMovementId, financialEntryId, amount }) {
      const now = new Date().toISOString();
      const item = {
        id: generateUUID(),
        bankMovementId,
        financialEntryId,
        amount: Number(amount || 0),
        createdAt: now,
      };

      this.items.push(item);
      this.saveToStorage();
      return item;
    },

    remove(id) {
      this.items = this.items.filter(r => r.id !== id);
      this.saveToStorage();
    },

    removeByMovement(bankMovementId) {
      this.items = this.items.filter(r => r.bankMovementId !== bankMovementId);
      this.saveToStorage();
    },

    removeByEntry(financialEntryId) {
      this.items = this.items.filter(r => r.financialEntryId !== financialEntryId);
      this.saveToStorage();
    },
  },
});
