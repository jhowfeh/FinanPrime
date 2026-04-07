<template>
  <div class="flex flex-col gap-4">
    <!-- HEADER -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">
          {{ title || t('financialEntry.title') }}
        </h2>
        <p class="text-xs text-gray-500">
          {{ subtitle || t('financialEntry.list.subtitle') }}
        </p>
      </div>

      <div class="flex flex-col md:flex-row gap-2 items-center">
        <InputGroup class="w-full md:w-[260px]">
          <InputGroupAddon>
            <i class="pi pi-search" />
          </InputGroupAddon>
          <InputText
            v-model="searchText"
            :placeholder="t('financialEntry.list.searchPlaceholder')"
          />
        </InputGroup>

        <Dropdown
          v-model="filterType"
          :options="typeFilterOptions"
          optionLabel="label"
          optionValue="value"
          class="w-full md:min-w-[150px]"
        />

        <Button
          severity="success"
          @click="onCreate"
          class="px-3 flex items-center justify-center"
        >
          <i class="fa-sharp fa-thin fa-hexagon-plus text-lg"></i>
        </Button>
      </div>
    </div>

    <!-- TABLE -->
    <DataTable
      :value="filteredEntries"
      dataKey="id"
      :sortField="'date'"
      :sortOrder="-1"
      removableSort
      stripedRows
      paginator
      :rows="rows"
      :rowsPerPageOptions="rowsPerPageOptions"
      size="small"
      class="text-sm"
      :loading="loading"
    >
      <!-- DATE -->
      <Column field="date" :header="t('financialEntry.fields.date')" sortable>
        <template #body="{ data }">
          <span v-if="data.date">{{ formatDate(data.date) }}</span>
          <span v-else>-</span>
        </template>
      </Column>

      <!-- DESCRIPTION -->
      <Column field="description" :header="t('financialEntry.fields.description')" sortable>
        <template #body="{ data }">
          <div class="flex flex-col">
            <span class="font-medium">
              {{ data.description || t('financialEntry.list.noDescription') }}
            </span>
            <small v-if="data.notes" class="text-xs text-gray-500">
              {{ data.notes }}
            </small>
          </div>
        </template>
      </Column>

      <!-- TYPE -->
      <Column field="type" :header="t('financialEntry.fields.type')" sortable>
        <template #body="{ data }">
          <Tag
            :value="typeLabel(data.type)"
            :severity="data.type === 'income' ? 'success' : 'danger'"
          />
        </template>
      </Column>

      <!-- VALUE -->
      <Column field="value" :header="t('financialEntry.fields.value')" sortable>
        <template #body="{ data }">
          <span :class="data.type === 'income' ? 'text-emerald-600' : 'text-red-500'">
            {{ formatCurrency(data.value) }}
          </span>
        </template>
      </Column>

      <!-- ACCOUNT -->
      <Column field="accountId" :header="t('financialEntry.fields.account')" sortable>
        <template #body="{ data }">
          <span v-if="accountName(data.accountId)">{{ accountName(data.accountId) }}</span>
          <span v-else class="text-xs text-gray-400">
            {{ t('financialEntry.list.noAccount') }}
          </span>
        </template>
      </Column>

      <!-- CATEGORY -->
      <Column field="categoryId" :header="t('financialEntry.fields.category')" sortable>
        <template #body="{ data }">
          <span v-if="categoryName(data.categoryId)">{{ categoryName(data.categoryId) }}</span>
          <span v-else class="text-xs text-gray-400">
            {{ t('financialEntry.list.noCategory') }}
          </span>
        </template>
      </Column>

      <!-- SOURCE -->
      <Column field="sourceId" :header="t('financialEntry.fields.source')" sortable>
        <template #body="{ data }">
          <span v-if="sourceName(data.sourceId)">{{ sourceName(data.sourceId) }}</span>
          <span v-else class="text-xs text-gray-400">
            {{ t('financialEntry.list.noSource') }}
          </span>
        </template>
      </Column>

      <!-- PAYMENT METHOD -->
      <Column field="paymentMethodId" :header="t('financialEntry.fields.paymentMethod')" sortable>
        <template #body="{ data }">
          <span v-if="paymentMethodName(data.paymentMethodId)">
            {{ paymentMethodName(data.paymentMethodId) }}
          </span>
          <span v-else class="text-xs text-gray-400">
            {{ t('financialEntry.list.noPaymentMethod') }}
          </span>
        </template>
      </Column>

      <!-- ACTIONS -->
      <Column :header="t('financialEntry.list.actions')" style="width: 190px">
        <template #body="{ data }">
          <div class="flex gap-2 justify-end">
            <Button
              v-if="!isReconciled(data)"
              icon="pi pi-link"
              rounded
              severity="secondary"
              size="small"
              @click="onReconcile(data)"
              v-tooltip.top="t('financialEntry.list.reconcile')"
            />

            <Button
              icon="pi pi-pencil"
              rounded
              severity="info"
              size="small"
              @click="onEdit(data)"
            />
            
            <Button
              v-if="!isReconciled(data)"
              icon="pi pi-trash"
              rounded
              severity="danger"
              size="small"
              @click="onDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },

  entries: { type: Array, default: () => [] },

  // pode passar arrays (mais simples)…
  accounts: { type: Array, default: () => [] },
  categories: { type: Array, default: () => [] },
  sources: { type: Array, default: () => [] },
  paymentMethods: { type: Array, default: () => [] },

  // UX
  loading: { type: Boolean, default: false },
  rows: { type: Number, default: 15 },
  rowsPerPageOptions: { type: Array, default: () => [15, 30, 60] },

  // locale/currency opcional
  locale: { type: String, default: 'pt-BR' },
  currency: { type: String, default: 'BRL' },
});

