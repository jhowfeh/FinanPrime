<script setup>
import { useAccountsStore } from '@/stores/accounts';
const accountsStore = useAccountsStore();
accountsStore.loadFromStorage();

import { useCategoriesStore } from '@/stores/categories';
const categoriesStore = useCategoriesStore();
categoriesStore.loadFromStorage();

import { usePaymentMethodsStore } from '@/stores/paymentMethods';
const paymentMethodsStore = usePaymentMethodsStore();
paymentMethodsStore.loadFromStorage();

import { useSourcesStore } from '@/stores/sources';
const sourcesStore = useSourcesStore();
sourcesStore.loadFromStorage();

import { useTagsStore } from '@/stores/tags';
const tagsStore = useTagsStore();
tagsStore.loadFromStorage();

import { useFinancialEntriesStore } from '@/stores/financialEntries';
const financialEntriesStore = useFinancialEntriesStore();
financialEntriesStore.loadFromStorage();

import { useBankMovementsStore } from '@/stores/bankMovements';
const bankMovimentsStore = useBankMovementsStore();
bankMovimentsStore.loadFromStorage();

import { useReconciliationsStore } from '@/stores/reconciliations';
const reconciliationsStore = useReconciliationsStore();
reconciliationsStore.loadFromStorage();
</script>

<template>
    <router-view />
</template>

<style scoped></style>
