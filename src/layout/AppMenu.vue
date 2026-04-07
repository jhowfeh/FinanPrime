<script setup>
import { ref } from 'vue';

import AppMenuItem from './AppMenuItem.vue';

const model = ref([
    {
        label: 'Home',
        items: [{
            label: 'Dashboard',
            icon: 'pi pi-fw pi-home',
            to: '/' 
        }]
    },
    {
        label: 'Cadastros',
        items: [{
            label: 'Geral',
            icon: "fa-thin fa-box-arrow-down",
            to: {name: 'registers.general'} 
        },{
            label: 'Operações',
            icon: "fa-sharp fa-thin fa-money-from-bracket",
            to: {name: 'financialEntries.general'} 
        },{
            label: 'Movimento Bancário',
            icon: "fa-thin fa-building-columns",
            to: {name: 'bank-movements'} 
        }]
    },
    {
        label: 'Importações',
        items: [{
            label: 'Importar Extrato OFX',
            icon: "fa-sharp fa-thin fa-file-import",
            to: {name: 'import.bankmovements'} 
        }]
    },
    {
        label: 'Database',
        items: [{
            label: 'Importar/Exportar Banco de Dados',
            icon: "fa-sharp fa-thin fa-file-import",
            to: {name: 'database'} 
        }]
    }
]);
</script>

<template>
    <ul class="layout-menu">
        <template v-for="(item, i) in model" :key="item">
            <app-menu-item v-if="!item.separator" :item="item" :index="i"></app-menu-item>
            <li v-if="item.separator" class="menu-separator"></li>
        </template>
    </ul>
</template>

<style lang="scss" scoped></style>
