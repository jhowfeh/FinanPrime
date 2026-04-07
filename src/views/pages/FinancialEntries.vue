<script setup>
import { computed, ref } from 'vue';

import FinancialEntryForm from '@/components/forms/FinancialEntryForm.vue';
import FinancialEntriesList from '@/components/lists/FinancialEntriesList.vue';

// ✅ NOVO: form de conciliação pelo lado da operação
import ReconcileFinancialEntryForm from '@/components/forms/ReconcileFinancialEntryForm.vue';

// stores
import { useFinancialEntriesStore } from '@/stores/financialEntries';
const financialEntriesStore = useFinancialEntriesStore();

import { useAccountsStore } from '@/stores/accounts';
const accountsStore = useAccountsStore();

import { useCategoriesStore } from '@/stores/categories';
const categoriesStore = useCategoriesStore();

import { useSourcesStore } from '@/stores/sources';
const sourcesStore = useSourcesStore();

import { usePaymentMethodsStore } from '@/stores/paymentMethods';
const paymentMethodsStore = usePaymentMethodsStore();

// ✅ NOVO: bank movements + reconciliations
import { useBankMovementsStore } from '@/stores/bankMovements';
const bankMovementsStore = useBankMovementsStore();

import { useReconciliationsStore } from '@/stores/reconciliations';
const reconciliationsStore = useReconciliationsStore();

// ✅ NOVO: orquestrador M:N
import { reconcileManyToMany } from '@/services/reconciliation/reconcile';

import { useI18n } from 'vue-i18n';
const { t, locale } = useI18n();

//
// OPTIONS
//
const accountOptions = computed(() =>
  accountsStore.accounts.map(a => ({ label: a.name, value: a.id }))
);

const categoryOptions = computed(() =>
  categoriesStore.categories.map(c => ({
    label: c.name,
    value: c.id,
    type: c.type,
  }))
);

const sourceOptions = computed(() =>
  sourcesStore.sources.map(s => ({
    label: s.name,
    value: s.id,
  }))
);

const paymentMethodOptions = computed(() =>
  paymentMethodsStore.activePaymentMethods.map(p => ({
    label: p.name,
    value: p.id,
    accountId: p.accountId,
  }))
);

// ✅ NOVO: opções de movimentos para conciliação (lado “outro”)
const bankMovementOptions = computed(() =>
  bankMovementsStore.all().map(m => ({
    label: `${m.postedAt || ''} • ${m.description || m.rawMemo || '—'} • ${formatCurrency(m.amount)}`,
    value: m.id,
    amountAbs: Math.abs(Number(m.amount ?? 0)),
  }))
);

const financialEntriesWithLinked = computed(() => {
  const entries = financialEntriesStore.all();
  const recs = reconciliationsStore.all();

  const counter = recs.reduce((acc, r) => {
    const id = r.financialEntryId != null ? String(r.financialEntryId) : null;
    if (!id) return acc;
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});

  return entries.map(entry => {
    const entryId = entry.id != null ? String(entry.id) : '';
    return {
      ...entry,
      linkedCount: counter[entryId] || 0,
    };
  });
});

//
// Drawer: create/edit
//
const showDialog = ref(false);
const form = ref({});

// Computed para saber se é edição
const isEditing = computed(() => !!form.value.id);

function openCreate() {
  form.value = {};
  showDialog.value = true;
}

function openEdit(financialEntry) {
  form.value = { ...financialEntry };
  showDialog.value = true;
}

function saveTransaction(data) {
  if (data.id) {
    financialEntriesStore.updateFinancialEntry(data.id, data);
  } else {
    financialEntriesStore.createFinancialEntry(data);
  }
  closeDialog();
}

function deleteFinancialEntry(financialEntry) {
  if (confirm(t('financialEntry.messages.confirmDelete'))) {
    financialEntriesStore.deleteFinancialEntry(financialEntry.id);
  }
}

function closeDialog() {
  showDialog.value = false;
}

//
// ✅ NOVO: Drawer de conciliação pelo lado da operação
//
const reconcileDrawer = ref({
  visible: false,
  entry: null,
  allocations: [], // [{ bankMovementId, amount }]
});

function openReconcile(entry) {
  // carrega conciliações existentes dessa entry para editar
  // (assumindo que o store tem reconciliationsStore.reconciliations)
  const existing = (reconciliationsStore.reconciliations || [])
    .filter(r => r.financialEntryId === entry.id)
    .map(r => ({
      bankMovementId: r.bankMovementId,
      amount: Number(r.amount || 0),
    }));

  reconcileDrawer.value = {
    visible: true,
    entry,
    allocations: existing,
  };
}

