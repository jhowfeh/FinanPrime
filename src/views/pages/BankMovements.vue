<template>
  <div 
    class="card mb-2 py-2 px-3"
  >
    <div class="flex justify-end">
      <InputGroup>
        <InputGroupAddon>
            Conta
        </InputGroupAddon>
        <Select 
          v-model="chosedAccount" 
          :options="accountOptions" 
          optionLabel="label" 
          optionValue="value"
          placeholder="Escolha a conta" 
          showClear
        />
      </InputGroup>
    </div>
  </div>

  <div class="card">
    <BankMovementsList
      :title="'Movimentos bancários'"
      :subtitle="'Importados via OFX'"
      :movements="bankMovemements"
      @reconcile="openReconcileModal"
      @unreconcile="onUnreconciliateBankMovement"
      @createTransaction="openCreateTransaction"
      @delete="onDeleteBankMovement"
    />
  </div>

  <Drawer
    v-model:visible="reconcileBankMov.visible"
    position="right"
    class="!w-full md:!w-1/2"
  >
    <ReconcileBankMovementForm
      v-model="reconcileBankMov.allocations"
      :movement="reconcileBankMov.movement"
      :financialEntryOptions="financialEntryOptions"
      :suggestions="suggestions"

      @confirm="onConfirmReconcile"
      @cancel="onCancelReconcile"
    />
  </Drawer>

  <Drawer
    v-model:visible="createTxDrawer.visible"
    position="right"
    class="!w-full md:!w-1/2"
    :header="t('bankMovements.createTransaction.title')"
  >
    <FinancialEntryForm
      :modelValue="createTxDrawer.modelValue"
      :accountOptions="accountOptions"
      :categoryOptions="categoryOptions"
      :sourceOptions="sourceOptions"
      :paymentMethodOptions="paymentMethodOptions"
      @submit="onCreateTransaction"
      @cancel="onCancelTransactionCreation"
    />
  </Drawer>

  <toast />
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import Toast from 'primevue/toast';
import { useToast } from 'primevue/usetoast';

const { t } = useI18n();
const toast = useToast();
const chosedAccount = ref(null);

import { useBankMovementsStore } from '@/stores/bankMovements';
const bankMovementsStore = useBankMovementsStore();

const bankMovemements = computed(() => {
  const movements =
    chosedAccount.value != null
      ? bankMovementsStore.byAccount(chosedAccount.value)
      : bankMovementsStore.all();

  const reconciliations = reconciliationsStore.all();

  return movements.map(movement => {
    const linkedCount = reconciliations.filter(r =>
      r.bankMovementId === movement.id
    ).length;

    return {
      ...movement,
      linkedCount
    };
  });
});

import { useFinancialEntriesStore } from '@/stores/financialEntries';
const financialEntriesStore = useFinancialEntriesStore();

import { useReconciliationsStore } from '@/stores/reconciliations';
const reconciliationsStore = useReconciliationsStore();

/* ===== OPTIONS ===== */

import { useAccountsStore } from '@/stores/accounts';
const accountsStore = useAccountsStore();
const accountOptions = computed(() =>
  [...accountsStore.accounts]
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
    .map(a => ({ label: a.name, value: a.id }))
);

import { useCategoriesStore } from '@/stores/categories';
const categoriesStore = useCategoriesStore();
const categoryOptions = computed(() =>
  [...categoriesStore.categories]
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
    .map(c => ({ label: c.name, value: c.id, type: c.type }))
);

import { useSourcesStore } from '@/stores/sources';
const sourcesStore = useSourcesStore();
const sourceOptions = computed(() =>
  [...sourcesStore.sources]
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
    .map(s => ({ label: s.name, value: s.id }))
);

import { usePaymentMethodsStore } from '@/stores/paymentMethods';
const paymentMethodsStore = usePaymentMethodsStore();
const paymentMethodOptions = computed(() =>
  [...paymentMethodsStore.activePaymentMethods]
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
    .map(p => ({ label: p.name, value: p.id, accountId: p.accountId || null }))
);

