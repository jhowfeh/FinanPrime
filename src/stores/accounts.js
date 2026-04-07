import { defineStore } from 'pinia';
import { loadRootState, saveSlice } from '@/utils/storage';
import { generateUUID } from '@/utils/uuid';
import { INSTITUTIONS } from '@/data/institutions';

function normalizeAccount(a) {
  return {
    id: a.id || generateUUID(),
    name: a.name || '',
    type: a.type || 'checking', // checking | savings | wallet | credit_card | other

    // 🔗 referência ao catálogo de instituições
    institutionId: a.institutionId || null, // ex: 'nubank', 'itau', 'bb'

    bankLink: {
      ofx: {
        enabled: !!a.bankLink?.ofx?.enabled,
        expectedAccountIds: Array.isArray(a.bankLink?.ofx?.expectedAccountIds)
          ? a.bankLink.ofx.expectedAccountIds
          : [],
        timezone: a.bankLink?.ofx?.timezone || '-03:00',
      },
    },

    initialBalance: Number(a.initialBalance || 0),
    isArchived: !!a.isArchived,
    order: Number.isFinite(a.order) ? a.order : 0,
    color: a.color ?? null,
  };
}

function isValidInstitution(id) {
  return INSTITUTIONS.some(i => i.id === id);
}

export const useAccountsStore = defineStore('accounts', {
  state: () => ({
    accounts: [],
    loaded: false,
  }),

  getters: {
    getAll(state) {
      return state.accounts || [];
    },
    activeAccounts(state) {
      return state.accounts.filter(a => !a.isArchived);
    },
    archivedAccounts(state) {
      return state.accounts.filter(a => a.isArchived);
    },
    getById: (state) => (id) => {
      return state.accounts.find(a => a.id === id) || null;
    },
  },

  actions: {
    loadFromStorage() {
      if (this.loaded) return;

      const root = loadRootState();
      if (Array.isArray(root.accounts)) {
        this.accounts = root.accounts
          .map(normalizeAccount)
          .filter(a => !a.institutionId || isValidInstitution(a.institutionId))
          .sort((x, y) => (x.order ?? 0) - (y.order ?? 0));
      }

      this.loaded = true;
    },

    saveToStorage() {
      saveSlice('accounts', this.accounts);
    },

    resetAll() {
      this.accounts = [];
      this.saveToStorage();
    },

    createAccount(payload) {
      if (payload.institutionId && !isValidInstitution(payload.institutionId)) {
        throw new Error(`Instituição inválida: ${payload.institutionId}`);
      }

      const account = normalizeAccount({
        id: generateUUID(),
        name: payload.name,
        type: payload.type,
        institutionId: payload.institutionId,

        bankLink: payload.bankLink || {
          ofx: {
            enabled: false,
            expectedAccountIds: [],
            timezone: '-03:00',
          },
        },

        initialBalance: payload.initialBalance,
        isArchived: payload.isArchived,
        order: payload.order ?? this.accounts.length,
        color: payload.color,
      });

      this.accounts.push(account);
      this.saveToStorage();
      return account;
    },

    updateAccount(id, patch) {
      const index = this.accounts.findIndex(a => a.id === id);
      if (index === -1) return;

      if (patch.institutionId && !isValidInstitution(patch.institutionId)) {
        throw new Error(`Instituição inválida: ${patch.institutionId}`);
      }

      const merged = normalizeAccount({
        ...this.accounts[index],
        ...patch,
        id,
      });

      this.accounts[index] = merged;
      this.saveToStorage();
      return merged;
    },

    deleteAccount(id) {
      this.accounts = this.accounts.filter(a => a.id !== id);
      this.saveToStorage();
    },

    archiveAccount(id) {
      return this.updateAccount(id, { isArchived: true });
    },

    unarchiveAccount(id) {
      return this.updateAccount(id, { isArchived: false });
    },
  },
});
