<template>
  <div class="flex flex-col gap-4">
    <!-- HEADER -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">
          {{ t('source.title') }}
        </h2>
        <p class="text-xs text-gray-500">
          {{ t('source.list.subtitle') }}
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
      :value="filteredSources"
      dataKey="id"
      :sortField="'name'"
      :sortOrder="1"
      size="small"
      removableSort
      stripedRows
      class="text-sm"
    >
      <!-- NAME -->
      <Column field="name" :header="t('source.fields.name')" sortable>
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

      <!-- TYPE -->
      <Column field="type" :header="t('source.fields.type')" sortable>
        <template #body="{ data }">
          <Tag :value="typeLabel(data.type)" />
        </template>
      </Column>

      <!-- CONTACT INFO -->
      <Column field="contactInfo" :header="t('source.fields.contactInfo')" sortable>
        <template #body="{ data }">
          <span v-if="data.contactInfo && data.contactInfo.trim() !== ''">
            {{ data.contactInfo }}
          </span>
          <span v-else class="text-xs text-gray-400">
            {{ t('source.list.noContactInfo') }}
          </span>
        </template>
      </Column>

      <!-- CREATED AT -->
      <Column field="createdAt" :header="t('source.list.createdAt')" sortable>
        <template #body="{ data }">
          <span v-if="data.createdAt">
            {{ formatDate(data.createdAt) }}
          </span>
          <span v-else>-</span>
        </template>
      </Column>

      <!-- STATUS -->
      <Column :header="t('source.list.status')">
        <template #body="{ data }">
          <Tag
            :value="data.isArchived ? t('source.list.archived') : t('source.list.active')"
            :severity="data.isArchived ? 'secondary' : 'success'"
          />
        </template>
      </Column>

      <!-- ACTIONS -->
      <Column :header="t('source.list.actions')" style="width: 140px">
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
import { useSourcesStore } from '@/stores/sources';
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const sourcesStore = useSourcesStore();

const showArchived = ref(false);

onMounted(() => {
  if (typeof sourcesStore.loadFromStorage === 'function') {
    sourcesStore.loadFromStorage();
  }
});

// pega direto do store
const sources = computed(() => sourcesStore.sources || []);

const filteredSources = computed(() => {
  if (showArchived.value) return sources.value;
  return sources.value.filter(s => !s.isArchived);
});

function typeLabel(type) {
  switch (type) {
    case 'income':
      return t('source.types.income');
    case 'expense':
      return t('source.types.expense');
    case 'both':
    default:
      return t('source.types.both');
  }
}

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('pt-BR');
}

// eventos pro componente pai abrir modal etc.
const emit = defineEmits(['create', 'edit', 'archive', 'unarchive']);

function onCreate() {
  emit('create');
}

function onEdit(source) {
  emit('edit', source);
}

function onArchive(source) {
  if (confirm(t('source.messages.confirmArchive'))) {
    emit('archive', source);
  }
}

function onUnarchive(source) {
  if (confirm(t('source.messages.confirmUnarchive'))) {
    emit('unarchive', source);
  }
}
</script>
