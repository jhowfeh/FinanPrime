<template>
  <form @submit.prevent="onConfirm" class="grid grid-cols-12 gap-4">

    <!-- MOVEMENT SUMMARY -->
    <div class="col-span-12 md:col-span-5">
      <div class="p-3 rounded-md border border-surface-200 dark:border-surface-700">
        <div class="text-xs text-gray-500 mb-2">
          {{ t('bankMovements.reconcile.movement') }}
        </div>

        <div class="text-sm font-medium">
          {{ movement?.description || '—' }}
        </div>

        <div class="text-xs text-gray-500">
          {{ movement?.postedAt || '—' }}
          • {{ formatCurrency(movementAmount) }}
        </div>

        <div v-if="movement?.rawMemo" class="text-xs text-gray-400 mt-2">
          {{ movement.rawMemo }}
        </div>

        <!-- ALLOCATION SUMMARY -->
        <div class="mt-3 pt-3 border-t border-surface-200 dark:border-surface-700">
          <div class="flex justify-between text-xs text-gray-500">
            <span>{{ t('bankMovements.reconcile.summary.allocated') }}</span>
            <span class="font-medium">{{ formatCurrency(totalAllocated) }}</span>
          </div>
          <div class="flex justify-between text-xs text-gray-500 mt-1">
            <span>{{ t('bankMovements.reconcile.summary.remaining') }}</span>
            <span
              class="font-medium"
              :class="remaining < 0 ? 'text-red-600 dark:text-red-400' : ''"
            >
              {{ formatCurrency(remaining) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- SELECT + LIST -->
    <div class="col-span-12 md:col-span-7">

      <!-- ADD ENTRY -->
      <label class="block mb-1 text-sm font-medium">
        {{ t('bankMovements.reconcile.chooseFinancialEntries') }}
      </label>

      <Dropdown
        v-model="selectedEntryId"
        :options="filteredOptions"
        optionLabel="label"
        optionValue="value"
        filter
        showClear
        fluid
        :placeholder="t('bankMovements.reconcile.placeholders.financialEntry')"
      />

      <small class="text-xs text-gray-500">
        {{ t('bankMovements.reconcile.hints.financialEntryMany') }}
      </small>

      <div class="mt-2 flex justify-end">
        <Button
          type="button"
          severity="secondary"
          icon="pi pi-plus"
          :label="t('bankMovements.reconcile.actions.add')"
          :disabled="!selectedEntryId"
          @click="addSelectedEntry"
        />
      </div>

      <!-- SUGGESTIONS -->
      <div v-if="suggestions?.length" class="mt-4">
        <div class="text-xs text-gray-500 mb-2">
          {{ t('bankMovements.reconcile.suggestions') }}
        </div>

        <div class="flex flex-col gap-2">
          <button
            v-for="s in suggestions"
            :key="s.id"
            type="button"
            class="text-left p-2 rounded-md border border-surface-200 dark:border-surface-700
                   hover:bg-surface-50 dark:hover:bg-surface-900"
            @click="addSuggestion(s.id)"
          >
            <div class="text-sm font-medium">
              {{ s.label }}
            </div>
            <div class="text-xs text-gray-500">
              {{ s.meta }}
            </div>
          </button>
        </div>
      </div>

      <!-- ALLOCATIONS LIST -->
      <div class="mt-4">
        <div class="text-xs text-gray-500 mb-2">
          {{ t('bankMovements.reconcile.selected') }}
        </div>

        <div
          v-if="localAllocations.length === 0"
          class="text-sm text-gray-400 border border-dashed border-surface-300 dark:border-surface-700 rounded-md p-3"
        >
          {{ t('bankMovements.reconcile.emptySelected') }}
        </div>

        <div v-else class="flex flex-col gap-2">
          <div
            v-for="(a, idx) in localAllocations"
            :key="a.financialEntryId"
            class="p-2 rounded-md border border-surface-200 dark:border-surface-700"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="text-sm font-medium truncate">
                  {{ labelById(a.financialEntryId) }}
                </div>
                <div class="text-xs text-gray-500">
                  {{ t('bankMovements.reconcile.allocation.amount') }}
                </div>
              </div>

              <div class="flex items-center gap-2">
                <InputNumber
                  :modelValue="a.amount"
                  @update:modelValue="v => updateAmount(idx, v)"
                  mode="decimal"
                  :minFractionDigits="2"
                  :maxFractionDigits="2"
                  :step="0.01"
                  :min="0"
                  inputClass="text-right"
                />
                <Button
                  type="button"
                  severity="danger"
                  text
                  icon="pi pi-trash"
                  @click="removeAllocation(idx)"
                />
              </div>
            </div>
          </div>
        </div>

        <small 
          v-if="remainingCents < 0" 
          class="block mt-2 text-xs text-red-600 dark:text-red-400"
        >
          {{ t('bankMovements.reconcile.errors.overallocatedMovement') }}
        </small>
      </div>
    </div>

    <!-- ACTIONS -->
    <div class="col-span-12 flex justify-end gap-2 mt-4">
      <Button
        type="button"
        severity="secondary"
        :label="t('common.cancel')"
        icon="pi pi-times"
        @click="emit('cancel')"
      />
      <Button
        type="submit"
        severity="success"
        :label="t('bankMovements.reconcile.actions.confirm')"
        icon="pi pi-check"
        :disabled="!canConfirm"
      />
    </div>

  </form>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { fromCents, toCents } from '@/utils/money';
import Button from 'primevue/button';
import Dropdown from 'primevue/dropdown';
import InputNumber from 'primevue/inputnumber';

const { t } = useI18n();

const props = defineProps({
  movement: {
    type: Object,
    default: null,
  },

  /**
   * Agora o v-model é um ARRAY:
   * [{ financialEntryId: string, amount: number }]
   */
  modelValue: {
    type: Array,
    default: () => [],
  },

  financialEntryOptions: {
    type: Array,
    default: () => [],
  },

  suggestions: {
    type: Array,
    default: () => [],
  },

  currency: {
    type: String,
    default: 'BRL',
  },
  locale: {
    type: String,
    default: 'pt-BR',
  },
});

const emit = defineEmits([
  'update:modelValue',
  'confirm',
  'cancel',
]);

const selectedEntryId = ref(null);

// const movementAmount = computed(() => {
//   const raw = props.movement?.amount ?? props.movement?.value ?? 0;
//   return Math.abs(Number(raw || 0));
// });

const movementAmountCents = computed(() => {
  const raw = props.movement?.amount ?? props.movement?.value ?? 0;
  return Math.abs(toCents(raw));
});

const movementAmount = computed(() => fromCents(movementAmountCents.value));

const localAllocations = computed({
  get: () => (Array.isArray(props.modelValue) ? props.modelValue : []),
  set: (v) => emit('update:modelValue', v),
});

// const totalAllocated = computed(() =>
//   localAllocations.value.reduce((sum, a) => sum + Number(a.amount || 0), 0)
// );

const totalAllocatedCents = computed(() =>
  localAllocations.value.reduce((sum, a) => sum + toCents(a.amount), 0)
);

const totalAllocated = computed(() => fromCents(totalAllocatedCents.value));

// const remaining = computed(() => movementAmount.value - totalAllocated.value);
const remainingCents = computed(() => movementAmountCents.value - totalAllocatedCents.value);
const remaining = computed(() => fromCents(remainingCents.value));

// const canConfirm = computed(() => {
//   if (!props.movement?.id) return false;
//   if (!localAllocations.value.length) return false;
//   if (remaining.value < -1e-9) return false;

//   // todos os amounts precisam ser > 0
//   return localAllocations.value.every(a => a.financialEntryId && Number(a.amount || 0) > 0);
// });
const canConfirm = computed(() => {
  if (!props.movement?.id) return false;
  if (!localAllocations.value.length) return false;
  if (remainingCents.value < 0) return false;
  return localAllocations.value.every(a => a.financialEntryId && toCents(a.amount) > 0);
});

const selectedIds = computed(() => new Set(localAllocations.value.map(a => a.financialEntryId)));

const filteredOptions = computed(() => {
  // remove opções já escolhidas
  return (props.financialEntryOptions || []).filter(o => !selectedIds.value.has(o.value));
});

function labelById(id) {
  const opt = (props.financialEntryOptions || []).find(o => o.value === id);
  return opt?.label || '—';
}

function entryValueById(id) {
  const opt = (props.financialEntryOptions || []).find(o => o.value === id);
  return Number(opt?.entryValue || 0);
}

function addAllocation(financialEntryId) {
  if (!financialEntryId) return;
  if (selectedIds.value.has(financialEntryId)) return;

  const restCents = Math.max(0, remainingCents.value);
  const entryValCents = Math.max(0, toCents(entryValueById(financialEntryId)));

  const defaultAmountCents = Math.min(restCents, entryValCents);

  localAllocations.value = [
    ...localAllocations.value,
    { financialEntryId, amount: fromCents(defaultAmountCents) },
  ];
}

function addSelectedEntry() {
  addAllocation(selectedEntryId.value);
  selectedEntryId.value = null;
}

function addSuggestion(id) {
  addAllocation(id);
}

function updateAmount(index, value) {
  const v = Number(value || 0);

  const next = localAllocations.value.slice();
  next[index] = { ...next[index], amount: v };
  localAllocations.value = next;
}

function removeAllocation(index) {
  const next = localAllocations.value.slice();
  next.splice(index, 1);
  localAllocations.value = next;
}

function onConfirm() {
  emit('confirm', {
    baseId: props.movement?.id,
    allocations: localAllocations.value.map(a => ({
      financialEntryId: a.financialEntryId,
      amount: Number(a.amount || 0),
    })),
    mode: 'replace', // padrão: substitui o que já tinha para esse movimento
  });
}

function formatCurrency(value) {
  const v = Number(value || 0);
  return v.toLocaleString(props.locale, {
    style: 'currency',
    currency: props.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
</script>
