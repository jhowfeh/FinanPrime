<template>
  <form @submit.prevent="onSubmit" class="grid grid-cols-12 gap-4">
    <!-- NAME -->
    <div class="col-span-12 md:col-span-9">
      <label for="name" class="block mb-1 text-sm font-medium">
        {{ t('category.fields.name') }}
      </label>
      <InputText
        id="name"
        v-model="form.name"
        :placeholder="t('category.placeholders.name')"
        fluid
      />
    </div>

    <!-- TYPE (income | expense | both) -->
    <div class="col-span-12 md:col-span-3">
      <label for="type" class="block mb-1 text-sm font-medium">
        {{ t('category.fields.type') }}
      </label>
      <Dropdown
        id="type"
        v-model="form.type"
        :options="props.typeOptions"
        optionLabel="label"
        optionValue="value"
        :placeholder="t('common.select')"
        fluid
      />
    </div>

    <!-- DESCRIPTION -->
    <div class="col-span-12">
      <label for="description" class="block mb-1 text-sm font-medium">
        {{ t('category.fields.description') }}
      </label>
      <Textarea
        id="description"
        v-model="form.description"
        :placeholder="t('category.placeholders.description')"
        rows="3"
        fluid
      />
    </div>

    <!-- PARENT CATEGORY -->
    <div class="col-span-12 md:col-span-7">
      <label for="parentId" class="block mb-1 text-sm font-medium">
        {{ t('category.fields.parent') }}
      </label>
      <Dropdown
        id="parentId"
        v-model="form.parentId"
        :options="props.parentOptions"
        optionLabel="label"
        optionValue="value"
        fluid
      />
    </div>

    <!-- BUDGET LIMIT -->
    <div class="col-span-12 md:col-span-5">
      <label for="budgetLimit" class="block mb-1 text-sm font-medium">
        {{ t('category.fields.budgetLimit') }}
      </label>
      <InputNumber
        id="budgetLimit"
        v-model="form.budgetLimit"
        mode="currency"
        currency="BRL"
        locale="pt-BR"
        :minFractionDigits="2"
        :useGrouping="true"
        fluid
      />
    </div>

    <!-- COLOR -->
    <div class="col-span-12 md:col-span-6 flex flex-col gap-2">
      <label for="color" class="block text-sm font-medium">
        {{ t('category.fields.color') }}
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
        {{ t('category.fields.icon') }}
      </label>
      <InputText
        id="icon"
        v-model="form.icon"
        :placeholder="t('category.placeholders.icon')"
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('category.hints.iconExample') }}
      </small>
    </div>

    <!-- FLAGS (isFixed, isArchived) -->
    <div class="col-span-12 md:col-span-6 flex flex-col gap-2">
      <div class="flex items-center gap-2">
        <Checkbox
          inputId="isFixed"
          v-model="form.isFixed"
          :binary="true"
        />
        <label for="isFixed" class="text-sm">
          {{ t('category.fields.isFixed') }}
        </label>
      </div>

      <div class="flex items-center gap-2">
        <Checkbox
          inputId="isArchived"
          v-model="form.isArchived"
          :binary="true"
        />
        <label for="isArchived" class="text-sm">
          {{ t('category.fields.isArchived') }}
        </label>
      </div>
    </div>

    <!-- ACTIONS -->
    <div class="col-span-12 flex justify-end gap-2">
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
  </form>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({}),
  },
  // vindo do pai (provavelmente de src/data/categoryTypeOptions.js)
  typeOptions: {
    type: Array,
    default: () => [],
  },
  // vindo do pai (lista de possíveis categorias-pai)
  parentOptions: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['submit', 'cancel']);

const { t } = useI18n();

const defaultForm = () => ({
  id: null,
  name: '',
  description: '',
  type: 'expense',
  color: '#9E9E9E',
  icon: 'pi pi-folder',
  parentId: null,
  budgetLimit: null,
  isFixed: false,
  isArchived: false,
});

const form = ref(defaultForm());

// sincroniza modelValue -> form (edição, reset, etc.)
watch(
  () => props.modelValue,
  (value) => {
    if (value && Object.keys(value).length) {
      form.value = {
        ...defaultForm(),
        ...value,
      };
    } else {
      form.value = defaultForm();
    }
  },
  { immediate: true, deep: true }
);

function onSubmit() {
  emit('submit', { ...form.value });
}

function onCancel() {
  emit('cancel');
}
</script>
