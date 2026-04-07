import { loadRootState, saveSlice } from '@/utils/storage';
import { generateUUID } from '@/utils/uuid';
import { defineStore } from 'pinia';

export const usePaymentMethodsStore = defineStore('paymentMethods', {
  state: () => ({
    paymentMethods: [],
    loaded: false,
  }),

  getters: {
    getAll() {
      return this.paymentMethods || [];
    },
    activePaymentMethods(state) {
      return state.paymentMethods.filter(m => !m.isArchived);
    },
    archivedPaymentMethods(state) {
      return state.paymentMethods.filter(m => m.isArchived);
    },
    getById: (state) => (id) => {
      return state.paymentMethods.find(m => m.id === id) || null;
    },
  },

  actions: {
    loadFromStorage() {
      if (this.loaded) return;

      const root = loadRootState();
      if (Array.isArray(root.paymentMethods)) {
        this.paymentMethods = root.paymentMethods;
      }

      this.loaded = true;
    },

    saveToStorage() {
      saveSlice('paymentMethods', this.paymentMethods);
    },

    resetAll() {
      this.paymentMethods = [];
      this.saveToStorage();
    },

    createPaymentMethod(payload) {
      const now = new Date().toISOString();

      const method = {
        id: generateUUID(),
        name: payload.name || '',
        description: payload.description || '',
        type: payload.type || 'pix', // 'pix' | 'credit_card' | 'debit_card' | 'cash' | ...
        accountId: payload.accountId || null, 
        lastDigits: payload.lastDigits || '',
        provider: payload.provider || '',
        icon: payload.icon || 'pi pi-credit-card',
        color: payload.color || '#8E24AA',
        billingDay:
          payload.billingDay !== undefined && payload.billingDay !== null
            ? Number(payload.billingDay)
            : null,
        dueDay:
          payload.dueDay !== undefined && payload.dueDay !== null
            ? Number(payload.dueDay)
            : null,
        isArchived: !!payload.isArchived,
        createdAt: now,
        updatedAt: now,
      };

      this.paymentMethods.push(method);
      this.saveToStorage();
      return method;
    },

    updatePaymentMethod(id, patch) {
      const index = this.paymentMethods.findIndex(m => m.id === id);
      if (index === -1) return;

      const current = this.paymentMethods[index];
      const now = new Date().toISOString();

      this.paymentMethods[index] = {
        ...current,
        ...patch,

        // accountId opcional (null limpa, undefined mantém)
        accountId:
          patch.accountId !== undefined
            ? patch.accountId
            : current.accountId,

        billingDay:
          patch.billingDay !== undefined
            ? (patch.billingDay !== null ? Number(patch.billingDay) : null)
            : current.billingDay,

        dueDay:
          patch.dueDay !== undefined
            ? (patch.dueDay !== null ? Number(patch.dueDay) : null)
            : current.dueDay,

        updatedAt: now,
      };

      this.saveToStorage();
      return this.paymentMethods[index];
    },

    archivePaymentMethod(id) {
      return this.updatePaymentMethod(id, { isArchived: true });
    },

    unarchivePaymentMethod(id) {
      return this.updatePaymentMethod(id, { isArchived: true });
    },
  },
});
