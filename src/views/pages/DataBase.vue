<template>
  <div class="card">
    <div class="flex flex-col gap-4">
      <div>
        <h2 class="text-lg font-semibold">Backup / Restauração</h2>
        <p class="text-xs text-gray-500">
          Exporta e importa dados do LocalStorage (JSON).
        </p>
      </div>

      <!-- CONFIG -->
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 md:col-span-4">
          <label class="block mb-1 text-sm font-medium">Modo de importação</label>
          <Dropdown
            v-model="importMode"
            :options="importModeOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione"
            fluid
          />
        </div>

        <div class="col-span-12 md:col-span-4 flex items-end">
          <div class="flex items-center gap-2">
            <Checkbox v-model="onlyFinanPrime" binary inputId="onlyFinanPrime" />
            <label for="onlyFinanPrime" class="text-sm">Somente chaves do FinanPrime</label>
          </div>
        </div>

        <div class="col-span-12 md:col-span-4 flex items-end justify-end gap-2">
          <Button
            icon="pi pi-download"
            label="Exportar JSON"
            @click="exportJson"
          />
          <Button
            icon="pi pi-trash"
            label="Limpar"
            severity="danger"
            outlined
            @click="confirmClear"
          />
        </div>
      </div>

      <!-- IMPORT -->
      <div class="grid grid-cols-12 gap-3 items-end">
        <div class="col-span-12 md:col-span-8">
          <label class="block mb-1 text-sm font-medium">Importar arquivo (.json)</label>
          <input
            type="file"
            accept="application/json,.json"
            class="block w-full text-sm"
            @change="onFileChange"
          />
        </div>

        <div class="col-span-12 md:col-span-4 flex justify-end gap-2">
          <Button
            icon="pi pi-upload"
            label="Importar"
            :disabled="!fileText"
            severity="success"
            @click="importJson"
          />
          <Button
            icon="pi pi-refresh"
            label="Recarregar"
            outlined
            @click="reload"
          />
        </div>
      </div>

      <!-- PREVIEW -->
      <div class="mt-2">
        <label class="block mb-1 text-sm font-medium">Pré-visualização</label>
        <Textarea v-model="fileText" rows="10" fluid />
        <p class="text-xs text-gray-500 mt-1">
          Dica: você pode colar o JSON direto aqui também.
        </p>
      </div>
    </div>

    <ConfirmDialog />
    <Toast />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';

const toast = useToast();
const confirm = useConfirm();

const PREFIX = 'finanprime-'; // ajuste para o seu padrão real

const onlyFinanPrime = ref(true);
const fileText = ref('');

const importMode = ref('replace');
const importModeOptions = [
  { label: 'Substituir (apaga e grava)', value: 'replace' },
  { label: 'Mesclar (mantém e sobrescreve conflitos)', value: 'merge' },
];

const keysToExport = computed(() => {
  const keys = Object.keys(localStorage);
  if (!onlyFinanPrime.value) return keys.sort();
  return keys.filter(k => k.startsWith(PREFIX)).sort();
});

function exportJson() {
  try {
    const data = {
      meta: {
        app: 'FinanPrime',
        exportedAt: new Date().toISOString(),
        onlyFinanPrime: onlyFinanPrime.value,
        prefix: PREFIX,
      },
      items: keysToExport.value.map((key) => ({
        key,
        value: localStorage.getItem(key),
      })),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `finanprime-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();

    URL.revokeObjectURL(url);

    toast.add({ severity: 'success', summary: 'Exportado', detail: 'Backup gerado com sucesso.', life: 2500 });
  } catch (e) {
    toast.add({ severity: 'error', summary: 'Erro', detail: String(e?.message ?? e), life: 4000 });
  }
}

function onFileChange(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    fileText.value = String(reader.result ?? '');
  };
  reader.readAsText(file);
}

function parseBackup(text) {
  const obj = JSON.parse(text);

  // Aceita 2 formatos:
  // 1) { meta, items: [{key,value}] }
  // 2) { "key": "value", ... } (raw)
  if (obj && Array.isArray(obj.items)) {
    return obj.items.map(i => ({ key: String(i.key), value: i.value == null ? null : String(i.value) }));
  }

  if (obj && typeof obj === 'object') {
    return Object.entries(obj).map(([key, value]) => ({
      key: String(key),
      value: value == null ? null : String(value),
    }));
  }

  throw new Error('Formato de backup inválido.');
}

function importJson() {
  try {
    const items = parseBackup(fileText.value);

    if (!items.length) {
      toast.add({ severity: 'warn', summary: 'Vazio', detail: 'O arquivo não tem itens para importar.', life: 3000 });
      return;
    }

    if (importMode.value === 'replace') {
      // apaga apenas as chaves alvo (se onlyFinanPrime) ou tudo (se false)
      if (onlyFinanPrime.value) {
        Object.keys(localStorage)
          .filter(k => k.startsWith(PREFIX))
          .forEach(k => localStorage.removeItem(k));
      } else {
        localStorage.clear();
      }
    }

    // grava
    for (const it of items) {
      if (onlyFinanPrime.value && !it.key.startsWith(PREFIX)) continue;
      if (it.value === null) localStorage.removeItem(it.key);
      else localStorage.setItem(it.key, it.value);
    }

    toast.add({
      severity: 'success',
      summary: 'Importado',
      detail: `Importação concluída (${items.length} itens lidos).`,
      life: 3000,
    });
  } catch (e) {
    toast.add({ severity: 'error', summary: 'Erro ao importar', detail: String(e?.message ?? e), life: 5000 });
  }
}

function confirmClear() {
  confirm.require({
    message: onlyFinanPrime.value
      ? `Isso vai apagar todas as chaves que começam com "${PREFIX}".`
      : 'Isso vai apagar TODO o LocalStorage do navegador.',
    header: 'Confirmar limpeza',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Apagar',
    rejectLabel: 'Cancelar',
    accept: () => {
      if (onlyFinanPrime.value) {
        Object.keys(localStorage)
          .filter(k => k.startsWith(PREFIX))
          .forEach(k => localStorage.removeItem(k));
      } else {
        localStorage.clear();
      }
      toast.add({ severity: 'success', summary: 'Limpo', detail: 'LocalStorage limpo.', life: 2500 });
    },
  });
}

function reload() {
  window.location.reload();
}
</script>
