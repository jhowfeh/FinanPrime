<template>
  <form @submit.prevent="onConfirm" class="grid grid-cols-12 gap-4">

    <!-- ENTRY SUMMARY -->
    <div class="col-span-12 md:col-span-5">
      <div class="p-3 rounded-md border border-surface-200 dark:border-surface-700">
        <div class="text-xs text-gray-500 mb-2">
          {{ t('financialEntry.reconcile.entry') }}
        </div>

        <div class="text-sm font-medium">
          {{ entry?.description || entry?.name || '—' }}
        </div>

        <div class="text-xs text-gray-500">
          {{ entry?.date || '—' }}
        </div>

        <div class="mt-3 p-2 rounded-md bg-surface-50 dark:bg-surface-900
                    border border-surface-200 dark:border-surface-700">
          <div class="flex justify-between text-xs text-gray-500">
            <span>{{ t('financialEntry.reconcile.summary.total') }}</span>
            <span class="font-medium">{{ formatCurrency(entryAmount) }}</span>
          </div>

          <div class="flex justify-between text-xs text-gray-500 mt-1">
            <span>{{ t('financialEntry.reconcile.summary.allocated') }}</span>
            <span class="font-medium">{{ formatCurrency(totalAllocated) }}</span>
          </div>

          <div class="flex justify-between text-xs text-gray-500 mt-1">
            <span>{{ t('financialEntry.reconcile.summary.remaining') }}</span>
            <span
              class="font-medium"
              :class="remaining < 0 ? 'text-red-600 dark:text-red-400' : ''"
            >
              {{ formatCurrency(remaining) }}
            </span>
          </div>
        </div>

        <div class="text-xs text-gray-500 mt-2">
          {{ t('financialEntry.reconcile.hints.entryMany') }}
        </div>
      </div>
    </div>

    <!-- SELECT + LIST -->
    <div class="col-span-12 md:col-span-7">

      <!-- ADD MOVEMENT -->
      <label class="block mb-1 text-sm font-medium">
        {{ t('financialEntry.reconcile.chooseBankMovements') }}
      </label>

      <Dropdown
        v-model="selectedMovementId"
        :options="filteredOptions"
        optionLabel="label"
        optionValue="value"
        filter
        showClear
        fluid
        :placeholder="t('financialEntry.reconcile.placeholders.bankMovement')"
      />

      <small class="text-xs text-gray-500">
        {{ t('financialEntry.reconcile.hints.bankMovementMany') }}
      </small>

      <div class="mt-2 flex justify-end">
        <Button
          type="button"
          severity="secondary"
          icon="pi pi-plus"
          :label="t('financialEntry.reconcile.actions.add')"
          :disabled="!selectedMovementId"
          @click="addSelectedMovement"
        />
      </div>

      <!-- SUGGESTIONS -->
      <div v-if="suggestions?.length" class="mt-4">
        <div class="text-xs text-gray-500 mb-2">
          {{ t('financialEntry.reconcile.suggestions') }}
        </div>

        <div class="grid grid-cols-1 gap-2">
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
          {{ t('financialEntry.reconcile.selected') }}
        </div>

        <div
          v-if="localAllocations.length === 0"
          class="text-sm text-gray-400 border border-dashed border-surface-300 dark:border-surface-700 rounded-md p-3"
        >
          {{ t('financialEntry.reconcile.emptySelected') }}
        </div>

        <div v-else class="space-y-2">
          <div
            v-for="(a, idx) in localAllocations"
            :key="a.bankMovementId || idx"
            class="p-2 rounded-md border border-surface-200 dark:border-surface-700"
          >
            <div class="flex justify-between gap-2">
              <div class="min-w-0">
                <div class="text-sm font-medium truncate">
                  {{ labelById(a.bankMovementId) }}
                </div>
                <div class="text-xs text-gray-500">
                  {{ t('financialEntry.reconcile.allocation.amount') }}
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
      </div>

    </div>

    <!-- ACTIONS -->
    <div class="col-span-12 flex justify-end gap-2 mt-2">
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
        :label="t('financialEntry.reconcile.actions.confirm')"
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
  entry: {
    type: Object,
    default: null,
  },

  // v-model: allocations [{ bankMovementId, amount }]
  modelValue: {
    type: Array,
    default: () => [],
  },

  // opções para selecionar movimentos
  bankMovementOptions: {
    type: Array,
    default: () => [],
  },

  // sugestões [{ id, label, meta }]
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

const selectedMovementId = ref(null);

// total da operação (sempre absoluto)
const entryAmountCents = computed(() => {
  const raw = props.entry?.value ?? props.entry?.amount ?? 0;
  return Math.abs(toCents(raw));
});
const entryAmount = computed(() => fromCents(entryAmountCents.value));

const localAllocations = computed({
  get: () => (Array.isArray(props.modelValue) ? props.modelValue : []),
  set: (v) => emit('update:modelValue', v),
});

const totalAllocatedCents = computed(() =>
  localAllocations.value.reduce((sum, a) => sum + toCents(a.amount), 0)
);
const totalAllocated = computed(() => fromCents(totalAllocatedCents.value));

const remainingCents = computed(() => entryAmountCents.value - totalAllocatedCents.value);
const remaining = computed(() => fromCents(remainingCents.value));

const canConfirm = computed(() => {
  if (!props.entry?.id) return false;
  if (!localAllocations.value.length) return false;
  if (remainingCents.value < 0) return false;
  return localAllocations.value.every(a => a.bankMovementId && toCents(a.amount) > 0);
});

const selectedIds = computed(() => new Set(localAllocations.value.map(a => a.bankMovementId)));

const filteredOptions = computed(() => {
  // remove opções já escolhidas
  return (props.bankMovementOptions || []).filter(o => !selectedIds.value.has(o.value));
});

function labelById(id) {
  const opt = (props.bankMovementOptions || []).find(o => o.value === id);
  return opt?.label || '—';
}

function optionById(id) {
  return (props.bankMovementOptions || []).find(o => o.value === id) || null;
}

function addAllocation(id) {
  if (!id) return;
  if (selectedIds.value.has(id)) return;

  const opt = optionById(id);
  const movementAbs = Number(opt?.amountAbs ?? 0);

  // ✅ sugestão: mínimo entre o restante da operação e o valor do movimento
  const suggested = Math.max(0, Math.min(remaining.value, movementAbs));

  const next = localAllocations.value.slice();
  next.push({
    bankMovementId: id,
    amount: suggested,
  });

  localAllocations.value = next;
}

function addSelectedMovement() {
  addAllocation(selectedMovementId.value);
  selectedMovementId.value = null;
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
    baseId: props.entry?.id,
    allocations: localAllocations.value.map(a => ({
      bankMovementId: a.bankMovementId,
      amount: Number(a.amount || 0),
    })),
    mode: 'replace', // padrão: substitui o que já tinha para essa operação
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
