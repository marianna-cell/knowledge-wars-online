/**
 * duels.js — дуэли за клетку.
 *
 * Комната дуэли: код + пароль + выбранная клетка. Два игрока отвечают
 * на одни и те же 10 вопросов темы, побеждает тот, кто набрал больше.
 * Победитель забирает клетку у текущего владельца.
 *
 * Хранение — в браузере (localStorage через storage.js), поэтому дуэль
 * идёт на одном устройстве по очереди. TODO(supabase): realtime-комнаты.
 */
import { getItem, setItem } from './storage.js';

const KEY = 'kw:duels';

function loadAll() {
  try {
    const raw = getItem(KEY);
    if (!raw) return { rooms: {} };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.rooms) return { rooms: {} };
    return parsed;
  } catch {
    return { rooms: {} };
  }
}

function saveAll(data) {
  setItem(KEY, JSON.stringify(data));
}

/** Код вида KW-4F2A. */
function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return 'KW-' + code;
}

export function normalizeCode(code) {
  return String(code || '').trim().toUpperCase().replace(/\s+/g, '');
}

export function listRooms() {
  const { rooms } = loadAll();
  return Object.values(rooms).sort((a, b) => b.createdAt - a.createdAt);
}

export function getRoom(code) {
  const { rooms } = loadAll();
  return rooms[normalizeCode(code)] ?? null;
}

/**
 * Создаёт комнату дуэли.
 * @param {{topicId:string, cellKey:string, subject:string, password:string,
 *          hostName:string, ownerId?:string|null, ownerName?:string|null}} opts
 */
export function createRoom(opts) {
  const password = String(opts.password || '').trim();
  if (password.length < 3) throw new Error('Пароль комнаты — минимум 3 символа');
  if (!opts.topicId) throw new Error('Не выбрана клетка');

  const data = loadAll();
  let code = makeCode();
  let guard = 0;
  while (data.rooms[code] && guard++ < 50) code = makeCode();

  const room = {
    code,
    password,
    subject: opts.subject,
    topicId: opts.topicId,
    cellKey: opts.cellKey,
    ownerId: opts.ownerId ?? null,
    ownerName: opts.ownerName ?? null,
    createdAt: Date.now(),
    status: 'waiting',           // waiting | playing | finished
    hostName: String(opts.hostName || 'Игрок 1').slice(0, 24),
    guestName: null,
    players: {
      host: { name: String(opts.hostName || 'Игрок 1').slice(0, 24), score: null, total: null },
      guest: { name: null, score: null, total: null },
    },
    winner: null,                // 'host' | 'guest' | 'draw'
    applied: false,
  };

  data.rooms[code] = room;
  saveAll(data);
  return room;
}

/** Присоединение второго игрока по коду и паролю. */
export function joinRoom(code, password, name) {
  const data = loadAll();
  const key = normalizeCode(code);
  const room = data.rooms[key];
  if (!room) throw new Error('Комната с таким кодом не найдена');
  if (String(password || '').trim() !== room.password) throw new Error('Неверный пароль комнаты');
  if (room.status === 'finished') throw new Error('Эта дуэль уже завершена');

  const clean = String(name || '').trim().slice(0, 24);
  if (!clean) throw new Error('Введите имя игрока');

  room.guestName = clean;
  room.players.guest.name = clean;
  room.status = 'playing';
  data.rooms[key] = room;
  saveAll(data);
  return room;
}

/** Записывает результат одного игрока. */
export function submitScore(code, slot, correct, total) {
  const data = loadAll();
  const key = normalizeCode(code);
  const room = data.rooms[key];
  if (!room) throw new Error('Комната не найдена');
  if (!room.players[slot]) throw new Error('Неизвестный игрок');

  room.players[slot].score = correct;
  room.players[slot].total = total;

  const h = room.players.host.score;
  const g = room.players.guest.score;
  if (h !== null && g !== null) {
    room.status = 'finished';
    room.winner = h > g ? 'host' : g > h ? 'guest' : 'draw';
  }

  data.rooms[key] = room;
  saveAll(data);
  return room;
}

export function removeRoom(code) {
  const data = loadAll();
  delete data.rooms[normalizeCode(code)];
  saveAll(data);
}

/** Победитель дуэли (или null при ничьей/незавершённой). */
export function duelWinner(room) {
  if (!room || room.status !== 'finished' || room.winner === 'draw') return null;
  return room.winner;
}

/** Отмечает, что результат комнаты уже применён к карте. */
export function markApplied(code) {
  const data = loadAll();
  const key = normalizeCode(code);
  if (data.rooms[key]) {
    data.rooms[key].applied = true;
    saveAll(data);
  }
}