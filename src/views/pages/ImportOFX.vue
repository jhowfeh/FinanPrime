<template>
  <div class="card">
    <!-- Se seu app já tem <Toast /> global no AppLayout, pode remover daqui -->
    <Toast />

    <h3 class="mb-3">{{ t('bankImport.title') }}</h3>

    <OfxImportForm
      :accounts="accountsForOfx"
      @submit="onImport"
      @cancel="onCancel"
    />

    <!-- LOG -->
    <div v-if="log.lines.length" class="mt-4">
      <div class="font-medium mb-2">Log</div>
      <div class="text-sm bg-surface-50 dark:bg-surface-900 p-3 rounded-md border border-surface-200 dark:border-surface-700">
        <div v-for="(line, i) in log.lines" :key="i" class="leading-6">
          • {{ line }}
        </div>
      </div>
    </div>

    <!-- RESUMO -->
    <div v-if="summary" class="mt-4">
      <div class="font-medium mb-2">Resumo</div>

      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 md:col-span-4">
          <div class="p-3 rounded-md border border-surface-200 dark:border-surface-700">
            <div class="text-xs text-gray-500">Período</div>
            <div class="text-sm">
              {{ summary.periodStart || '—' }} → {{ summary.periodEnd || '—' }}
            </div>
          </div>
        </div>

        <div class="col-span-12 md:col-span-4">
          <div class="p-3 rounded-md border border-surface-200 dark:border-surface-700">
            <div class="text-xs text-gray-500">Totais</div>
            <div class="text-sm">
              Total: <b>{{ summary.total }}</b><br />
              Créditos: <b>{{ summary.credits }}</b> | Débitos: <b>{{ summary.debits }}</b>
            </div>
          </div>
        </div>

        <div class="col-span-12 md:col-span-4">
          <div class="p-3 rounded-md border border-surface-200 dark:border-surface-700">
            <div class="text-xs text-gray-500">Resultado da importação</div>
            <div class="text-sm">
              Inseridos: <b>{{ summary.inserted }}</b><br />
              Atualizados: <b>{{ summary.updated }}</b> | Ignorados: <b>{{ summary.skipped }}</b>
            </div>
          </div>
        </div>
      </div>
    </div>

    <small v-if="accountsForOfx.length === 0" class="block mt-4 text-xs text-gray-500">
      Nenhuma conta disponível para importação OFX (a instituição precisa ter OFX habilitado).
    </small>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import Toast from 'primevue/toast';
import { useToast } from 'primevue/usetoast';

import { useAccountsStore } from '@/stores/accounts';
import { useBankMovementsStore } from '@/stores/bankMovements';

import { INSTITUTIONS } from '@/data/institutions';
import OfxImportForm from '@/components/forms/OfxImportForm.vue';
import { importOfxToMovements } from '@/services/bankMovements/importOfx';
import { generateUUID } from '@/utils/uuid';

const { t } = useI18n();
const toast = useToast();

const accountsStore = useAccountsStore();
const bankMovementsStore = useBankMovementsStore();

const accountsForOfx = computed(() => {
  const active = accountsStore.activeAccounts || [];
  return active.filter(acc => {
    const inst = INSTITUTIONS.find(i => i.id === acc.institutionId);
    return !!inst?.ofx?.enabled;
  });
});

const log = reactive({
  lines: [],
  clear() { this.lines = []; },
  push(msg) { this.lines.push(msg); }
});

const summary = ref(null);

function onCancel() {
  // opcional: limpar log/summary
  // log.clear();
  // summary.value = null;
}

function computeSummary({ movements, statement, result }) {
  const dates = movements.map(m => m.postedAt).filter(Boolean).sort();
  const periodStart = statement?.periodStart || dates[0] || null;
  const periodEnd = statement?.periodEnd || dates[dates.length - 1] || null;

  let credits = 0;
  let debits = 0;

  for (const m of movements) {
    const amt = Number(m.amount || 0);
    if (amt >= 0) credits++;
    else debits++;
  }

  return {
    periodStart,
    periodEnd,
    total: movements.length,
    credits,
    debits,
    inserted: result?.inserted ?? 0,
    updated: result?.updated ?? 0,
    skipped: result?.skipped ?? 0,
  };
}

async function onImport({ accountId, file }) {
  summary.value = null;
  log.clear();

  if (!accountId) {
    toast.add({ severity: 'warn', summary: 'Atenção', detail: t('bankImport.messages.noAccount'), life: 3500 });
    return;
  }
  if (!file) {
    toast.add({ severity: 'warn', summary: 'Atenção', detail: t('bankImport.messages.noFile'), life: 3500 });
    return;
  }
  if (!String(file.name || '').toLowerCase().endsWith('.ofx')) {
    toast.add({ severity: 'warn', summary: 'Atenção', detail: t('bankImport.messages.invalidFile'), life: 3500 });
    return;
  }

  const account = accountsStore.getById(accountId);
  if (!account) {
    toast.add({ severity: 'error', summary: 'Erro', detail: 'Conta não encontrada.', life: 4000 });
    return;
  }

  try {
    const importId = generateUUID();

    log.push(`Iniciando importação: ${file.name}`);
    log.push(`Conta: ${account.name}`);

    const { statement, movements } = await importOfxToMovements({
      file,
      accountId,
      institutionId: account.institutionId,
      importId,
    });

    log.push(`Arquivo parseado: ${movements.length} movimentos encontrados.`);

    // salva no store (anti-duplicação via uniqueKey)
    const result = bankMovementsStore.upsertMany(movements, {
      accountId,
      institutionId: account.institutionId,
      importId,
      externalType: 'ofx',
    });

    log.push(`Inseridos: ${result.inserted}, Atualizados: ${result.updated}, Ignorados: ${result.skipped}.`);

    summary.value = computeSummary({ movements, statement, result });

    toast.add({
      severity: 'success',
      summary: 'OK',
      detail: t('bankImport.messages.success'),
      life: 3500
    });
  } catch (e) {
    console.error(e);
    log.push(`Erro: ${e?.message || String(e)}`);

    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: t('bankImport.messages.error'),
      life: 4500
    });
  }
}
</script>
