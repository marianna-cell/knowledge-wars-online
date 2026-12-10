import { newQuiz } from './quiz.js';

const DAY = 24 * 60 * 60 * 1000;
const ROOM_CODE = /^[A-HJ-NP-Z2-9]{8}$/;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Max-Age': '600',
  'Cache-Control': 'no-store',
};

function reply(body, status = 200) {
  return Response.json(body, { status, headers: CORS });
}

function fail(error, status) {
  return reply({ error }, status);
}

async function smallJson(request) {
  if (!request.headers.get('content-type')?.startsWith('application/json') || !request.body) return null;
  const reader = request.body.getReader();
  let length = 0;
  const decoder = new TextDecoder();
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 4096) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(text + decoder.decode());
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

function randomCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => ALPHABET[byte & 31]).join('');
}

function player(name) {
  if (typeof name !== 'string') return null;
  const clean = name.trim().replace(/\s+/gu, ' ');
  if (!clean || Array.from(clean).length > 24) return null;
  return { name: clean, token: crypto.randomUUID(), score: null };
}

function snapshot(room, role) {
  const opponent = role === 'host' ? 'guest' : 'host';
  const self = room[role];
  const other = room[opponent];
  const finished = other?.score != null && self.score != null;
  return {
    code: room.code,
    subject: room.subject,
    topic: room.quiz.title,
    state: finished ? 'finished' : other ? 'playing' : 'waiting',
    players: { you: self.name, friend: other?.name ?? null },
    submitted: self.score != null,
    total: room.quiz.questions.length,
    questions: other && self.score == null
      ? room.quiz.questions.map(({ question, options }) => ({ question, options }))
      : null,
    result: finished ? { you: self.score, friend: other.score } : null,
  };
}

export class Room {
  constructor(ctx) {
    this.ctx = ctx;
  }

  async fetch(request) {
    const { pathname } = new URL(request.url);
    const [, route, code] = pathname.split('/');
    const data = request.method === 'POST' ? await smallJson(request) : null;
    if (request.method === 'POST' && !data) return fail('Некорректный запрос.', 400);

    return this.ctx.blockConcurrencyWhile(async () => {
      const storage = this.ctx.storage;
      const room = await storage.get('room');
      if (route === 'create') {
        if (room) return fail('Код уже используется.', 409);
        const host = player(data.name);
        const quiz = newQuiz(data.subject);
        if (!host || !quiz) return fail('Укажи имя и выбери предмет.', 400);
        const created = { code, subject: data.subject, quiz, host, guest: null, expires: Date.now() + DAY };
        await storage.setAlarm(created.expires);
        await storage.put('room', created);
        return reply({ token: host.token, room: snapshot(created, 'host') }, 201);
      }

      if (!room || room.expires <= Date.now()) return fail('Комната не найдена или уже закрыта.', 404);
      if (route === 'join') {
        if (room.guest) return fail('В комнате уже есть два игрока.', 409);
        const guest = player(data.name);
        if (!guest) return fail('Укажи имя длиной до 24 символов.', 400);
        room.guest = guest;
        await storage.put('room', room);
        return reply({ token: guest.token, room: snapshot(room, 'guest') });
      }

      const token = request.headers.get('authorization')?.replace(/^Bearer /u, '');
      const role = token && token === room.host.token ? 'host'
        : token && token === room.guest?.token ? 'guest' : null;
      if (!role) return fail('Открой комнату с того же устройства или войди по коду.', 401);
      if (route === 'submit') {
        if (!room.guest) return fail('Сначала дождись второго игрока.', 409);
        if (room[role].score == null) {
          const questions = room.quiz.questions;
          if (!Array.isArray(data.answers) || data.answers.length !== questions.length ||
              !data.answers.every((answer, i) => Number.isInteger(answer) && answer >= 0 && answer < questions[i].options.length)) {
            return fail('Ответь на все вопросы.', 400);
          }
          room[role].score = data.answers.filter((answer, i) => answer === questions[i].correct).length;
          await storage.put('room', room);
        }
      }
      return reply({ room: snapshot(room, role) });
    });
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      if (url.pathname === '/' || url.pathname === '/landing') url.pathname = '/landing.html';
      if (url.pathname === '/index') url.pathname = '/index.html';
      return env.ASSETS.fetch(new Request(url, request));
    }

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === '/api/health' && request.method === 'GET') return reply({ ok: true });

    if (url.pathname === '/api/rooms' && request.method === 'POST') {
      const data = await smallJson(request);
      if (!data) return fail('Некорректный запрос.', 400);
      for (let i = 0; i < 3; i++) {
        const code = randomCode();
        const response = await env.ROOMS.getByName(code).fetch('https://room/create/' + code, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
        });
        if (response.status !== 409) return response;
      }
      return fail('Не удалось создать комнату, попробуй ещё раз.', 503);
    }

    const match = url.pathname.match(/^\/api\/rooms\/([^/]+)(?:\/(join|submit))?$/u);
    if (!match || !ROOM_CODE.test(match[1])) return fail('Комната не найдена.', 404);
    const [, code, action = 'state'] = match;
    if (request.method !== (action === 'state' ? 'GET' : 'POST')) return fail('Метод недоступен.', 405);
    return env.ROOMS.getByName(code).fetch(new Request('https://room/' + action + '/' + code, request));
  },
};
