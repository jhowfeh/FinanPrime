<script setup>
import ExpansesWidget from '@/components/dashboard/ExpansesWidget.vue';
import IncomeWidget from '@/components/dashboard/IncomeWidget.vue';
import StatsWidget from '@/components/dashboard/StatsWidget.vue';


</script>

<template>
    <div class="grid grid-cols-12 gap-8">
        <StatsWidget />

        <div class="col-span-12 xl:col-span-6">
            <IncomeWidget/>
        </div>

        <div class="col-span-12 xl:col-span-6">
            <ExpansesWidget/>
        </div>
    </div>
</template>
