import common from '../pt-BR.json';
import account from './account.json';
import bankImport from './bankImport.json';
import bankMovements from './bankMovements.json';
import category from './category.json';
import financialEntry from './financialEntry.json';
import paymentMethod from './paymentMethod.json';
import source from './source.json';

export default {
  ...financialEntry,
  ...category,
  ...paymentMethod,
  ...source,
  ...account,
  ...common,
  ...bankImport,
  ...bankMovements
};
