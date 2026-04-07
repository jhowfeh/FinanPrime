import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { createI18n } from 'vue-i18n';

import App from './App.vue';
import router from './router';

import Aura from '@primeuix/themes/aura';
import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';

import '@/assets/fontawesome/css/all.css';
import '@/assets/jayicon/style.css';
import '@/assets/styles.scss';
import '@/assets/tailwind.css';

import en from './locales/en/index.ts';
import ptBR from './locales/pt-BR/index.ts';

const pinia = createPinia()
const app = createApp(App);

const browserLang = navigator.language || navigator.languages[0] || 'en';
const defaultLocale =
  localStorage.getItem('locale') ||
  (browserLang.startsWith('pt') ? 'pt-BR' : 'en');

const i18n = createI18n({
  legacy: false, // importante no Vue 3 + <script setup>
  locale: defaultLocale,
  fallbackLocale: 'en',
  messages: {
    en,
    'pt-BR': ptBR,
  },
});

app.use(pinia)
app.use(router);
app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            darkModeSelector: '.app-dark'
        }
    }
});
app.use(ToastService);
app.use(i18n);
app.use(ConfirmationService);

app.mount('#app');