const emit = defineEmits(['create', 'edit', 'delete', 'reconcile']);

// UI state (continua “burro”: só UI)
const filterType = ref('all');
const searchText = ref('');

const typeFilterOptions = computed(() => [
  { label: t('financialEntry.list.filterTypeAll'), value: 'all' },
  { label: t('financialEntry.types.income'), value: 'income' },
  { label: t('financialEntry.types.expense'), value: 'expense' },
]);

function normalizeSearch(v) {
  return String(v ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function typeLabel(type) {
  return type === 'income'
    ? t('financialEntry.types.income')
    : t('financialEntry.types.expense');
}

function formatDate(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(props.locale);
}

function formatCurrency(value) {
  if (value == null) return '-';
  return Number(value).toLocaleString(props.locale, {
    style: 'currency',
    currency: props.currency,
  });
}

function isReconciled(m) {
  return Number(m.linkedCount || 0) > 0;
}

// lookups (sem store)
const accountMap = computed(() => new Map((props.accounts || []).map(a => [a.id, a.name])));
const categoryMap = computed(() => new Map((props.categories || []).map(c => [c.id, c.name])));
const sourceMap = computed(() => new Map((props.sources || []).map(s => [s.id, s.name])));
const paymentMethodMap = computed(() => new Map((props.paymentMethods || []).map(p => [p.id, p.name])));

function accountName(id) { return id ? (accountMap.value.get(id) || null) : null; }
function categoryName(id) { return id ? (categoryMap.value.get(id) || null) : null; }
function sourceName(id) { return id ? (sourceMap.value.get(id) || null) : null; }
function paymentMethodName(id) { return id ? (paymentMethodMap.value.get(id) || null) : null; }

function matchesSearch(entry, q) {
  if (!q) return true;

  const haystack = [
    entry.description,
    entry.notes,
    entry.type,
    entry.status,
    entry.date,
    accountName(entry.accountId),
    categoryName(entry.categoryId),
    sourceName(entry.sourceId),
    paymentMethodName(entry.paymentMethodId),
  ]
    .filter(Boolean)
    .map(normalizeSearch)
    .join(' | ');

  return haystack.includes(q);
}

const filteredEntries = computed(() => {
  const q = normalizeSearch(searchText.value);

  let list = props.entries || [];

  if (filterType.value !== 'all') {
    list = list.filter(e => e.type === filterType.value);
  }

  if (q) {
    list = list.filter(e => matchesSearch(e, q));
  }

  return list;
});

// emits
function onCreate() { emit('create'); }
function onEdit(entry) { emit('edit', entry); }
function onReconcile(entry) { emit('reconcile', entry); }
function onDelete(entry) {
  // confirmação fica aqui (UI). Se quiser, pode mover pro pai.
  if (confirm(t('financialEntry.messages.confirmDelete'))) {
    emit('delete', entry);
  }
}
</script>