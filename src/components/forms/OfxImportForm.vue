<template>
  <form @submit.prevent="onSubmit" class="grid grid-cols-12 gap-4">
    <!-- ACCOUNT -->
    <div class="col-span-12 md:col-span-6">
      <label for="accountId" class="block mb-1 text-sm font-medium">
        {{ t('bankImport.fields.account') }}
      </label>
      <Dropdown
        id="accountId"
        v-model="form.accountId"
        :options="accountOptions"
        optionLabel="label"
        optionValue="value"
        :placeholder="t('common.select')"
        filter
        fluid
      />
      <small class="text-xs text-gray-500">
        {{ t('bankImport.hints.account') }}
      </small>
    </div>

    <!-- FILE -->
    <div class="col-span-12 md:col-span-6">
      <label for="ofxFile" class="block mb-1 text-sm font-medium">
        {{ t('bankImport.fields.file') }}
      </label>

      <input
        id="ofxFile"
        ref="fileInput"
        type="file"
        accept=".ofx,application/x-ofx,text/ofx,text/plain"
        class="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-2 file:text-sm file:font-medium"
        @change="onFileChange"
      />

      <div class="mt-2 text-xs text-gray-600" v-if="fileMeta">
        <div class="flex items-center justify-between gap-2">
          <span class="truncate">{{ fileMeta.name }}</span>
          <span class="whitespace-nowrap">{{ fileMeta.sizeLabel }}</span>
        </div>
      </div>

      <small class="text-xs text-gray-500">
        {{ t('bankImport.hints.file') }}
      </small>
    </div>

    <!-- ACTIONS -->
    <div class="col-span-12 flex justify-end gap-2 mt-2">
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
        :label="t('bankImport.actions.import')"
        icon="pi pi-upload"
        :disabled="!canSubmit"
      />
    </div>
  </form>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps({
  accounts: { // o pai passa accountsStore.activeAccounts por exemplo
    type: Array,
    default: () => [],
  },
  modelValue: { // opcional: para abrir já com conta selecionada
    type: Object,
    default: () => ({}),
  }
});

const emit = defineEmits(['submit', 'cancel', 'update:modelValue']);

const fileInput = ref(null);

const form = reactive({
  accountId: null,
  file: null,
});

watch(
  () => props.modelValue,
  (v) => {
    if (!v) return;
    if (v.accountId !== undefined) form.accountId = v.accountId ?? null;
  },
  { deep: true, immediate: true }
);

const accountOptions = computed(() =>
  (props.accounts || []).map(a => ({
    label: a.name,
    value: a.id,
  }))
);

const canSubmit = computed(() => !!form.accountId && !!form.file);

const fileMeta = computed(() => {
  if (!form.file) return null;
  const size = form.file.size ?? 0;
  const sizeLabel =
    size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.ceil(size / 1024)} KB`;
  return { name: form.file.name, sizeLabel };
});

function onFileChange(e) {
  const f = e.target.files?.[0] || null;
  form.file = f;

  emit('update:modelValue', { ...(props.modelValue || {}), accountId: form.accountId });
}

function onSubmit() {
  emit('submit', {
    accountId: form.accountId,
    file: form.file, // o pai faz o parse (service) e salva no store
  });
}

function onCancel() {
  // limpa arquivo localmente
  form.file = null;
  if (fileInput.value) fileInput.value.value = '';
  emit('cancel');
}
</script>
