import { loadRootState, saveSlice } from '@/utils/storage';
import { generateUUID } from '@/utils/uuid';
import { defineStore } from 'pinia';

export const useSourcesStore = defineStore('sources', {
  state: () => ({
    sources: [],
    loaded: false,
  }),

  getters: {
    getAll(state) {
      return state.sources || [];
    },
    activeSources(state) {
      return state.sources.filter(s => !s.isArchived);
    },
    archivedSources(state) {
      return state.sources.filter(s => s.isArchived);
    },
    getById: (state) => (id) => {
      return state.sources.find(s => s.id === id) || null;
    },
  },

  actions: {
    loadFromStorage() {
      if (this.loaded) return;

      const root = loadRootState();
      if (Array.isArray(root.sources)) {
        this.sources = root.sources;
      }

      this.loaded = true;
    },

    saveToStorage() {
      saveSlice('sources', this.sources);
    },

    resetAll() {
      this.sources = [];
      this.saveToStorage();
    },

    createSource(payload) {
      const now = new Date().toISOString();

      const source = {
        id: generateUUID(),
        name: payload.name || '',
        description: payload.description || '',
        type: payload.type || 'income', // 'income' | 'expense' | 'both'
        contactInfo: payload.contactInfo || '',
        icon: payload.icon || 'pi pi-users',
        color: payload.color || '#03A9F4',
        isArchived: !!payload.isArchived,
        createdAt: now,
        updatedAt: now,
      };

      this.sources.push(source);
      this.saveToStorage();
      return source;
    },

    updateSource(id, patch) {
      const index = this.sources.findIndex(s => s.id === id);
      if (index === -1) return;

      const current = this.sources[index];
      const now = new Date().toISOString();

      this.sources[index] = {
        ...current,
        ...patch,
        updatedAt: now,
      };

      this.saveToStorage();

      return this.sources[index];
    },

    archiveSource(id) {
      return this.updateSource(id, { isArchived: true });
    },

    unarchiveSource(id) {
      return this.updateSource(id, { isArchived: false });
    },
  },
});
