<template>
  <div class="flex flex-col gap-4">
    <!-- HEADER -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold">
          {{ t('category.title') }}
        </h2>
        <p class="text-xs text-gray-500">
          {{ t('category.list.subtitle') }}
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
      :value="filteredCategories"
      dataKey="id"
      :sortField="'name'"
      :sortOrder="1"
      stripedRows
      removableSort
      size="small"
      class="text-sm"
    >
      <!-- NAME -->
      <Column field="name" :header="t('category.fields.name')" sortable>
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span
              v-if="data.color"
              class="inline-block h-3 w-3 rounded-full"
              :style="{ backgroundColor: data.color }"
            />
            <i v-if="data.icon" :class="['pi', data.icon.replace('pi ', '')]" />
            <span class="font-medium">{{ data.name }}</span>
          </div>
        </template>
      </Column>

      <!-- TYPE -->
      <Column field="type" :header="t('category.fields.type')" sortable>
        <template #body="{ data }">
          <Tag :value="typeLabel(data.type)" />
        </template>
      </Column>

      <!-- PARENT CATEGORY -->
      <Column field="parentId" :header="t('category.fields.parent')" sortable>
        <template #body="{ data }">
          <span v-if="parentName(data.parentId)">
            {{ parentName(data.parentId) }}
          </span>
          <span v-else class="text-xs text-gray-400">
            {{ t('category.fields.noParent') }}
          </span>
        </template>
      </Column>

      <!-- BUDGET LIMIT -->
      <Column field="budgetLimit" :header="t('category.fields.budgetLimit')" sortable>
        <template #body="{ data }">
          <span v-if="data.budgetLimit != null">
            {{ formatCurrency(data.budgetLimit) }}
          </span>
          <span v-else class="text-xs text-gray-400">-</span>
        </template>
      </Column>

      <!-- FIXED -->
      <Column field="isFixed" :header="t('category.fields.isFixed')" sortable>
        <template #body="{ data }">
          <Tag
            :value="data.isFixed ? t('category.list.fixed') : t('category.list.variable')"
            :severity="data.isFixed ? 'info' : 'secondary'"
          />
        </template>
      </Column>

      <!-- STATUS -->
      <Column :header="t('category.list.status')">
        <template #body="{ data }">
          <Tag
            :value="data.isArchived ? t('category.list.archived') : t('category.list.active')"
            :severity="data.isArchived ? 'secondary' : 'success'"
          />
        </template>
      </Column>

      <!-- ACTIONS (SEM DELETE) -->
      <Column :header="t('category.list.actions')" style="width: 150px">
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
import { useCategoriesStore } from '@/stores/categories';

const { t } = useI18n();
const categoriesStore = useCategoriesStore();

const showArchived = ref(false);

onMounted(() => {
  if (typeof categoriesStore.loadFromStorage === 'function') {
    categoriesStore.loadFromStorage();
  }
});

const categories = computed(() => categoriesStore.categories || []);

const filteredCategories = computed(() => {
  if (showArchived.value) return categories.value;
  return categories.value.filter(c => !c.isArchived);
});

function typeLabel(type) {
  switch (type) {
    case 'income':
      return t('category.types.income');
    case 'expense':
      return t('category.types.expense');
    case 'both':
    default:
      return t('category.types.both');
  }
}

function parentName(parentId) {
  if (!parentId) return null;
  const parent = categories.value.find(c => c.id === parentId);
  return parent ? parent.name : null;
}

function formatCurrency(value) {
  if (value == null) return '-';
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

// eventos para o pai (não há delete)
const emit = defineEmits(['create', 'edit', 'archive', 'unarchive']);

function onCreate() {
  emit('create');
}

function onEdit(category) {
  emit('edit', category);
}

function onArchive(category) {
  if (confirm(t('category.messages.confirmArchive'))) {
    emit('archive', category);
  }
}

function onUnarchive(category) {
  emit('unarchive', category);
}
</script>