/* ===== Financial Entry Options (agora baseado na pivô) ===== */

const reconciledEntryIds = computed(() => {
  const set = new Set();
  for (const r of (reconciliationsStore.items || [])) {
    if (r.financialEntryId) set.add(r.financialEntryId);
  }
  return set;
});

const unreconciledTransactions = computed(() =>
  (financialEntriesStore.financialEntries || []).filter(e => !reconciledEntryIds.value.has(e.id))
);

import { formatCurrency } from '@/utils/money';
const financialEntryOptions = computed(() =>
  unreconciledTransactions.value.map(e => ({
    label: `${e.description || '—'} • ${formatCurrency(e.value)} • ${e.date}`,
    value: e.id,
    entryValue: Number(e.value || 0),
  }))
);

/* ===== Reconcile Modal ===== */

const reconcileBankMov = reactive({
  visible: false,
  movement: null,
  allocations: [], // ✅ agora é array [{financialEntryId, amount}]
});

import { suggestTransactions } from '@/services/reconciliation/suggestTransactions';
const suggestions = computed(() => {
  const m = reconcileBankMov.movement;
  if (!m) return [];
  return suggestTransactions(m, unreconciledTransactions.value);
});

const openReconcileModal = (movement) => {
  reconcileBankMov.movement = movement;
  reconcileBankMov.allocations = [];
  reconcileBankMov.visible = true;
};

import { reconcileManyToMany } from '@/services/reconciliation/reconcile';
const onConfirmReconcile = (payload) => {
  console.log('onConfirmReconcile called with payload:', payload);
  const baseType = 'movement'; // fixo neste caso (Bank Movement -> Financial Entries)

  const {
    baseId,
    allocations,
    mode,
  } = payload || {};

  console.log('onConfirmReconcile payload:', payload);
  console.log('baseType:', baseType);
  console.log('baseId:', baseId);
  console.log('allocations:', allocations); 
  console.log('mode:', mode);

  if (!baseType || !['movement', 'entry'].includes(baseType)) {
    toast.add({
      severity: 'warn',
      summary: t('common.attention'),
      detail: t('common.messages.invalidOperation'),
      life: 3000
    });
    return;
  }

  if (!baseId || !Array.isArray(allocations) || allocations.length === 0) {
    toast.add({
      severity: 'warn',
      summary: t('common.attention'),
      detail: baseType === 'movement'
        ? t('bankMovements.messages.selectEntries') // ✅ renomear (antes estava selectTransaction)
        : t('financialEntries.messages.selectMovements'),
      life: 3000
    });
    return;
  }

  const invalid = allocations.some(a => {
    const otherId = baseType === 'movement' ? a?.financialEntryId : a?.bankMovementId;
    return !otherId || !(Number(a?.amount) > 0);
  });

  if (invalid) {
    toast.add({
      severity: 'warn',
      summary: t('common.attention'),
      detail: t('bankMovements.messages.invalidAllocation'), // pode manter genérico
      life: 3200
    });
    return;
  }

  const result = reconcileManyToMany({
    bankMovementsStore,
    financialEntriesStore,
    reconciliationsStore,

    baseType,
    baseId,
    allocations,
    mode: mode || 'replace',
  });

  console.log('reconcileManyToMany result:', result);

  if (!result.ok) {
    // ✅ overallocated do lado base (pode ser movement OU entry)
    if (result.code === 'base_overallocated') {
      toast.add({
        severity: 'warn',
        summary: t('common.attention'),
        detail: baseType === 'movement'
          ? t('bankMovements.notifications.overallocatedMovement')
          : t('financialEntries.notifications.overallocatedEntry'),
        life: 3500
      });
      return;
    }

    // ✅ overallocated do outro lado (pode ser entry OU movement)
    if (result.code === 'other_overallocated') {
      toast.add({
        severity: 'warn',
        summary: t('common.attention'),
        detail: baseType === 'movement'
          ? t('bankMovements.notifications.overallocatedEntry')
          : t('financialEntries.notifications.overallocatedMovement'),
        life: 3500
      });
      return;
    }

    toast.add({
      severity: 'error',
      summary: t('common.error'),
      detail: t('common.messages.genericError'),
      life: 3500
    });

    return;
  }

  toast.add({
    severity: 'success',
    summary: t('common.success'),
    detail: t('common.messages.saved'),
    life: 2500
  });

  reconcileBankMov.visible = false;
  reconcileBankMov.movement = null;
  reconcileBankMov.allocations = [];
};

