<script setup>
import { computed, ref } from 'vue';

import { useI18n } from 'vue-i18n';
const { t } = useI18n();

import { useToast } from 'primevue/usetoast';
const toast = useToast();

/**********************************
 * Category Logic
 **********************************/
import CategoryForm from '@/components/forms/CategoryForm.vue';
import CategoriesList from '@/components/lists/CategoriesList.vue';
import { getCategoryTypeOptions } from '@/data/categoryTypeOptions';

import { useCategoriesStore } from '@/stores/categories';
const categoriesStore = useCategoriesStore();

const typeCategoryOptions = computed(() => getCategoryTypeOptions(t));
const parentCategory = computed(() => categoriesStore.categories.map(c => ({
    label: c.name,
    value: c.id
})));
const addNewCategoryVisible = ref(false);
const categoryFormModel = ref({});

const onAddCategory = () => {
    categoryFormModel.value = {}; // form vazio (create)
    addNewCategoryVisible.value = true;
};

const onSavedCategory = (category) => {
    if (category.id) {
        // EDITAR
        if (categoriesStore.updateCategory(category.id, category) !== undefined) {
            addNewCategoryVisible.value = false;
            categoriesStore.saveToStorage();
            toast.add({
                severity: 'success',
                summary: t('common.success'),
                detail: t('category.messages.updatedSuccess'),
                life: 3000
            });
        } else {
            toast.add({
                severity: 'error',
                summary: t('common.error'),
                detail: t('category.messages.updatedError'),
                life: 3000
            });
        }

    } else {
        // CRIAR NOVA
        if (categoriesStore.createCategory(category) !== undefined) {
            addNewCategoryVisible.value = false;
            categoriesStore.saveToStorage();
            toast.add({
                severity: 'success',
                summary: t('common.success'),
                detail: t('category.messages.createdSuccess'),
                life: 3000
            });
        } else {
            toast.add({
                severity: 'error',
                summary: t('common.error'),
                detail: t('category.messages.createdError'),
                life: 3000
            });
        }
    }
};

const onCancelCategory = () => {
    addNewCategoryVisible.value = false;
};

const onEditCategory = (category) => {
    categoryFormModel.value = { ...category };
    addNewCategoryVisible.value = true;
};

const onArchiveCategory = (category) => {
    if (categoriesStore.archiveCategory(category.id) !== undefined) {
        categoriesStore.saveToStorage();
        toast.add({
            severity: 'success',
            summary: t('common.success'),
            detail: t('category.messages.archivedSuccess'),
            life: 3000
        });
    } else {
        toast.add({
            severity: 'error',
            summary: t('common.error'),
            detail: t('category.messages.archivedError'),
            life: 3000
        });
    }
};

const onUnarchiveCategory = (category) => {
    if (categoriesStore.unarchiveCategory(category.id) !== undefined) {
        categoriesStore.saveToStorage();
        toast.add({
            severity: 'success',
            summary: t('common.success'),
            detail: t('category.messages.unarchivedSuccess'),
            life: 3000
        });
    } else {
        toast.add({
            severity: 'error',
            summary: t('common.error'),
            detail: t('category.messages.unarchivedError'),
            life: 3000
        });
    }
};

/**********************************
 * Payment Method Logic
 **********************************/
import PaymentMethodForm from '@/components/forms/PaymentMethodForm.vue';
import PaymentMethodsList from '@/components/lists/PaymentMethodsList.vue';

import { usePaymentMethodsStore } from '@/stores/paymentMethods';
const paymentMethodsStore = usePaymentMethodsStore();

const addNewPaymentMethodVisible = ref(false);
const paymentMethodFormModel = ref({});

const preferredAccountOption = computed(() =>
  (accountsStore.activeAccounts || []).map(a => ({
    label: a.name,
    value: a.id,
  }))
);

const onAddPaymentMethod = () => {
    paymentMethodFormModel.value = {}; // cria novo método
    addNewPaymentMethodVisible.value = true;
};

const onSavedPaymentMethod = (paymentMethod) => {
    console.log(paymentMethod);
    if (paymentMethod.id) {
        // EDITAR
        if (paymentMethodsStore.updatePaymentMethod(paymentMethod.id, paymentMethod) !== undefined) {
            addNewPaymentMethodVisible.value = false;
            paymentMethodsStore.saveToStorage();
            toast.add({
                severity: 'success',
                summary: t('common.success'),
                detail: t('paymentMethod.messages.updatedSuccess'),
                life: 3000
            });
        } else {
            toast.add({
                severity: 'error',
                summary: t('common.error'),
                detail: t('paymentMethod.messages.updatedError'),
                life: 3000
            });
        }

    } else {
        // CRIAR NOVO
        if (paymentMethodsStore.createPaymentMethod(paymentMethod) !== undefined) {
            addNewPaymentMethodVisible.value = false;
            paymentMethodsStore.saveToStorage();
            toast.add({
                severity: 'success',
                summary: t('common.success'),
                detail: t('paymentMethod.messages.createdSuccess'),
                life: 3000
            });
        } else {
            toast.add({
                severity: 'error',
                summary: t('common.error'),
                detail: t('paymentMethod.messages.createdError'),
                life: 3000
            });
        }
    }
};

