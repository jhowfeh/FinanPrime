<template>
  <div class="flex flex-col gap-4">
    <!-- HEADER -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">
          {{ t('paymentMethod.title') }}
        </h2>
        <p class="text-xs text-gray-500">
          {{ t('paymentMethod.list.subtitle') }}
        </p>
      </div>

      <div class="flex gap-2">
        <Button
          :icon="showArchived ? 'fa-sharp fa-thin fa-eye-low-vision' :  'fa-thin fa-eye'"
          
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
          @click="onCreate"
        />
      </div>
    </div>

    <!-- TABLE -->
    <DataTable
      :value="filteredMethods"
      dataKey="id"
      :sortField="'name'"
      :sortOrder="1"
      stripedRows
      removableSort
      size="small"
      class="text-sm"
    >

      <!-- NAME -->
      <Column field="name" :header="t('paymentMethod.fields.name')" sortable>
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span
              v-if="data.color"
              class="inline-block h-3 w-3 rounded-full"
              :style="{ backgroundColor: data.color }"
            />
            <i v-if="data.icon" :class="data.icon" class="text-xs" />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </Column>

      <!-- TYPE -->
      <Column field="type" :header="t('paymentMethod.fields.type')" sortable>
        <template #body="{ data }">
          <Tag :value="typeLabel(data.type)" />
        </template>
      </Column>

      <!-- PROVIDER -->
      <Column field="provider" :header="t('paymentMethod.fields.provider')" sortable>
        <template #body="{ data }">
          <span v-if="data.provider">{{ data.provider }}</span>
          <span v-else class="text-xs text-gray-400">
            {{ t('paymentMethod.list.noProvider') }}
          </span>
        </template>
      </Column>

      <Column :header="t('paymentMethod.fields.account')" sortable>
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <i
              v-if="accountName(data.accountId)"
              class="pi pi-building text-xs text-gray-400"
            />
            <span v-if="accountName(data.accountId)">
              {{ accountName(data.accountId) }}
            </span>
            <span v-else class="text-xs text-gray-400">
              —
            </span>
          </div>
        </template>
      </Column>

      <!-- LAST DIGITS -->
      <Column field="lastDigits" :header="t('paymentMethod.fields.lastDigits')" sortable>
        <template #body="{ data }">
          <span v-if="data.lastDigits">•••• {{ data.lastDigits }}</span>
          <span v-else class="text-xs text-gray-400">-</span>
        </template>
      </Column>

      <!-- BILLING / DUE DATE -->
      <Column :header="t('paymentMethod.list.billingDue')">
        <template #body="{ data }">
          <span v-if="data.type === 'credit_card'">
            {{ t('paymentMethod.list.billing') }}: {{ data.billingDay ?? '-' }}<br />
            {{ t('paymentMethod.list.due') }}: {{ data.dueDay ?? '-' }}
          </span>
          <span v-else class="text-xs text-gray-300">
            {{ t('paymentMethod.list.notApplicable') }}
          </span>
        </template>
      </Column>

      <!-- STATUS -->
      <Column :header="t('paymentMethod.list.status')" v-if="false">
        <template #body="{ data }">
          <Tag
            :value="data.isArchived ? t('paymentMethod.list.archived') : t('paymentMethod.list.active')"
            :severity="data.isArchived ? 'secondary' : 'success'"
          />
        </template>
      </Column>

      <!-- ACTIONS (EDIT + ARCHIVE / UNARCHIVE) -->
      <Column :header="t('paymentMethod.list.actions')" style="width: 150px">
        <template #body="{ data }">
          <div class="flex gap-2 justify-end">
            <Button
              icon="pi pi-pencil"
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
              v-else
              icon="pi pi-inbox"
              rounded
              severity="success"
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
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

import { usePaymentMethodsStore } from '@/stores/paymentMethods';
const store = usePaymentMethodsStore();

const showArchived = ref(false);

import { useAccountsStore } from '@/stores/accounts';
const accountsStore = useAccountsStore();

const accountMap = computed(() =>
  Object.fromEntries(
    accountsStore.accounts.map(a => [a.id, a.name])
  )
);

function accountName(accountId) {
  return accountMap.value[accountId] || null;
}

onMounted(() => {
  if (typeof store.loadFromStorage === 'function') {
    store.loadFromStorage();
  }
});

const methods = computed(() => store.paymentMethods || []);

const filteredMethods = computed(() => {
  if (showArchived.value) return methods.value;
  return methods.value.filter(m => !m.isArchived);
});

function typeLabel(type) {
  switch (type) {
    case 'pix': return t('paymentMethod.types.pix');
    case 'credit_card': return t('paymentMethod.types.creditCard');
    case 'debit_card': return t('paymentMethod.types.debitCard');
    case 'cash': return t('paymentMethod.types.cash');
    case 'bank_transfer': return t('paymentMethod.types.bankTransfer');
    case 'boleto': return t('paymentMethod.types.boleto');
    default: return t('paymentMethod.types.other');
  }
}

const emit = defineEmits(['create', 'edit', 'archive', 'unarchive']);

function onCreate()   { emit('create'); }
function onEdit(m)    { emit('edit', m); }

function onArchive(m) {
  if (confirm(t('paymentMethod.messages.confirmArchive'))) {
    emit('archive', m);
  }
}

function onUnarchive(m) {
  emit('unarchive', m);
}
</script>
