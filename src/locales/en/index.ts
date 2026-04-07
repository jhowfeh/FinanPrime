import account from './account.json';
import category from './category.json';
import common from './common.json';
import financialEntry from './financialEntry.json';
import paymentMethod from './paymentMethod.json';
import source from './source.json';

export default {
  ...financialEntry,
  ...category,
  ...paymentMethod,
  ...source,
  ...account,
  ...common
};