const onCancelPaymentMethod = () => {
    addNewPaymentMethodVisible.value = false;
};

const onEditPaymentMethod = (paymentMethod) => {
    paymentMethodFormModel.value = { ...paymentMethod };
    addNewPaymentMethodVisible.value = true;
};

const onArchivePaymentMethod = (paymentMethod) => {
    if (paymentMethodsStore.archivePaymentMethod(paymentMethod.id) !== undefined) {
        paymentMethodsStore.saveToStorage();
        toast.add({
            severity: 'success',
            summary: t('common.success'),
            detail: t('paymentMethod.messages.archivedSuccess'),
            life: 3000
        });
    } else {
        toast.add({
            severity: 'error',
            summary: 'Erro',
            detail: t('paymentMethod.messages.archivedError'),
            life: 3000
        });
    }
};

const onUnarchivePaymentMethod = (paymentMethod) => {
    if (paymentMethodsStore.unarchivePaymentMethod(paymentMethod.id) !== undefined) {
        paymentMethodsStore.saveToStorage();
        toast.add({
            severity: 'success',
            summary: t('common.success'),
            detail: t('paymentMethod.messages.unarchivedSuccess'),
            life: 3000
        });
    } else {
        toast.add({
            severity: 'error',
            summary: t('common.error'),
            detail: t('paymentMethod.messages.unarchivedError'),
            life: 3000
        });
    }
};

/**********************************
 * Source Logic
 **********************************/
import SourceForm from '@/components/forms/SourceForm.vue';
import SourcesList from '@/components/lists/SourcesList.vue';

import { useSourcesStore } from '@/stores/sources';
const sourcesStore = useSourcesStore();

const addNewSourceVisible = ref(false);
const sourceFormModel = ref({});

const onAddNewSource = () => {
  sourceFormModel.value = {}; // form vazio (create)
  addNewSourceVisible.value = true;
};

const onSavedSource = (source) => {
    if (source.id) {
        // EDITAR
        if (sourcesStore.updateSource(source.id, source) !== undefined) {
        addNewSourceVisible.value = false;
        sourcesStore.saveToStorage();
        toast.add({
            severity: 'success',
            summary: t('common.success'),
            detail: t('source.messages.updatedSuccess'),
            life: 3000,
        });
        } else {
        toast.add({
            severity: 'error',
            summary: t('common.error'),
            detail: t('source.messages.updatedError'),
            life: 3000,
        });
        }
    } else {
        // CRIAR NOVA
        if (sourcesStore.createSource(source) !== undefined) {
        addNewSourceVisible.value = false;
        sourcesStore.saveToStorage();
        toast.add({
            severity: 'success',
            summary: t('common.success'),
            detail: t('source.messages.createdSuccess'),
            life: 3000,
        });
        } else {
        toast.add({
            severity: 'error',
            summary: t('common.error'),
            detail: t('source.messages.createdError'),
            life: 3000,
        });
        }
  }
};

const onCancelSource = () => {
  addNewSourceVisible.value = false;
};

const onEditSource = (source) => {
  sourceFormModel.value = { ...source };
  addNewSourceVisible.value = true;
};

const onArchiveSource = (source) => {
  if (sourcesStore.archiveSource(source.id) !== undefined) {
    sourcesStore.saveToStorage();
    toast.add({
      severity: 'success',
      summary: t('common.success'),
      detail: t('source.messages.archivedSuccess'),
      life: 3000,
    });
  } else {
    toast.add({
      severity: 'error',
      summary: t('common.error'),
      detail: t('source.messages.archivedError'),
      life: 3000,
    });
  }
};

const onUnarchiveSource = (source) => {
  if (sourcesStore.unarchiveSource(source.id) !== undefined) {
    sourcesStore.saveToStorage();
    toast.add({
      severity: 'success',
      summary: t('common.success'),
      detail: t('source.messages.unarchivedSuccess'),
      life: 3000,
    });
  } else {
    toast.add({
      severity: 'error',
      summary: t('common.error'),
      detail: t('source.messages.unarchivedError'),
      life: 3000,
    });
  }
};

/**********************************
 * Account Logic
 **********************************/
import AccountForm from '@/components/forms/AccountForm.vue';
import AccountsList from '@/components/lists/AccountsList.vue';

import { useAccountsStore } from '@/stores/accounts';
const accountsStore = useAccountsStore();

const addNewAccountVisible = ref(false);
const accountFormModel = ref({});

const onAddNewAccount = () => {
    addNewAccountVisible.value = true;
}

