<template>
  <form @submit.prevent="onSubmit" class="grid grid-cols-12 gap-4">

    <!-- TYPE -->
    <div class="col-span-12 md:col-span-3">
      <label for="type" class="block mb-1 text-sm font-medium">
        {{ t('source.fields.type') }}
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
        {{ t('source.fields.name') }}
      </label>
      <InputText
        id="name"
        v-model="form.name"
        :placeholder="t('source.placeholders.name')"
        fluid
      />
    </div>

    <!-- DESCRIPTION -->
    <div class="col-span-12">
      <label for="description" class="block mb-1 text-sm font-medium">
        {{ t('source.fields.description') }}
      </label>
      <Textarea
        id="description"
        v-model="form.description"
        :placeholder="t('source.placeholders.description')"
        rows="3"
        fluid
      />
    </div>

    <!-- CONTACT INFO -->
    <div class="col-span-12 md:col-span-12">
      <label for="contactInfo" class="block mb-1 text-sm font-medium">
        {{ t('source.fields.contactInfo') }}
      </label>
      <InputText
        id="contactInfo"
        v-model="form.contactInfo"
        :placeholder="t('source.placeholders.contactInfo')"
        fluid
      />
    </div>

    <!-- COLOR -->
    <div class="col-span-12 md:col-span-6 flex flex-col gap-2">
      <label for="color" class="text-sm font-medium">
        {{ t('source.fields.color') }}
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
        {{ t('source.fields.icon') }}
      </label>
      <InputText
        id="icon"
        v-model="form.icon"
        :placeholder="t('source.placeholders.icon')"
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('source.hints.iconExample') }}
      </small>
    </div>

    <!-- ARCHIVED + BUTTONS -->
    <div class="col-span-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div class="flex items-center gap-2">
        <Checkbox
          inputId="isArchived"
          v-model="form.isArchived"
          :binary="true"
        />
        <label for="isArchived" class="text-sm">
          {{ t('source.fields.isArchived') }}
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
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  modelValue: Object,
});

const emit = defineEmits(["update:modelValue", "submit", "cancel"]);

const { t } = useI18n();

const form = ref({
  id: null,
  name: "",
  description: "",
  type: "income", // income | expense | both
  contactInfo: "",
  icon: "pi pi-users",
  color: "#03A9F4",
  isArchived: false,
});

const typeOptions = computed(() => [
  { label: t("source.types.income"), value: "income" },
  { label: t("source.types.expense"), value: "expense" },
  { label: t("source.types.both"), value: "both" },
]);

// props → form
watch(
  () => props.modelValue,
  (value) => {
    if (value) {
      form.value = { ...form.value, ...value };
    }
  },
  { immediate: true, deep: true }
);

function onSubmit() {
  emit("submit", { ...form.value });
}

function onCancel() {
  emit("cancel");
}
</script>