function closeReconcile() {
  reconcileDrawer.value.visible = false;
  reconcileDrawer.value.entry = null;
  reconcileDrawer.value.allocations = [];
}

function onConfirmReconcileEntry(payload) {
  // payload: { baseId, allocations, mode }
  const res = reconcileManyToMany({
    baseType: 'entry',
    baseId: payload.baseId,
    allocations: payload.allocations, // [{ bankMovementId, amount }]
    mode: payload.mode || 'replace',

    bankMovementsStore,
    financialEntriesStore: financialEntriesStore,
    reconciliationsStore,
  });

  if (!res.ok) {
    // você pode substituir por Toast depois
    alert(`${t('financialEntry.reconcile.errors.generic') || 'Erro'}: ${res.code}`);
    return;
  }

  closeReconcile();
}

//
// ✅ Sugestões Entry -> Movements (local, simples e funcional)
//
function toMsSafe(d) {
  if (!d) return null;
  if (d instanceof Date) {
    const ms = d.getTime();
    return Number.isNaN(ms) ? null : ms;
  }
  const s = String(d).trim();
  if (!s) return null;

  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const ms = new Date(s.length === 10 ? `${s}T00:00:00` : s).getTime();
    return Number.isNaN(ms) ? null : ms;
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) {
    const [dd, mm, yyyy] = s.split('/');
    const ms = new Date(`${yyyy}-${mm}-${dd}T00:00:00`).getTime();
    return Number.isNaN(ms) ? null : ms;
  }

  const ms = new Date(s).getTime();
  return Number.isNaN(ms) ? null : ms;
}

const reconcileSuggestions = computed(() => {
  const entry = reconcileDrawer.value.entry;
  if (!entry) return [];

  const eMs = toMsSafe(entry.date);
  const targetAbs = Math.abs(Number(entry.value ?? entry.amount ?? 0));

  return (bankMovementsStore.all() || [])
    .map(m => {
      const vAbs = Math.abs(Number(m.amount ?? m.value ?? 0));
      const sameAmount = Math.abs(vAbs - targetAbs) < 0.00001;

      const mMs = toMsSafe(m.postedAt);
      const dayDiff =
        (eMs !== null && mMs !== null)
          ? Math.abs(eMs - mMs) / 86400000
          : 999;

      let score = 0;
      if (sameAmount) score += 100;
      if (dayDiff <= 3) score += (20 - dayDiff);

      return {
        id: m.id,
        score,
        label: `${m.description || m.rawMemo || '—'} • ${formatCurrency(m.amount)}`,
        meta: `Δdias ${dayDiff === 999 ? '—' : dayDiff.toFixed(0)} • score ${score.toFixed(1)}`,
      };
    })
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
});

function formatCurrency(value) {
  const v = Number(value || 0);
  return v.toLocaleString(locale.value || 'pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
</script>

<template>
  <div className="card">
    <FinancialEntriesList
      :entries="financialEntriesWithLinked"
      :accounts="accountOptions"
      :categories="categoryOptions"
      :sources="sourceOptions"
      :paymentMethods="paymentMethodOptions"
      @create="openCreate"
      @edit="openEdit"
      @delete="deleteFinancialEntry"
      @reconcile="openReconcile"
    />
  </div>

  <!-- Drawer create/edit -->
  <Drawer
    v-model:visible="showDialog"
    position="right"
    class="!w-full md:!w-2/3"
  >
    <FinancialEntryForm
      v-model="form"
      :accountOptions="accountOptions"
      :categoryOptions="categoryOptions"
      :sourceOptions="sourceOptions"
      :paymentMethodOptions="paymentMethodOptions"
      @submit="saveTransaction"
      @cancel="closeDialog"
    />
  </Drawer>

  <!-- ✅ NOVO: Drawer conciliação pela operação -->
  <Drawer
    v-model:visible="reconcileDrawer.visible"
    position="right"
    class="!w-full md:!w-1/2"
  >
    <ReconcileFinancialEntryForm
      v-model="reconcileDrawer.allocations"
      :entry="reconcileDrawer.entry"
      :bankMovementOptions="bankMovementOptions"
      :suggestions="reconcileSuggestions"

      @confirm="onConfirmReconcileEntry"
      @cancel="closeReconcile"
    />
  </Drawer>
</template>