const onSavedAccount = (account) => {
  if (account.id) {
    // EDITAR
    if (accountsStore.updateAccount(account.id, account) !== undefined) {
      addNewAccountVisible.value = false;
      accountsStore.saveToStorage();
      toast.add({
        severity: 'success',
        summary: t('common.success'),
        detail: t('account.messages.updatedSuccess'),
        life: 3000
      });
    } else {
      toast.add({
        severity: 'error',
        summary: t('common.error'),
        detail: t('account.messages.updatedError'),
        life: 3000
      });
    }

  } else {
    // CRIAR NOVA
    if (accountsStore.createAccount(account) !== undefined) {
      addNewAccountVisible.value = false;
      accountsStore.saveToStorage();
      toast.add({
        severity: 'success',
        summary: t('common.success'),
        detail: t('account.messages.createdSuccess'),
        life: 3000
      });
    } else {
      toast.add({
        severity: 'error',
        summary: t('common.error'),
        detail: t('account.messages.createdError'),
        life: 3000
      });
    }
  }
};

const onCancelAccount = () => {
  addNewAccountVisible.value = false;
};

const onEditAccount = (account) => {
  accountFormModel.value = { ...account };
  addNewAccountVisible.value = true;
};

const onArchiveAccount = (account) => {
  if (accountsStore.archiveAccount(account.id) !== undefined) {
    toast.add({
      severity: 'success',
      summary: t('common.success'),
      detail: t('account.messages.archivedSuccess'),
      life: 3000
    });
    accountsStore.saveToStorage();
  } else {
    toast.add({
      severity: 'error',
      summary: t('common.error'),
      detail: t('account.messages.archivedError'),
      life: 3000
    });
  }
};

const onUnarchiveAccount = (account) => {
  if (accountsStore.unarchiveAccount(account.id) !== undefined) {
    toast.add({
      severity: 'success',
      summary: t('common.success'),
      detail: t('account.messages.unarchivedSuccess'),
      life: 3000
    });
    accountsStore.saveToStorage();
  } else {
    toast.add({
      severity: 'error',
      summary: t('common.error'),
      detail: t('account.messages.unarchivedError'),
      life: 3000
    });
  }
};
</script>

<template>
    <div class="grid grid-cols-4 gap-2">
        <div class="col-span-4 xl:col-span-4">
            <div className="card !px-4 !py-3">
                <SourcesList
                    @create="onAddNewSource"
                    @edit="onEditSource"
                    @archive="onArchiveSource"
                    @unarchive="onUnarchiveSource"
                />
            </div>
        </div>

        <div class="col-span-4 xl:col-span-4">
            <div className="card !px-4 !py-3">
                <CategoriesList
                    @create="onAddCategory"
                    @edit="onEditCategory"
                    @archive="onArchiveCategory"
                    @unarchive="onUnarchiveCategory"
                />
            </div>
        </div>

        <div class="col-span-2 xl:col-span-2">
            <div className="card !px-4 !py-3">
                <AccountsList
                    @create="onAddNewAccount"
                    @edit="onEditAccount"
                    @archive="onArchiveAccount"
                    @unarchive="onUnarchiveAccount"
                />
            </div>
        </div>

        <div class="col-span-2 xl:col-span-2">
            <div className="card !px-4 !py-3">
                <PaymentMethodsList
                    @create="onAddPaymentMethod"
                    @edit="onEditPaymentMethod"
                    @archive="onArchivePaymentMethod"
                    @unarchive="onUnarchivePaymentMethod"
                />
            </div>
        </div>
    </div>

    <Drawer 
        v-model:visible="addNewCategoryVisible"
        position="right"
        class="!w-full md:!w-1/2"
    >
        <CategoryForm
            :modelValue="categoryFormModel"
            :typeOptions="typeCategoryOptions"
            :parentOptions="parentCategory"
            @submit="onSavedCategory"
            @cancel="onCancelCategory"
        />
    </Drawer>

    <Drawer 
        v-model:visible="addNewPaymentMethodVisible"
        position="right"
        class="!w-full md:!w-1/2"
    >
        <PaymentMethodForm 
            :accounts="preferredAccountOption"
            :modelValue="paymentMethodFormModel"
            @submit="onSavedPaymentMethod" 
            @cancel="onCancelPaymentMethod"
        />
    </Drawer>

    <Drawer 
        v-model:visible="addNewSourceVisible"
        position="right"
        class="!w-full md:!w-1/2"
    >
        <SourceForm 
            :modelValue="sourceFormModel"
            @submit="onSavedSource" 
            @cancel="onCancelSource"
        />
    </Drawer>

    <Drawer 
        v-model:visible="addNewAccountVisible"
        position="right"
        class="!w-full md:!w-1/2"
    >
        <AccountForm 
            :modelValue="accountFormModel"
            @submit="onSavedAccount" 
            @cancel="onCancelAccount"
        />
    </Drawer>

    <Toast />
</template>

