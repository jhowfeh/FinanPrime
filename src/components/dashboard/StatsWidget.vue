<template>
    <SummaryCard
        v-for="card in cards"
        :key="card.id"
        v-bind="card"
    />
</template>

<script setup>
import SummaryCard from '@/components/dashboard/SummaryCard.vue';

const cards = [
  {
    id: 'orders',
    title: 'Orders',
    value: 152,
    highlightText: '24 new',
    subtitle: 'since last visit',
    icon: 'pi pi-shopping-cart',
    iconBgClass: 'bg-blue-100 dark:bg-blue-400/10',
    iconColorClass: 'text-blue-500'
  },
  {
    id: 'revenue',
    title: 'Revenue',
    value: '$2.100',
    highlightText: '%52+',
    subtitle: 'since last week',
    icon: 'pi pi-dollar',
    iconBgClass: 'bg-orange-100 dark:bg-orange-400/10',
    iconColorClass: 'text-orange-500'
  },
  {
    id: 'customers',
    title: 'Customers',
    value: 28441,
    highlightText: '520',
    subtitle: 'newly registered',
    icon: 'pi pi-users',
    iconBgClass: 'bg-cyan-100 dark:bg-cyan-400/10',
    iconColorClass: 'text-cyan-500'
  },
  {
    id: 'comments',
    title: 'Comments',
    value: '152 Unread',
    highlightText: '85',
    subtitle: 'responded',
    icon: 'pi pi-comment',
    iconBgClass: 'bg-purple-100 dark:bg-purple-400/10',
    iconColorClass: 'text-purple-500'
  }
];
</script>
