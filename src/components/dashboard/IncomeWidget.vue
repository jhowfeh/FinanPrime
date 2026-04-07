<script setup>
import { onMounted, ref } from 'vue';

const products = ref(null);
const addNewTransactionVisible = ref(false);

function formatCurrency(value) {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

onMounted(() => {
    products.value = Array.from({ length: 30 }, () => ({
        name: crypto.randomUUID().replace(/-/g, '').slice(0, 32),
        price: parseFloat((Math.random() * 1000).toFixed(2)),
    }));
    // products.value = [];
});
</script>

<template>
    <div class="card">
        <div class="font-semibold text-xl mb-4">Receitas</div>
        <DataTable 
            :value="products" 
            :rows="20" 
            :paginator="true" 
            responsiveLayout="scroll"
        >
            <Column 
                field="name" 
                header="Name" 
                :sortable="true" 
                style="width: 35%"
            ></Column>
            <Column 
                field="price" 
                header="Price" 
                :sortable="true" 
                style="width: 35%"
            >
                <template #body="slotProps">
                    {{ formatCurrency(slotProps.data.price) }}
                </template>
            </Column>
            <Column 
                style="width: 15%" 
                header="View"
            >
                <template #body>
                    <Button 
                        icon="pi pi-search" 
                        type="button" 
                        class="p-button-text"
                    ></Button>
                </template>
            </Column>
        </DataTable>
    </div>
</template>
