import { el } from './ui.js';
import { loadPlan, getSubjects } from './data.js';
import { getState, getSubject } from './store.js';
import { getItem, setItem } from './storage.js';

const SESSION_KEY = 'kw:online-room:v1';
const CODE = /^[A-HJ-NP-Z2-9]{8}$/u;
const nativeApp = document.querySelector('meta[name="kw-native"]')?.content === 'yes';
const configuredServer = document.querySelector('meta[name="kw-online-server"]')?.content;
const SERVER_KEY = 'kw:online-server';

function serverFrom(input) {
  try {
    const url = new URL(input);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.origin;
  } catch {
    return null;
  }
  return null;
}

function onlineOrigin() {
  return nativeApp ? serverFrom(getItem(SERVER_KEY)) || serverFrom(configuredServer) : location.origin;
}

function session(value) {
  try {
    if (value === null) sessionStorage.removeItem(SESSION_KEY);
    else if (value) sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
    else return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

async function request(path, { body, token, signal } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal.addEventListener('abort', cancel, { once: true });
  if (signal.aborted) cancel();
  const timeout = setTimeout(cancel, 10000);
  let response;
  let data;
  try {
    response = await fetch(new URL('/api/rooms' + path, onlineOrigin()), {
      method: body ? 'POST' : 'GET',
      headers,
      body: body && JSON.stringify(body),
      signal: controller.signal,
    });
    data = await response.json().catch(() => null);
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error('Не удалось связаться с сервером игры. Проверь интернет и попробуй снова.');
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
  }
  if (!response.ok || !data?.room) {
    const error = new Error(data?.error || 'Онлайн-игра временно недоступна.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export function OnlineView({ go, invite = '' }) {
  const ctrl = new AbortController();
  const panel = el('div', { class: 'online-card' });
  const feedback = el('p', { class: 'online-feedback', role: 'status' });
  const container = el('div', { class: 'online-view' },
    el('div', { class: 'page-head' },
      el('button', { type: 'button', class: 'btn btn-ghost', onclick: () => go({ view: 'map' }) }, '← К карте'),
      el('h1', {}, 'Играть с другом'),
      el('p', {}, 'Одна комната, одинаковые вопросы и общий результат. Друг может играть с телефона или компьютера.'),
    ),
    panel,
    feedback,
  );
  let active;
  let room;
  let timer;
  let busy = false;
  let answers = [];
  let questionIndex = 0;
  const saved = session();

  function setFeedback(message = '') {
    feedback.textContent = message;
  }

  function schedule() {
    clearTimeout(timer);
    if (!active || room?.state === 'finished' || (room?.state === 'playing' && !room.submitted)) return;
    timer = setTimeout(sync, document.hidden ? 8000 : 2400);
  }

  function exitRoom() {
    clearTimeout(timer);
    session(null);
    active = null;
    room = null;
    answers = [];
    questionIndex = 0;
    setFeedback();
    setup();
  }

  const backToRooms = () => el('button', {
    class: 'btn btn-ghost',
    type: 'button',
    onclick: exitRoom,
  }, '← К списку действий');

  async function perform(task, button) {
    if (busy) return;
    busy = true;
    if (button) button.disabled = true;
    setFeedback();
    try { await task(); }
    catch (error) { if (!ctrl.signal.aborted) setFeedback(error.message); }
    finally {
      busy = false;
      if (button?.isConnected) button.disabled = false;
    }
  }

  async function sync() {
    const current = active;
    if (!current || ctrl.signal.aborted) return;
    try {
      const { room: next } = await request('/' + current.code, { token: current.token, signal: ctrl.signal });
      if (active !== current || ctrl.signal.aborted) return;
      setFeedback();
      if (!room || next.state !== room.state || next.submitted !== room.submitted) show(next);
      else schedule();
    } catch (error) {
      if (active !== current || ctrl.signal.aborted) return;
      if (error.status === 401 || error.status === 404) exitRoom();
      else schedule();
      setFeedback(error.message);
    }
  }

  function enter(data) {
    active = { code: data.room.code, token: data.token };
    session(active);
    show(data.room);
  }

  function saveDraft() {
    session({ ...active, answers, questionIndex });
  }

  async function setup() {
    panel.replaceChildren(el('p', {}, 'Загружаем предметы…'));
    try {
      const subjects = getSubjects(await loadPlan());
      if (ctrl.signal.aborted || active) return;
      const preferred = getSubject();
      const name = el('input', { id: 'online-name', maxlength: 24, autocomplete: 'nickname',
        value: getState().user?.name !== 'Гость' ? getState().user?.name || '' : '' });
      const subject = el('select', { id: 'online-subject' }, ...subjects.map(({ id, name }) => (
        el('option', { value: id }, name)
      )));
      subject.value = preferred;
      const code = el('input', { id: 'online-code', maxlength: 8, autocomplete: 'off',
        autocapitalize: 'characters', placeholder: 'Например, A2B3C4D5', value: CODE.test(invite) ? invite : '' });
      if (nativeApp) {
        code.maxLength = 256;
        code.placeholder = 'Код или полная ссылка-приглашение';
      }
      const server = nativeApp && el('input', { id: 'online-server', type: 'url', autocomplete: 'url',
        placeholder: 'https://адрес-сервера', value: onlineOrigin() || '' });
      const create = el('button', { type: 'submit', class: 'btn btn-primary' }, 'Создать комнату');
      const join = el('button', { type: 'submit', class: 'btn btn-primary' }, 'Войти по коду');
      function nickname() {
        const clean = name.value.trim();
        if (!clean) { name.focus(); throw new Error('Введи имя для игры.'); }
        return clean;
      }
      function chooseServer(link) {
        if (!server) return;
        const address = serverFrom(link || server.value.trim() || configuredServer);
        if (!address) {
          const settings = server.closest('details');
          if (settings) settings.open = true;
          server.focus();
          throw new Error('Введи HTTPS-адрес сервера игры или вставь ссылку-приглашение.');
        }
        server.value = address;
        setItem(SERVER_KEY, address);
      }
      const make = el('form', { class: 'online-form', onsubmit: (event) => {
        event.preventDefault();
        perform(async () => {
          const value = nickname();
          chooseServer();
          enter(await request('', { body: { name: value, subject: subject.value }, signal: ctrl.signal }));
        }, create);
      } },
      el('h2', {}, 'Пригласи друга'),
      el('label', { for: 'online-subject' }, 'Предмет'), subject, create);
      const connect = el('form', { class: 'online-form', onsubmit: (event) => {
        event.preventDefault();
        perform(async () => {
          const raw = code.value.trim();
          const link = nativeApp && serverFrom(raw) ? new URL(raw) : null;
          const value = (link ? link.searchParams.get('room') || '' : raw).toUpperCase();
          if (!CODE.test(value)) { code.focus(); throw new Error('Введи код комнаты из 8 символов.'); }
          const playerName = nickname();
          chooseServer(link?.href);
          enter(await request('/' + value + '/join', { body: { name: playerName }, signal: ctrl.signal }));
        }, join);
      } },
      el('h2', {}, 'Присоединись к другу'),
      el('label', { for: 'online-code' }, nativeApp ? 'Код или ссылка' : 'Код комнаты'), code, join);
      panel.replaceChildren(
        el('div', { class: 'online-name' }, el('label', { for: 'online-name' }, 'Твоё имя'), name),
        ...(server ? [el('details', { class: 'online-server', open: !onlineOrigin() },
          el('summary', {}, 'Настройки сервера'),
          el('label', { for: 'online-server' }, 'Сервер онлайн-игры'), server,
          el('p', { class: 'muted small' }, 'Если друг прислал полную ссылку, адрес подставится сам.'),
        )] : []),
        el('div', { class: 'online-choices' }, ...(CODE.test(invite) ? [connect, make] : [make, connect])),
        el('button', { type: 'button', class: 'btn btn-ghost', onclick: () => go({ view: 'duel' }) }, 'Играть на одном устройстве'),
      );
    } catch {
      if (!ctrl.signal.aborted) setFeedback('Не удалось загрузить список предметов. Попробуй обновить страницу.');
    }
  }

  function show(next) {
    room = next;
    if (room.state === 'waiting') {
      const link = new URL('/index.html', onlineOrigin());
      link.searchParams.set('room', room.code);
      const share = el('input', { 'aria-label': 'Ссылка для друга', readonly: true, value: link.href });
      const copy = el('button', { type: 'button', class: 'btn btn-primary', onclick: async () => {
        try {
          await navigator.clipboard.writeText(link.href);
          setFeedback('Ссылка скопирована.');
        } catch { share.focus(); share.select(); setFeedback('Скопируй выделенную ссылку вручную.'); }
      } }, 'Скопировать ссылку');
      panel.replaceChildren(
        el('h2', {}, 'Ждём друга'),
        el('p', {}, 'Отправь ссылку или продиктуй код комнаты. Матч начнётся, когда друг войдёт.'),
        el('strong', { class: 'online-code' }, room.code),
        el('div', { class: 'online-share' }, share, copy),
        backToRooms(),
      );
    } else if (room.state === 'finished') {
      const { you, friend } = room.result;
      const title = you === friend ? 'Ничья' : you > friend ? 'Ты победил!' : 'Друг победил';
      panel.replaceChildren(
        el('h2', {}, title),
        el('p', {}, room.topic),
        el('div', { class: 'online-score' },
          el('div', {}, el('strong', {}, you + '/' + room.total), el('span', {}, room.players.you)),
          el('div', {}, el('strong', {}, friend + '/' + room.total), el('span', {}, room.players.friend)),
        ),
        backToRooms(),
      );
    } else if (room.submitted) {
      panel.replaceChildren(el('h2', {}, 'Ответы приняты'), el('p', {}, 'Ждём результат друга.'), backToRooms());
    } else {
      drawQuestion();
    }
    schedule();
  }

  function drawQuestion() {
    const item = room.questions[questionIndex];
    const last = questionIndex === room.total - 1;
    const next = el('button', {
      type: 'button', class: 'btn btn-primary', disabled: !Number.isInteger(answers[questionIndex]),
      onclick: () => {
        if (!last) { questionIndex++; saveDraft(); drawQuestion(); return; }
        perform(async () => {
          const data = await request('/' + active.code + '/submit', {
            token: active.token, body: { answers }, signal: ctrl.signal,
          });
          if (!ctrl.signal.aborted) show(data.room);
        }, next);
      },
    }, last ? 'Отправить ответы' : 'Следующий вопрос');
    const options = item.options.map((answer, index) => el('button', {
      type: 'button', class: 'option', 'aria-pressed': answers[questionIndex] === index ? 'true' : 'false',
      onclick: () => {
        answers[questionIndex] = index;
        saveDraft();
        options.forEach((option, i) => option.setAttribute('aria-pressed', String(i === index)));
        next.disabled = false;
      },
    }, answer));
    panel.replaceChildren(
      el('p', { class: 'muted' }, room.topic + ' · Вопрос ' + (questionIndex + 1) + '/' + room.total),
      el('h2', { tabindex: '-1' }, item.question),
      el('div', { class: 'options' }, ...options),
      el('div', { class: 'online-question-actions' },
        el('button', { type: 'button', class: 'btn btn-ghost', disabled: questionIndex === 0,
          onclick: () => { questionIndex--; saveDraft(); drawQuestion(); } }, '← Назад'),
        next,
      ),
    );
    panel.querySelector('h2').focus();
  }

  container.destroy = () => { ctrl.abort(); clearTimeout(timer); };
  if (onlineOrigin() && saved && CODE.test(saved.code) && (!invite || invite === saved.code)) {
    active = { code: saved.code, token: saved.token };
    if (Array.isArray(saved.answers)) answers = saved.answers;
    if (Number.isInteger(saved.questionIndex) && saved.questionIndex >= 0 && saved.questionIndex < 10) {
      questionIndex = saved.questionIndex;
    }
    panel.replaceChildren(el('p', {}, 'Подключаемся к комнате…'), backToRooms());
    sync();
  } else {
    setup();
  }
  return container;
}
