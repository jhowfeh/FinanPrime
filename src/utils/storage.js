// storage.js (ou onde você mantém essas funções)

export function resolveStorageKey(options = {}) {
  // Aceita:
  // resolveStorageKey() -> STORAGE_KEY
  // resolveStorageKey('finanprime:bank_movs')
  // resolveStorageKey({ storageKey: 'finanprime:bank_movs' })
  // resolveStorageKey({ suffix: 'bank_movs' })

  if (typeof options === 'string') return options;

  if (options?.storageKey) return options.storageKey;

  if (options?.suffix) return `${STORAGE_KEY}:${options.suffix}`;

  return STORAGE_KEY;
}

/**
 * Lê o objeto raiz salvo no localStorage na chave STORAGE_KEY (ou outra key).
 * Ex.: { categories: [...], accounts: [...], ... }
 */
export function loadRootState(options = {}) {
  try {
    const storageKey = resolveStorageKey(options);

    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};

    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    console.error('Erro ao carregar estado raiz do localStorage:', error);
    return {};
  }
}

/**
 * Atualiza apenas um "slice" dentro do objeto raiz (na mesma key).
 * Ex.: saveSlice('categories', this.categories)
 * Ex.: saveSlice('bankMovements', this.movements, { suffix: 'bank_movs' })
 */
export function saveSlice(sliceName, sliceValue, options = {}) {
  const storageKey = resolveStorageKey(options);

  const root = loadRootState(storageKey);

  const next = {
    ...root,
    [sliceName]: sliceValue,
  };

  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch (error) {
    console.error('Erro ao salvar estado no localStorage:', error);
  }
}
