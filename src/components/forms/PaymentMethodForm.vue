<template>
  <form @submit.prevent="onSubmit" class="grid grid-cols-12 gap-4">

     <!-- TYPE -->
    <div class="col-span-12 md:col-span-3">
      <label for="type" class="block mb-1 text-sm font-medium">
        {{ t('paymentMethod.fields.type') }}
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

    <!-- NAME -->
    <div class="col-span-12 md:col-span-9">
      <label for="name" class="block mb-1 text-sm font-medium">
        {{ t('paymentMethod.fields.name') }}
      </label>
      <InputText
        id="name"
        v-model="form.name"
        :placeholder="t('paymentMethod.placeholders.name')"
        fluid
      />
    </div>

    <!-- PROVIDER -->
    <div class="col-span-12 md:col-span-6">
      <label for="provider" class="block mb-1 text-sm font-medium">
        {{ t('paymentMethod.fields.provider') }}
      </label>
      <InputText
        id="provider"
        v-model="form.provider"
        :placeholder="t('paymentMethod.placeholders.provider')"
        fluid
      />
    </div>

    <!-- ACCOUNT (opcional) -->
    <div class="col-span-12 md:col-span-6">
      <label for="accountId" class="block mb-1 text-sm font-medium">
        {{ t('paymentMethod.fields.account') }}
      </label>
      <Dropdown
        id="accountId"
        v-model="form.accountId"
        :options="accounts"
        optionLabel="label"
        optionValue="value"
        :placeholder="t('paymentMethod.placeholders.account')"
        showClear
        filter
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('paymentMethod.hints.account') }}
      </small>
    </div>

    <!-- LAST DIGITS -->
    <div class="col-span-12 md:col-span-6">
      <label for="lastDigits" class="block mb-1 text-sm font-medium">
        {{ t('paymentMethod.fields.lastDigits') }}
      </label>
      <InputText
        id="lastDigits"
        v-model="form.lastDigits"
        :placeholder="t('paymentMethod.placeholders.lastDigits')"
        maxlength="4"
        inputmode="numeric"
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('paymentMethod.hints.lastDigits') }}
      </small>
    </div>

    <!-- BILLING / DUE DAY - (mostrar só para cartão de crédito) -->
    <div
      v-if="form.type === 'credit_card'"
      class="col-span-12 md:col-span-6"
    >
      <label for="billingDay" class="block mb-1 text-sm font-medium">
        {{ t('paymentMethod.fields.billingDay') }}
      </label>
      <InputNumber
        id="billingDay"
        v-model="form.billingDay"
        :min="1"
        :max="31"
        :useGrouping="false"
        showButtons
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('paymentMethod.hints.billingDay') }}
      </small>
    </div>

    <div
      v-if="form.type === 'credit_card'"
      class="col-span-12 md:col-span-6"
    >
      <label for="dueDay" class="block mb-1 text-sm font-medium">
        {{ t('paymentMethod.fields.dueDay') }}
      </label>
      <InputNumber
        id="dueDay"
        v-model="form.dueDay"
        :min="1"
        :max="31"
        :useGrouping="false"
        showButtons
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('paymentMethod.hints.dueDay') }}
      </small>
    </div>

    <!-- COLOR -->
    <div class="col-span-12 md:col-span-6 flex flex-col gap-2">
      <label for="color" class="block text-sm font-medium">
        {{ t('paymentMethod.fields.color') }}
      </label>
      <div class="flex items-center gap-3">
        <ColorPicker
          id="color"
          v-model="form.color"
          format="hex"
        />
        <InputText
          v-model="form.color"
          fluid
        />
      </div>
    </div>

    <!-- ICON -->
    <div class="col-span-12 md:col-span-6">
      <label for="icon" class="block mb-1 text-sm font-medium">
        {{ t('paymentMethod.fields.icon') }}
      </label>
      <InputText
        id="icon"
        v-model="form.icon"
        :placeholder="t('paymentMethod.placeholders.icon')"
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('paymentMethod.hints.iconExample') }}
      </small>
    </div>

    <!-- DESCRIPTION -->
    <div class="col-span-12">
      <label for="description" class="block mb-1 text-sm font-medium">
        {{ t('paymentMethod.fields.description') }}
      </label>
      <Textarea
        id="description"
        v-model="form.description"
        :placeholder="t('paymentMethod.placeholders.description')"
        rows="3"
        fluid
      />
    </div>

    <!-- ARCHIVED + ACTIONS -->
    <div class="col-span-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div class="flex items-center gap-2">
        <Checkbox
          inputId="isArchived"
          v-model="form.isArchived"
          :binary="true"
        />
        <label for="isArchived" class="text-sm">
          {{ t('paymentMethod.fields.isArchived') }}
        </label>
      </div>

      <div class="flex gap-2 w-full md:w-auto justify-end">
        <Button
          type="button"
          severity="secondary"
          :label="t('common.cancel')"
          icon="pi pi-times"
          @click="onCancel"
        />
        <Button
          type="submit"
          severity="success"
          :label="t('common.save')"
          icon="pi pi-check"
        />
      </div>
    </div>
  </form>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({}),
  },

  accounts: {
    type: Array,
    default: () => [],
  }
});

const emit = defineEmits(['update:modelValue', 'submit', 'cancel']);

const { t } = useI18n();

const form = ref({
  id: null,
  name: '',
  description: '',
  type: 'pix',
  accountId: null,
  lastDigits: '',
  provider: '',
  icon: 'pi pi-credit-card',
  color: '#8E24AA',
  billingDay: null,
  dueDay: null,
  isArchived: false,
});

const typeOptions = computed(() => [
  { label: t('paymentMethod.types.pix'),          value: 'pix' },
  { label: t('paymentMethod.types.creditCard'),   value: 'credit_card' },
  { label: t('paymentMethod.types.debitCard'),    value: 'debit_card' },
  { label: t('paymentMethod.types.cash'),         value: 'cash' },
  { label: t('paymentMethod.types.bankTransfer'), value: 'bank_transfer' },
  { label: t('paymentMethod.types.boleto'),       value: 'boleto' },
  { label: t('paymentMethod.types.other'),        value: 'other' },
]);

// props -> form
watch(
  () => props.modelValue,
  (value) => {
    if (value && Object.keys(value).length) {
      form.value = {
        ...form.value,
        ...value,
      };
    }
  },
  { immediate: true, deep: true }
);

watch(
  () => form.value.type,
  (type) => {
    // opcional: se dinheiro, limpa conta sugerida
    if (type === 'cash') {
      form.value.accountId = null;
    }
  }
);

function onSubmit() {
  emit('submit', {
    ...form.value,
    accountId: form.value.accountId || null,
  });
}

function onCancel() {
  emit('cancel');
}
</script>
