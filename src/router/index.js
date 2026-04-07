import AppLayout from '@/layout/AppLayout.vue';
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            component: AppLayout,
            children: [
                {
                    path: '/',
                    name: 'dashboard',
                    component: () => import('@/views/Dashboard.vue')
                },
                {
                    path: '/registers',
                    name: 'registers.general',
                    component: () => import('@/views/pages/Registers.vue')
                },
                {
                    path: '/financialEntries',
                    name: 'financialEntries.general',
                    component: () => import('@/views/pages/FinancialEntries.vue')
                },
                {
                    path: '/bank-movements',
                    name: 'bank-movements',
                    component: () => import('@/views/pages/BankMovements.vue')
                },
                {
                    path: '/import/bank-movements',
                    name: 'import.bankmovements',
                    component: () => import('@/views/pages/importOFX.vue')
                },
                {
                    path: '/database',
                    name: 'database',
                    component: () => import('@/views/pages/Database.vue')
                },
                {
                    path: '/pages/empty',
                    name: 'empty',
                    component: () => import('@/views/pages/Empty.vue')
                },
            ]
        },
        {
            path: '/pages/notfound',
            name: 'notfound',
            component: () => import('@/views/pages/NotFound.vue')
        },

        {
            path: '/auth/login',
            name: 'login',
            component: () => import('@/views/pages/auth/Login.vue')
        },
        {
            path: '/auth/access',
            name: 'accessDenied',
            component: () => import('@/views/pages/auth/Access.vue')
        },
        {
            path: '/auth/error',
            name: 'error',
            component: () => import('@/views/pages/auth/Error.vue')
        },
        {
            path: '/:pathMatch(.*)*',
            redirect: '/pages/notfound'
        }
    ]
});

export default router;
