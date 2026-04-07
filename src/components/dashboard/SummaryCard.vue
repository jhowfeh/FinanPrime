<template>
  <div :class="['col-span-12 lg:col-span-6 xl:col-span-3', colsClass]">
    <div class="card mb-0">
      <div class="flex justify-between mb-4">
        <div>
          <span class="block text-muted-color font-medium mb-4">
            {{ title }}
          </span>
          <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">
            {{ value }}
          </div>
        </div>

        <div
          class="flex items-center justify-center rounded-border"
          :class="iconBgClass"
          style="width: 2.5rem; height: 2.5rem"
        >
          <i :class="[icon, iconColorClass, 'text-xl!']"></i>
        </div>
      </div>

      <span class="text-primary font-medium">
        {{ highlightText }}
      </span>
      <span class="text-muted-color">
        {{ subtitle }}
      </span>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: { type: String, required: true },
  value: { type: [String, Number], required: true },

  highlightText: { type: String, default: '' }, // ex: '24 new'
  subtitle: { type: String, default: '' },      // ex: 'since last visit'

  icon: { type: String, required: true },        // ex: 'pi pi-shopping-cart'
  iconBgClass: { type: String, default: '' },    // ex: 'bg-blue-100 dark:bg-blue-400/10'
  iconColorClass: { type: String, default: '' }, // ex: 'text-blue-500'

  // caso queira customizar colunas em algum lugar
  colsClass: { type: String, default: '' }
});
</script>
