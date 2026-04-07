<template>
  <form @submit.prevent="onSubmit" class="grid grid-cols-12 gap-4">
    <!-- TYPE -->
    <div class="col-span-12 md:col-span-3">
      <label for="type" class="block mb-1 text-sm font-medium">
        {{ t('account.fields.type') }}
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
        {{ t('account.fields.name') }}
      </label>
      <InputText
        id="name"
        v-model="form.name"
        :placeholder="t('account.placeholders.name')"
        fluid
      />
    </div>

    <!-- INSTITUTION (institutionId) -->
    <div class="col-span-12 md:col-span-8">
      <label for="institutionId" class="block mb-1 text-sm font-medium">
        {{ t('account.fields.institution') }}
      </label>
      <Dropdown
        id="institutionId"
        v-model="form.institutionId"
        :options="institutionOptions"
        optionLabel="label"
        optionValue="value"
        :placeholder="t('common.select')"
        filter
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('account.hints.institution') }}
      </small>
    </div>

    <!-- INITIAL BALANCE -->
    <div class="col-span-12 md:col-span-4">
      <label for="initialBalance" class="block mb-1 text-sm font-medium">
        {{ t('account.fields.initialBalance') }}
      </label>
      <InputNumber
        id="initialBalance"
        v-model="form.initialBalance"
        mode="currency"
        currency="BRL"
        locale="pt-BR"
        :minFractionDigits="2"
        :useGrouping="true"
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('account.hints.initialBalance') }}
      </small>
    </div>

    <!-- COLOR -->
    <div class="col-span-12 md:col-span-4">
      <label for="color" class="block mb-1 text-sm font-medium">
        {{ t('account.fields.color') }}
      </label>
      <InputText
        id="color"
        v-model="form.color"
        :placeholder="t('account.placeholders.color')"
        fluid
      />
    </div>

    <!-- ORDER -->
    <div class="col-span-12 md:col-span-4">
      <label for="order" class="block mb-1 text-sm font-medium">
        {{ t('account.fields.order') }}
      </label>
      <InputNumber
        id="order"
        v-model="form.order"
        :min="0"
        :useGrouping="false"
        fluid
      />
    </div>

    <!-- ARCHIVED -->
    <div class="col-span-12 flex items-center justify-between gap-3 mt-2">
      <div class="flex items-center gap-2">
        <Checkbox inputId="isArchived" v-model="form.isArchived" :binary="true" />
        <label for="isArchived" class="text-sm">
          {{ t('account.fields.archived') }}
        </label>
      </div>

      <div class="flex gap-2 justify-end w-full md:w-auto">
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
import { computed, reactive, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { INSTITUTIONS } from '@/data/institutions';

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({}),
  },
  isEditMode: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['submit', 'cancel']);

const { t } = useI18n();

const typeOptions = computed(() => ([
  { label: t('account.types.checking'), value: 'checking' },
  { label: t('account.types.savings'), value: 'savings' },
  { label: t('account.types.wallet'), value: 'wallet' },
  { label: t('account.types.creditCard'), value: 'credit_card' },
  { label: t('account.types.other'), value: 'other' },
]));

const institutionOptions = computed(() =>
  (INSTITUTIONS || []).map(i => ({
    label: i.name,
    value: i.id,
  }))
);

const emptyForm = {
  id: null,
  name: '',
  type: 'checking',
  institutionId: null,
  initialBalance: null,
  color: '',
  order: null,
  isArchived: false,
};

const form = reactive({
  ...emptyForm,
  ...props.modelValue,
});

watch(
  () => props.modelValue,
  (v) => {
    Object.assign(form, {
      ...emptyForm,
      ...(v || {}),
    });
  },
  { deep: true }
);

function onSubmit() {
  emit('submit', {
    id: form.id,
    name: form.name,
    type: form.type,
    institutionId: form.institutionId,
    initialBalance: form.initialBalance,
    color: form.color,
    order: form.order,
    isArchived: form.isArchived,
  });
}

function onCancel() {
  emit('cancel');
}
</script>
