import { defineStore } from 'pinia';
import { generateUUID } from '@/utils/uuid';
import { loadRootState, saveSlice } from '@/utils/storage';

export const useCategoriesStore = defineStore('categories', {
  state: () => ({
    categories: [],
    loaded: false,
  }),

  getters: {
    getAll(state) {
      return state.categories || [];
    },
    activeCategories(state) {
      return state.categories.filter(c => !c.isArchived);
    },
    archivedCategories(state) {
      return state.categories.filter(c => c.isArchived);
    },
    getById: (state) => (id) => {
      return state.categories.find(c => c.id === id) || null;
    },
  },

  actions: {
    loadFromStorage() {
      if (this.loaded) return;

      const root = loadRootState();
      if (Array.isArray(root.categories)) {
        this.categories = root.categories;
      }

      this.loaded = true;
    },

    saveToStorage() {
      saveSlice('categories', this.categories);
    },

    resetAll() {
      this.categories = [];
      this.saveToStorage();
    },

    createCategory(payload) {
      const now = new Date().toISOString();

      const category = {
        id: generateUUID(),
        name: payload.name || '',
        description: payload.description || '',
        type: payload.type || 'expense', // 'income' | 'expense' | 'both'
        color: payload.color || '#9E9E9E',
        icon: payload.icon || 'pi pi-folder',
        parentId: payload.parentId || null,
        budgetLimit:
          payload.budgetLimit !== undefined && payload.budgetLimit !== null
            ? Number(payload.budgetLimit)
            : null,
        isFixed: !!payload.isFixed,
        isArchived: !!payload.isArchived,
        createdAt: now,
        updatedAt: now,
      };

      this.categories.push(category);
      this.saveToStorage();
      return category;
    },

    updateCategory(id, patch) {
      const index = this.categories.findIndex(c => c.id === id);
      if (index === -1) return;

      const current = this.categories[index];
      const now = new Date().toISOString();

      this.categories[index] = {
        ...current,
        ...patch,
        budgetLimit:
          patch.budgetLimit !== undefined
            ? (patch.budgetLimit !== null ? Number(patch.budgetLimit) : null)
            : current.budgetLimit,
        updatedAt: now,
      };

      this.saveToStorage();

      return this.categories[index];
    },

    archiveCategory(id) {
      return this.updateCategory(id, { isArchived: true });
    },

    unarchiveCategory(id) {
      return this.updateCategory(id, { isArchived: false });
    },
  },
});
