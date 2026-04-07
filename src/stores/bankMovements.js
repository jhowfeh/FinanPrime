import { defineStore } from 'pinia';
import { makeUniqueKey, normalizeMovement } from '@/services/bankMovements/normalize';
import { loadRootState, saveSlice } from '@/utils/storage';
import { useReconciliationsStore } from '@/stores/reconciliations';

export const useBankMovementsStore = defineStore('bankMovements', {
  state: () => ({
    movements: [],
    loaded: false,
  }),

  getters: {
    all: (state) => () => {
      const rec = useReconciliationsStore();

      return (state.movements || []).map(m => ({
        ...m,
        reconciled: rec.hasMovement(m.id),                 // ✅ status M:N
        linkedCount: rec.byMovement(m.id).length,          // ✅ quantos lançamentos
      }));
    },

    byAccount: (state) => (accountId) =>
      state.movements.filter(m => m.accountId === accountId),

    unreconciledByAccount: (state) => (accountId) => {
      const rec = useReconciliationsStore();
      return state.movements.filter(m => m.accountId === accountId && !rec.hasMovement(m.id));
    },

    reconciledByAccount: (state) => (accountId) => {
      const rec = useReconciliationsStore();
      return state.movements.filter(m => m.accountId === accountId && rec.hasMovement(m.id));
    },

    getById: (state) => (id) =>
      state.movements.find(m => m.id === id) || null,

    existsByUniqueKey: (state) => (uniqueKey) =>
      state.movements.some(m => makeUniqueKey(m) === uniqueKey),

    // 🔁 LEGACY (não usar mais como regra)
    getByTransactionId: (state) => (transactionId) =>
      state.movements.find(m => m.transactionId === transactionId) || null,

    // 🔁 LEGACY (não usar mais como regra)
    reconciledTransactionIds: (state) => {
      const set = new Set();
      for (const m of state.movements) {
        if (m.transactionId) set.add(m.transactionId);
      }
      return set;
    },

    // ✅ movements vinculados a uma entry (N:N)
    getByFinancialEntryId: (state) => (financialEntryId) => {
      const rec = useReconciliationsStore();
      const links = rec.byEntry(financialEntryId);
      const ids = new Set(links.map(l => l.bankMovementId));
      return state.movements.filter(m => ids.has(m.id));
    },
  },

  actions: {
    /* =========================
     * LOAD / SAVE
     * ========================= */

    loadFromStorage() {
      if (this.loaded) return;

      const root = loadRootState({ suffix: 'bank_movs' });

      if (Array.isArray(root.bankMovements)) {
        this.movements = root.bankMovements.map(normalizeMovement);
      }

      this.loaded = true;
    },

    saveToStorage() {
      saveSlice('bankMovements', this.movements, { suffix: 'bank_movs' });
    },

    resetAll() {
      this.movements = [];
      this.saveToStorage();
    },

    /* =========================
     * UPSERT (IMPORT)
     * ========================= */

    upsertMany(
      list,
      { accountId, institutionId = null, importId = null, externalType = 'ofx' } = {}
    ) {
      const seen = new Set();
      let inserted = 0;
      let updated = 0;
      let skipped = 0;

      for (const item of (list || [])) {
        const m = normalizeMovement({
          ...item,
          accountId: item.accountId || accountId,
          institutionId: item.institutionId || institutionId,
          importId: item.importId || importId,
          externalType: item.externalType || externalType,
        });

        const uk = makeUniqueKey(m);

        if (seen.has(uk)) {
          skipped++;
          continue;
        }
        seen.add(uk);

        const idx = this.movements.findIndex(x => makeUniqueKey(x) === uk);

        if (idx === -1) {
          this.movements.push(m);
          inserted++;
        } else {
          const current = this.movements[idx];

          // ✅ Não sobrescreve ids e mantém campos legacy existentes (se houver)
          this.movements[idx] = {
            ...current,
            ...m,
            id: current.id,

            // legacy (não depender mais disso, mas preserva)
            reconciled: current.reconciled,
            transactionId: current.transactionId,
            reconciledAt: current.reconciledAt,
          };

          updated++;
        }
      }

      this.saveToStorage();
      return { inserted, updated, skipped };
    },

    /* =========================
     * UPDATE (GENÉRICO)
     * ========================= */

    updateMovement(id, patch) {
      const idx = this.movements.findIndex(m => m.id === id);
      if (idx === -1) return null;

      const current = this.movements[idx];
      const now = new Date().toISOString();

      this.movements[idx] = {
        ...current,
        ...patch,
        updatedAt: now,
      };

      this.saveToStorage();
      return this.movements[idx];
    },

    /* =========================
     * DELETE / CLEANUP
     * ========================= */

    deleteMovement(id) {
      this.movements = this.movements.filter(m => m.id !== id);
      this.saveToStorage();
    },

    clearByImportId(importId) {
      this.movements = this.movements.filter(m => m.importId !== importId);
      this.saveToStorage();
    },
  },
});
