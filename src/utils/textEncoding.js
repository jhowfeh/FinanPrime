function looksMojibake(s) {
  return /Ã|Â|â€|â€¢|�/.test(s || '');
}

function fixMojibake(s) {
  try {
    const bytes = new Uint8Array([...s].map(c => c.charCodeAt(0) & 0xff));
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return String(s || '');
  }
}

function toTitleCase(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\b([a-zà-ú])/g, (m) => m.toUpperCase());
}

function decodeTextSafe(s) {
  let v = String(s || '');
  if (looksMojibake(v)) v = fixMojibake(v);
  return v;
}

export { looksMojibake, fixMojibake, toTitleCase, decodeTextSafe };