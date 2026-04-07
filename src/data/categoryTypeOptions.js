export function getCategoryTypeOptions(t) {
  return [
    { label: t('category.types.income'), value: 'income' },
    { label: t('category.types.expense'), value: 'expense' },
    { label: t('category.types.both'), value: 'both' },
  ];
}