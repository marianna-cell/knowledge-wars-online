/**
 * storage.js — надёжное хранилище.
 *
 * Пытается использовать localStorage, затем sessionStorage,
 * иначе держит данные в памяти (страница живёт — данные живут).
 * Это спасает, когда браузер/iframe блокирует localStorage:
 * раньше в этом случае аккаунты молча не сохранялись и войти было нельзя.
 */

const memory = new Map();
let backend = null;
let backendName = 'memory';

function probe(kind) {
  try {
    const s = window[kind];
    if (!s) return null;
    const probeKey = '__kw_probe__';
    s.setItem(probeKey, '1');
    s.removeItem(probeKey);
    return s;
  } catch {
    return null;
  }
}

function detect() {
  if (backend) return backend;
  const local = probe('localStorage');
  if (local) {
    backend = local;
    backendName = 'local';
    return backend;
  }
  const session = probe('sessionStorage');
  if (session) {
    backend = session;
    backendName = 'session';
    return backend;
  }
  backend = null;
  backendName = 'memory';
  return backend;
}

export function storageKind() {
  detect();
  return backendName;
}

/** true, если данные переживут перезагрузку страницы. */
export function isPersistent() {
  return storageKind() === 'local';
}

export function getItem(key) {
  const b = detect();
  if (b) {
    try {
      const v = b.getItem(key);
      if (v !== null) return v;
    } catch { /* падаем в память */ }
  }
  return memory.has(key) ? memory.get(key) : null;
}

export function setItem(key, value) {
  const str = String(value);
  memory.set(key, str);
  const b = detect();
  if (!b) return false;
  try {
    b.setItem(key, str);
    return true;
  } catch {
    return false;
  }
}

export function removeItem(key) {
  memory.delete(key);
  const b = detect();
  if (!b) return;
  try { b.removeItem(key); } catch { /* ignore */ }
}

/** Полная очистка (для тестов и сброса). */
export function clearAll() {
  memory.clear();
  const b = detect();
  if (!b) return;
  try { b.clear(); } catch { /* ignore */ }
}