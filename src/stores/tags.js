import { defineStore } from 'pinia';
import { generateUUID } from '@/utils/uuid';
import { loadRootState, saveSlice } from '@/utils/storage';

export const useTagsStore = defineStore('tags', {
  state: () => ({
    tags: [],
    loaded: false,
  }),

  getters: {
    allTags(state) {
      return state.tags;
    },
    getById: (state) => (id) => {
      return state.tags.find(t => t.id === id) || null;
    },
  },

  actions: {
    loadFromStorage() {
      if (this.loaded) return;

      const root = loadRootState();
      if (Array.isArray(root.tags)) {
        this.tags = root.tags;
      }

      this.loaded = true;
    },

    saveToStorage() {
      saveSlice('tags', this.tags);
    },

    resetAll() {
      this.tags = [];
      this.saveToStorage();
    },

    createTag(payload) {
      const now = new Date().toISOString();

      const tag = {
        id: generateUUID(),
        name: payload.name || '',
        description: payload.description || '',
        color: payload.color || '#00BCD4',
        icon: payload.icon || 'pi pi-tag',
        createdAt: now,
        updatedAt: now,
      };

      this.tags.push(tag);
      this.saveToStorage();
      return tag;
    },

    updateTag(id, patch) {
      const index = this.tags.findIndex(t => t.id === id);
      if (index === -1) return;

      const current = this.tags[index];
      const now = new Date().toISOString();

      this.tags[index] = {
        ...current,
        ...patch,
        updatedAt: now,
      };

      this.saveToStorage();
    },

    deleteTag(id) {
      this.tags = this.tags.filter(t => t.id !== id);
      this.saveToStorage();
    },
  },
});
