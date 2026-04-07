// src/services/bankMovements/importOfx.js
import { normalizeISODate, normalizeText } from './normalize';

/**
 * Lê OFX como texto preservando acentuação.
 * OFX brasileiro frequentemente vem em ISO-8859-1 (latin1).
 */
export async function readOfxFile(file) {
  const buf = await file.arrayBuffer();

  const tryDecode = (enc) => {
    try { return new TextDecoder(enc).decode(buf); } catch { return null; }
  };

  // BR: normalmente cp1252 (ou iso-8859-1)
  return (
    tryDecode('windows-1252') ||
    tryDecode('iso-8859-1') ||
    tryDecode('utf-8')
  );
}

/**
 * Parser OFX SGML (OFX 1.x). Funciona bem pro Nubank e muitos bancos.
 * Retorna metadados do extrato + lista de movimentos.
 */
import { decodeTextSafe } from '@/utils/textEncoding';
export function parseOfxSGML(ofxText) {
  const text = String(ofxText || '');

  // helper pra pegar tag única no corpo inteiro
  const pickOne = (tag) => {
    const re = new RegExp(`<${tag}>([^<\\r\\n]+)`, 'i');
    const m = text.match(re);
    return m ? m[1].trim() : null;
  };

  // helper pra pegar tag dentro de um bloco
  const pickIn = (block, tag) => {
    const re = new RegExp(`<${tag}>([^<\\r\\n]+)`, 'i');
    const m = String(block).match(re);
    return m ? m[1].trim() : null;
  };

  // tenta achar info da conta do extrato
  const acctId = pickOne('ACCTID');
  const bankId = pickOne('BANKID');
  const dtStart = pickOne('DTSTART');
  const dtEnd = pickOne('DTEND');

  // pega todos STMTTRN
  const blocks = text.match(/<STMTTRN>[\s\S]*?<\/STMTTRN>/gi) || [];

  const movements = blocks.map((b) => {
    const trnType = pickIn(b, 'TRNTYPE');   // DEBIT / CREDIT / etc
    const dtPosted = pickIn(b, 'DTPOSTED'); // 20251101000000[-3:BRT]
    const amountRaw = pickIn(b, 'TRNAMT');  // -154.94
    const fitId = pickIn(b, 'FITID');       // uuid
    const memo = decodeTextSafe(pickIn(b, 'MEMO'));

    const postedAt = normalizeISODate(dtPosted);
    const amount = Number(amountRaw);

    return {
      externalType: 'ofx',
      externalId: fitId || null, // se faltar, normalizeMovement cria sintético
      postedAt,
      amount,
      rawMemo: memo || '',
      description: memo || '',
      meta: {
        trnType: trnType || null,
        dtPosted: dtPosted || null,
        fitId: fitId || null,
      },
    };
  });

  return {
    statement: {
      acctId,
      bankId,
      periodStart: normalizeISODate(dtStart),
      periodEnd: normalizeISODate(dtEnd),
      count: movements.length,
    },
    movements,
  };
}

/**
 * Regras simples por instituição para melhorar "description".
 * Você pode evoluir isso depois (regex, score, etc).
 */
import { toTitleCase } from '@/utils/textCase';
import { fixMojibake, looksMojibake } from '@/utils/textEncoding';

export function normalizeOfxDescription(institutionId, memo) {
  let m = normalizeText(memo);
  if (!m) return '';

  // ✅ reparo de encoding (quando vier "TransferÃªncia", "dÃ©bito", etc.)
  if (looksMojibake(m)) m = fixMojibake(m);
  m = normalizeText(m);

  switch (institutionId) {
    case 'nubank':
      return m
        .replace(/^Compra no d[eé]bito\s*-\s*/i, '')
        .replace(/^Transfer[eê]ncia recebida pelo Pix\s*-\s*/i, 'Pix recebido - ')
        .replace(/^Transfer[eê]ncia enviada pelo Pix\s*-\s*/i, 'Pix enviado - ')
        .trim();

    case 'santander': {
      // 1) Compra débito (ex.: "COMPRA CARTAO DEB MC 30/11 DESTILARIA MARCHESI")
      // Mantém como: "Compra débito - Destilaria Marchesi"
      const compra = m.match(/^COMPRA\s+CARTAO\s+DEB(?:\s+\w+)?\s+(\d{2}\/\d{2})\s+(.+)$/i);
      if (compra) {
        const date = compra[1];
        const merchant = toTitleCase(compra[2]).trim();
        return `Compra débito (${date}) - ${merchant}`;
      }

      // 2) Boleto outros bancos (ex.: "...  SAFRA CFI S.A.")
      const boleto = m.match(/^PAGAMENTO\s+DE\s+BOLETO\s+OUTROS\s+BANCOS\s+(.+)$/i);
      if (boleto) {
        const who = toTitleCase(boleto[1]).trim();
        return `Boleto - ${who}`;
      }

      // 3) Depósito em dinheiro (ATM)
      if (/^DEP\s+DINHEIRO\s+ATM$/i.test(m)) {
        return 'Depósito em dinheiro (ATM)';
      }

      // 4) Remuneração aplicação automática
      if (/^REMUNERACAO\s+APLICACAO\s+AUTOMATICA$/i.test(m)) {
        return 'Rendimento aplicação automática';
      }

      // 5) Licenciamento (ex.: "PGTO LICENCIAMENTO VEICULOS CANAIS INTERNET ...")
      const lic = m.match(/^PGTO\s+LICENCIAMENTO\s+VEICULOS\s+(.+)$/i);
      if (lic) {
        return `Licenciamento veículo - ${toTitleCase(lic[1]).trim()}`;
      }

      // fallback: só “embelezar” o texto bruto
      return toTitleCase(m);
    }

    default:
      return m;
  }
}

/**
 * Caso de uso: importar OFX -> retorna lista pronta pro store.
 *
 * Você passa accountId + institutionId (da Account selecionada).
 * O store faz upsertMany e evita duplicar.
 */
export async function importOfxToMovements({ file, accountId, institutionId, importId = null }) {
  const ofxText = typeof file === 'string' ? file : await readOfxFile(file);
  const { statement, movements } = parseOfxSGML(ofxText);


  const normalized = movements.map((m) =>{
    const cleanMemo = decodeTextSafe(m.rawMemo);

    return ({
      accountId,
      institutionId,
      importId,
      externalType: 'ofx',
      externalId: m.externalId, // FITID quando existir
      postedAt: m.postedAt,
      amount: m.amount,
      rawMemo: cleanMemo,
      description: normalizeOfxDescription(institutionId, cleanMemo),
    });
  });

  return { statement, movements: normalized };
}