const onCancelReconcile = () => {
  reconcileBankMov.visible = false;
  reconcileBankMov.movement = null;
  reconcileBankMov.allocations = [];
};

/* ===== Unreconcile (M:N) ===== */

const onUnreconciliateBankMovement = (movement) => {
  const result = unreconcileMovement({
    bankMovementsStore,
    reconciliationsStore,
    movementId: movement.id,
  });

  if (!result.ok) {
    toast.add({
      severity: 'error',
      summary: t('bankMovements.notifications.error.title'),
      detail: t('bankMovements.notifications.error.message'),
      life: 3000
    });
    return;
  }

  toast.add({
    severity: 'info',
    summary: t('bankMovements.notifications.unreconciled.title'),
    detail: t('bankMovements.notifications.unreconciled.message'),
    life: 3000
  });
};

/* ===== Delete Movement ===== */

const onDeleteBankMovement = (movement) => {
  // opcional: também remover vínculos
  reconciliationsStore.removeByMovement(movement.id);

  bankMovementsStore.deleteMovement(movement.id);

  toast.add({
    severity: 'warn',
    summary: t('bankMovements.notifications.deleted.title'),
    detail: t('bankMovements.notifications.deleted.message'),
    life: 3000
  });
};

/* ===== Create Financial Entry from Movement ===== */

const createTxDrawer = reactive({
  visible: false,
  movement: null,
  modelValue: {},
});

import { movementToTransactionModel } from '@/services/reconciliation/movementToTransaction';
const openCreateTransaction = (movement) => {
  createTxDrawer.movement = movement;
  createTxDrawer.modelValue = movementToTransactionModel(movement);
  createTxDrawer.visible = true;
};

const onCreateTransaction = (payload) => {
  const movement = createTxDrawer.movement;

  // se seu store já renomeou, troque para createFinancialEntry(payload)
  const created = financialEntriesStore.createFinancialEntry(payload);

  if (!created) {
    toast.add({
      severity: 'error',
      summary: t('bankMovements.createTransaction.notifications.error.title'),
      detail: t('bankMovements.createTransaction.notifications.error.message'),
      life: 3000
    });
    return;
  }

  // ✅ concilia via M:N (um vínculo com amount)
  if (movement?.id) {
    const movementAbs = Math.abs(Number(movement.amount ?? movement.value ?? 0));

    // const result = reconcileMovementToEntries({
    //   bankMovementsStore,
    //   financialEntriesStore,
    //   reconciliationsStore,
    //   movementId: movement.id,
    //   allocations: [{ financialEntryId: created.id, amount: movementAbs }],
    //   mode: 'replace',
    // });

    const result = onConfirmReconcile({
      baseType: 'movement',
      baseId: movement.id,
      allocations: [{ financialEntryId: created.id, amount: movementAbs }],
      mode: 'replace',
    });

    // if (!result.ok) {
    //   toast.add({
    //     severity: 'warn',
    //     summary: t('bankMovements.notifications.error.title'),
    //     detail: t('bankMovements.notifications.error.message'),
    //     life: 3500
    //   });
    //   // a entry foi criada mesmo assim
    // }
  }

  toast.add({
    severity: 'success',
    summary: t('bankMovements.createTransaction.notifications.created.title'),
    detail: t('bankMovements.createTransaction.notifications.created.message'),
    life: 3000
  });

  createTxDrawer.visible = false;
  createTxDrawer.movement = null;
  createTxDrawer.modelValue = {};
};

const onCancelTransactionCreation = () => {
  createTxDrawer.visible = false;
  createTxDrawer.movement = null;
  createTxDrawer.modelValue = {};
};
</script>
