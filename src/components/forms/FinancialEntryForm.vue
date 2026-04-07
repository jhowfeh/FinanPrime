<template>
  <div class="card">
    <h3 class="mb-4">
      {{ isEditMode ? t('financialEntry.titles.edit') : t('financialEntry.titles.new') }}
    </h3>

    <form @submit.prevent="onSubmit" class="grid grid-cols-12 gap-4">
      <div class="col-span-12 md:col-span-8">

      </div>
      <!-- DATE -->
      <div class="col-span-12 md:col-span-4">
        <label for="date" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.date') }}
        </label>
        <Calendar
          id="date"
          v-model="form.date"
          dateFormat="dd/mm/yy"
          showIcon
          fluid
        />
      </div>

      <!-- TYPE -->
      <div class="col-span-12 md:col-span-3">
        <label for="type" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.type') }}
        </label>
        <Dropdown
          id="type"
          v-model="form.type"
          :options="typeOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('common.select')"
          fluid
        />
      </div>

      <!-- DESCRIPTION -->
      <div class="col-span-12 md:col-span-6">
        <label for="description" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.description') }}
        </label>
        <InputText
          id="description"
          v-model="form.description"
          :placeholder="t('financialEntry.placeholders.description')"
          fluid
        />
      </div>

      <!-- VALUE -->
      <div class="col-span-12 md:col-span-3">
        <label for="value" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.value') }}
        </label>

        <InputGroup>
          <InputGroupAddon>R$</InputGroupAddon>

          <InputNumber
            id="value"
            v-model="form.value"
            mode="decimal"
            locale="pt-BR"
            :minFractionDigits="2"
            :maxFractionDigits="2"
            :step="0.01"
            fluid
          />
        </InputGroup>
      </div>

      <!-- ACCOUNT (vem do pai / store) -->
      <div class="col-span-12 md:col-span-5">
        <label for="accountId" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.account') }}
        </label>
        <Dropdown
          id="accountId"
          v-model="form.accountId"
          :options="accountOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('common.select')"
          fluid
        />
      </div>

      <!-- STATUS -->
      <div class="col-span-12 md:col-span-3">
        <label for="status" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.status') }}
        </label>
        <Dropdown
          id="status"
          v-model="form.status"
          :options="statusOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('common.select')"
          fluid
        />
      </div>

      <!-- RECURRENCE -->
      <div class="col-span-12 md:col-span-4">
        <label for="recurrence" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.recurrence') }}
        </label>
        <Dropdown
          id="recurrence"
          v-model="form.recurrence"
          :options="recurrenceOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('common.select')"
          fluid
        />
      </div>

      <!-- CATEGORY -->
      <div class="col-span-12 md:col-span-12">
        <label for="categoryId" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.category') }}
        </label>
        <Dropdown
          id="categoryId"
          v-model="form.categoryId"
          :options="categoryOptionsComputed"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('common.select')"
          fluid
        />
      </div>

      <!-- SOURCE -->
      <div class="col-span-12 md:col-span-6">
        <label for="sourceId" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.source') }}
        </label>
        <Dropdown
          id="sourceId"
          v-model="form.sourceId"
          :options="sourceOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('common.select')"
          fluid
        />
      </div>

      <!-- PAYMENT METHOD (vem do pai / store) -->
      <div class="col-span-12 md:col-span-6">
        <label for="paymentMethodId" class="block mb-1 text-sm font-medium">
          {{ t('financialEntry.fields.paymentMethod') }}
        </label>
        <Dropdown
          id="paymentMethodId"
          v-model="form.paymentMethodId"
          :options="paymentMethodOptionsFiltered"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('common.select')"
          fluid
        />
      </div>

      <!-- ACTIONS -->
      <div class="col-span-12 flex justify-end gap-2 mt-4">
        <Button
          type="button"
          severity="secondary"
          :label="t('common.cancel')"
          @click="onCancel"
        />
        <Button
          type="submit"
          :label="t('common.save')"
        />
      </div>
    </form>
  </div>
</template>

<script setup>
import { toDate, toISODate } from '@/utils/date';
import { computed, reactive, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import {
    TRANSACTION_RECURRENCE_OPTIONS,
    TRANSACTION_STATUS_OPTIONS,
    TRANSACTION_TYPE_OPTIONS,
} from '@/data/financialEntryOptions';

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({}),
  },
  isEditMode: {
    type: Boolean,
    default: false,
  },

  // opções vindas dos stores, tratadas no componente pai
  accountOptions: { type: Array, default: () => [] },
  categoryOptions: { type: Array, default: () => [] },
  sourceOptions: { type: Array, default: () => [] },
  paymentMethodOptions: { type: Array, default: () => [] },
});

const emit = defineEmits(['submit', 'cancel', 'update:modelValue']);

const { t } = useI18n();

const emptyForm = {
  id: null,
  type: 'expense',
  value: null,
  accountId: null,
  categoryId: null,
  sourceId: null,
  paymentMethodId: null,
  status: 'pending',
  date: null,
  recurrence: 'none',
  description: '',
};

const form = reactive({
  ...emptyForm,
  ...props.modelValue,
  date: toDate(props.modelValue?.date),
});

const typeOptions = computed(() =>
  TRANSACTION_TYPE_OPTIONS.map(o => ({
    ...o,
    label: t(o.labelKey),
  }))
);

const statusOptions = computed(() =>
  TRANSACTION_STATUS_OPTIONS.map(o => ({
    ...o,
    label: t(o.labelKey),
  }))
);

const recurrenceOptions = computed(() =>
  TRANSACTION_RECURRENCE_OPTIONS.map(o => ({
    ...o,
    label: t(o.labelKey),
  }))
);

const categoryOptionsComputed = computed(() =>{
  if (form.type != undefined && form.type !== '') {
    return props.categoryOptions.filter(c => c.type == form.type);
  }else {
    return props.categoryOptions;
  }
});

const paymentMethodOptionsFiltered = computed(() => {
  const accId = form.accountId;

  const list = [...props.paymentMethodOptions];

  if (!accId) {
    // sem conta selecionada: mostra tudo (ou só globais, se preferir)
    return list.sort((a, b) => a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }));
  }

  return list
    .filter(pm => !pm.accountId || pm.accountId === accId)
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }));
});

watch(
  () => props.modelValue,
  (v) => {
    Object.assign(form, {
      ...emptyForm,
      ...(v || {}),
      date: toDate(v?.date),
    });
  },
  { deep: true }
);

watch(
  () => form.accountId,
  () => {
    form.paymentMethodId = null;
  }
);

function onSubmit() {
  emit('submit', { 
    ...form,
    date: toISODate(form.date),
  });
}

function onCancel() {
  emit('cancel');
}
</script>

<style scoped>
.card {
  padding: 1.5rem;
}
</style>
