<template>
  <div class="flex flex-col gap-4">
    <!-- HEADER + FILTERS -->
    <div class="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">{{ title }}</h2>
        <p v-if="subtitle" class="text-xs text-gray-500">{{ subtitle }}</p>
      </div>

      <div class="flex flex-col md:flex-row gap-2 md:items-center">
        <!-- Search -->
        <InputGroup>
          <InputGroupAddon>
            <i class="pi pi-search"></i>
          </InputGroupAddon>
          <InputText
            v-model="filters.search"
            :placeholder="t('bankMovements.filters.search')"
            fluid
          />
        </InputGroup>

        <!-- Status filter -->
        <Dropdown
          v-model="filters.status"
          :options="statusOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('bankMovements.filters.status')"
          fluid
        />

        <!-- Date range (opcional, simples) -->
        <Dropdown
          v-model="filters.period"
          :options="periodOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('bankMovements.filters.period')"
          fluid
        />
      </div>
    </div>

    <!-- TABLE -->
    <DataTable
      :value="filtered"
      dataKey="id"
      size="small"
      stripedRows
      removableSort
      :sortField="'postedAt'"
      :sortOrder="-1"
      class="text-sm"

      paginator 
      :rows="15" 
      :rowsPerPageOptions="[15, 30, 60]"
    >
      <Column field="postedAt" :header="t('bankMovements.columns.date')" sortable style="width: 9rem;">
        <template #body="{ data }">
          {{ formatDate(data.postedAt) }}
        </template>
      </Column>

      <Column 
        field="description" 
        :header="t('bankMovements.columns.description')" 
        sortable
        style="max-width: 420px; width: 420px;"
      >
        <template #body="{ data }">
          <div class="flex flex-col">
            <span
              class="font-medium line-clamp-2"
              v-tooltip="data.description"
            >
              {{ data.description || '—' }}
            </span>

            <small
              v-if="data.rawMemo && data.rawMemo !== data.description"
              class="text-xs text-gray-500 line-clamp-1"
              v-tooltip="data.rawMemo"
            >
              {{ data.rawMemo }}
            </small>

          </div>
        </template>
      </Column>

      <Column field="amount" :header="t('bankMovements.columns.amount')" sortable style="width: 10rem;">
        <template #body="{ data }">
          <span :class="amountClass(data.amount)">
            {{ formatCurrency(data.amount) }}
          </span>
        </template>
      </Column>

      <Column :header="t('bankMovements.columns.status')" style="width: 9rem;">
        <template #body="{ data }">
          <span v-if="data.linkedCount > 0" class="text-xs">
            {{ t('bankMovements.linked') }} ({{ data.linkedCount }})
          </span>
          <span v-else class="text-xs text-gray-400">
            {{ t('bankMovements.notLinked') }}
          </span>
        </template>
      </Column>

      <Column :header="t('bankMovements.columns.actions')" style="width: 14rem;">
        <template #body="{ data }">
          <div class="flex justify-end gap-2">
            <!-- Conciliar / Desconciliar -->
            <Button
              v-if="!isReconciled(data)"
              icon="pi pi-link"
              rounded
              size="small"
              severity="info"
              v-tooltip="t('bankMovements.actions.reconcile')"
              @click="emit('reconcile', data)"
            />
            <Button
              v-else
              icon="pi pi-times"
              rounded
              size="small"
              severity="secondary"
              v-tooltip="t('bankMovements.actions.unreconcile')"
              @click="emit('unreconcile', data)"
            />

            <!-- Criar financialEntry a partir do movimento -->
            <Button
              v-if="!isReconciled(data)"
              icon="pi pi-plus"
              rounded
              size="small"
              severity="success"
              v-tooltip="t('bankMovements.actions.createTransaction')"
              @click="emit('createTransaction', data)"
            />

            <!-- Remover (opcional) -->
            <Button
              v-if="!isReconciled(data)"
              icon="pi pi-trash"
              rounded
              size="small"
              severity="danger"
              v-tooltip="t('bankMovements.actions.delete')"
              @click="onDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup>
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },

  // lista já filtrada por accountId no pai (recomendado)
  movements: { type: Array, default: () => [] },

  // moeda/locale
  currency: { type: String, default: 'BRL' },
  locale: { type: String, default: 'pt-BR' },
});

const emit = defineEmits(['reconcile', 'unreconcile', 'createTransaction', 'delete']);

const filters = reactive({
  search: '',
  status: 'all', // all | pending | reconciled
  period: 'all', // all | 7 | 30 | 90
});

const statusOptions = computed(() => ([
  { label: t('bankMovements.filters.statusAll'), value: 'all' },
  { label: t('bankMovements.status.pending'), value: 'pending' },
  { label: t('bankMovements.status.reconciled'), value: 'reconciled' },
]));

const periodOptions = computed(() => ([
  { label: t('bankMovements.filters.periodAll'), value: 'all' },
  { label: t('bankMovements.filters.last7'), value: '7' },
  { label: t('bankMovements.filters.last30'), value: '30' },
  { label: t('bankMovements.filters.last90'), value: '90' },
]));

function formatCurrency(value) {
  const v = Number(value || 0);
  return v.toLocaleString(props.locale, {
    style: 'currency',
    currency: props.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(iso) {
  if (!iso) return '—';
  // iso: YYYY-MM-DD
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

function amountClass(value) {
  const v = Number(value || 0);
  if (v > 0) return 'text-green-600 font-medium';
  if (v < 0) return 'text-red-600 font-medium';
  return 'text-gray-700';
}

const filtered = computed(() => {
  const search = (filters.search || '').trim().toLowerCase();
  const now = new Date();
  const days = filters.period === 'all' ? null : Number(filters.period);

  const toMs = (d) => new Date(d + 'T00:00:00').getTime();
  const minMs = days ? (now.getTime() - days * 86400000) : null;

  return (props.movements || [])
    .filter(m => {
      if (filters.status === 'pending') return !m.reconciled;
      if (filters.status === 'reconciled') return !!m.reconciled;
      return true;
    })
    .filter(m => {
      if (!days || !m.postedAt) return true;
      return toMs(m.postedAt) >= minMs;
    })
    .filter(m => {
      if (!search) return true;
      const hay = `${m.description || ''} ${m.rawMemo || ''}`.toLowerCase();
      return hay.includes(search);
    });
});

function onDelete(movement) {
  if (confirm(t('bankMovements.confirmDelete'))) {
    emit('delete', movement);
  }
}

function isReconciled(m) {
  return Number(m.linkedCount || 0) > 0;
}
</script>
