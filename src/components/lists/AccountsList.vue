<template>
  <div class="flex flex-col gap-4">
    <!-- HEADER -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">
          {{ t('account.title') }}
        </h2>
        <p class="text-xs text-gray-500">
          {{ t('account.list.subtitle') }}
        </p>
      </div>

      <div class="flex gap-2">
        <Button
          :icon="showArchived ? 'pi pi-eye-slash' : 'pi pi-eye'"
          
          severity="secondary"
          size="small"
          rounded

          v-tooltip="showArchived
            ? t('account.list.hideArchived')
            : t('account.list.showArchived')"

          @click="showArchived = !showArchived"
        />

        <Button
          icon="fa-sharp fa-thin fa-hexagon-plus"
          severity="success"
          size="small"
          v-tooltip="t('account.list.new')"
          @click="onCreate"
        />
      </div>
    </div>

    <!-- TABLE -->
    <DataTable
      :value="filteredAccounts"
      dataKey="id"
      :sortField="'order'"
      :sortOrder="1"
      size="small"
      removableSort
      stripedRows
      class="text-sm"
    >
      <Column field="name" :header="t('account.fields.name')" sortable>
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span
              v-if="data.color"
              class="inline-block h-3 w-3 rounded-full"
              :style="{ backgroundColor: data.color }"
            />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </Column>

      <Column field="type" :header="t('account.fields.type')" sortable>
        <template #body="{ data }">
          <Tag :value="typeLabel(data.type)" />
        </template>
      </Column>

      <!-- ✅ INSTITUTION (institutionId -> label) -->
      <Column field="institutionId" :header="t('account.fields.institution')" sortable>
        <template #body="{ data }">
          <span>{{ institutionLabel(data.institutionId) }}</span>
        </template>
      </Column>

      <Column field="initialBalance" :header="t('account.fields.initialBalance')" sortable>
        <template #body="{ data }">
          {{ formatCurrency(data.initialBalance) }}
        </template>
      </Column>

      <Column field="order" :header="t('account.fields.order')" sortable />

      <Column :header="t('account.list.status')">
        <template #body="{ data }">
          <Tag
            :value="data.isArchived ? t('account.list.archived') : t('account.list.active')"
            :severity="data.isArchived ? 'secondary' : 'success'"
          />
        </template>
      </Column>

      <Column :header="t('account.list.actions')" style="width: 10rem;">
        <template #body="{ data }">
          <div class="flex justify-end gap-2">
            <Button
              icon="fa-sharp fa-thin fa-pen-to-square"
              rounded
              severity="info"
              size="small"
              @click="onEdit(data)"
            />
            <Button
              v-if="!data.isArchived"
              icon="fa-sharp fa-thin fa-box-archive"
              rounded
              severity="danger"
              size="small"
              @click="onArchive(data)"
            />
            <Button
              v-if="data.isArchived"
              icon="fa-sharp fa-thin fa-box-arrow-up"
              rounded
              severity="danger"
              size="small"
              @click="onUnarchive(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup>
import { INSTITUTIONS } from '@/data/institutions';
import { useAccountsStore } from '@/stores/accounts';
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const accountsStore = useAccountsStore();

const showArchived = ref(false);

onMounted(() => {
  if (typeof accountsStore.loadFromStorage === 'function') {
    accountsStore.loadFromStorage();
  }
});

const filteredAccounts = computed(() => {
  if (!accountsStore.accounts) return [];
  if (showArchived.value) return accountsStore.accounts;
  return accountsStore.activeAccounts;
});

function formatCurrency(value) {
  if (value == null) return '-';
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function typeLabel(type) {
  switch (type) {
    case 'checking':
      return t('account.types.checking');
    case 'savings':
      return t('account.types.savings');
    case 'wallet':
      return t('account.types.wallet');
    case 'credit_card':
      return t('account.types.creditCard');
    default:
      return t('account.types.other');
  }
}

function institutionLabel(institutionId) {
  if (!institutionId) return '—';
  const inst = INSTITUTIONS.find(i => i.id === institutionId);
  return inst?.name || '—';
}

// Eventos para o pai (onde você abre o modal com AccountForm)
const emit = defineEmits(['create', 'edit', 'archive', 'unarchive']);

function onCreate() {
  emit('create');
}
function onEdit(account) {
  emit('edit', account);
}
function onArchive(account) {
  if (confirm(t('account.messages.confirmArchive'))) {
    emit('archive', account);
  }
}
function onUnarchive(account) {
  if (confirm(t('account.messages.confirmUnarchive'))) {
    emit('unarchive', account);
  }
}
</script>
