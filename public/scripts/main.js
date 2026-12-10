/**
 * main.js — роутер, топбар, мобильная навигация, селектор предмета.
 * Входная точка приложения (index.html).
 */
import { el } from './ui.js';
import * as store from './store.js';
import { loadPlan, getSubjects } from './data.js';
import { getItem } from './storage.js';
import { OnlineView } from './online.js';
import {
  LoginView,
  MapView,
  TopicView,
  QuizView,
  ProfileView,
  LeaderboardView,
  SettingsView,
  DuelView,
} from './views.js';

const app = document.getElementById('app');
const SUBJECTS = ['math', 'russian', 'physics', 'english', 'ege_math', 'python'];

let currentView = null;
let currentRoute = { view: 'map' };

/** Разделы для мобильной навигации. */
const NAV_ITEMS = [
  { view: 'map', icon: '🗺️', label: 'Карта' },
  { view: 'online', icon: '⚔️', label: 'С другом' },
  { view: 'profile', icon: '👤', label: 'Профиль' },
  { view: 'leaderboard', icon: '🏆', label: 'Рейтинг' },
  { view: 'settings', icon: '⚙️', label: 'Настройки' },
];

/** Контейнер контента (создаётся один раз, между шапкой и подвалом). */
let mainEl = null;

function ensureMain() {
  if (!mainEl || !mainEl.isConnected) {
    mainEl = el('main', { class: 'app-main' });
    app.append(mainEl);
  }
  return mainEl;
}

/** Рендер текущего экрана. */
function render(view) {
  if (currentView?.destroy) currentView.destroy();
  const host = ensureMain();
  host.innerHTML = '';
  const node = view();
  host.append(node);
  currentView = node;
  updateHeader();
}

/** Переход на экран. */
export function go(route) {
  currentRoute = route;
  switch (route.view) {
    case 'login':
      render(() => LoginView({ onDone: () => go({ view: 'map' }) }));
      break;
    case 'map':
      render(() => MapView({ go }));
      break;
    case 'topic':
      render(() => TopicView({ go, topicId: route.topicId }));
      break;
    case 'quiz':
      render(() => QuizView({ go, topicId: route.topicId }));
      break;
    case 'profile':
      render(() => ProfileView({ go }));
      break;
    case 'leaderboard':
      render(() => LeaderboardView({ go }));
      break;
    case 'settings':
      render(() => SettingsView({ go }));
      break;
    case 'duel':
      render(() => DuelView({ go, topicId: route.topicId, cellKey: route.cellKey, roomCode: route.roomCode }));
      break;
    case 'online':
      render(() => OnlineView({ go, invite: route.invite }));
      break;
    case 'landing':
      window.location.href = '/landing.html';
      break;
    default:
      go({ view: 'map' });
  }
}

/** Активный раздел для подсветки навигации. */
function activeSection() {
  const v = currentRoute.view;
  if (v === 'topic' || v === 'quiz') return 'map';
  if (v === 'duel') return 'online';
  return v;
}

/** Шапка приложения (топбар) + мобильная навигация. */
function updateHeader() {
  document.querySelectorAll('.app-header, .mobile-nav').forEach((n) => n.remove());

  const user = store.getState().user;
  const subject = store.getSubject();
  const active = activeSection();

  const header = el('header', { class: 'app-header' },
    el('div', { class: 'header-inner' },
      el('a', {
        class: 'logo',
        href: '#',
        'aria-label': 'Knowledge Wars — на главный экран',
        onclick: (e) => { e.preventDefault(); go({ view: 'landing' }); },
      },
        el('i', { class: 'dot', 'aria-hidden': 'true' }),
        el('span', {}, 'Knowledge ', el('span', { class: 'accent' }, 'Wars')),
      ),
      el('nav', { class: 'header-nav', 'aria-label': 'Основная навигация' },
        subjectSelect(subject),
        user
          ? el('div', { class: 'user-menu' },
              el('button', {
                class: 'btn btn-ghost icon-btn nav-profile',
                title: 'Профиль',
                'aria-label': 'Профиль',
                onclick: () => go({ view: 'profile' }),
              },
                el('span', { class: 'avatar', style: `background:${user.color};color:#04070f` }, initials(user.name)),
                el('span', { class: 'nav-label' }, user.name),
              ),
              el('button', {
                class: 'btn btn-ghost icon-btn nav-lb',
                title: 'Лидерборд',
                'aria-label': 'Лидерборд',
                onclick: () => go({ view: 'leaderboard' }),
              }, '🏆', el('span', { class: 'nav-label' }, 'Рейтинг')),
              el('button', {
                class: 'btn btn-ghost icon-btn nav-settings',
                title: 'Настройки',
                'aria-label': 'Настройки',
                onclick: () => go({ view: 'settings' }),
              }, '⚙️', el('span', { class: 'nav-label' }, 'Настройки')),
            )
          : el('button', { class: 'btn btn-primary', onclick: () => go({ view: 'login' }) }, 'Войти'),
      ),
    ),
  );

  app.prepend(header);

  // Мобильная панель разделов — только для вошедших
  if (user) {
    const nav = el('nav', { class: 'mobile-nav', 'aria-label': 'Разделы' },
      el('div', { class: 'mobile-nav-inner' },
        ...NAV_ITEMS.map((item) =>
          el('button', {
            type: 'button',
            class: active === item.view ? 'is-active' : '',
            'aria-current': active === item.view ? 'page' : null,
            onclick: () => go({ view: item.view }),
          },
            el('span', { class: 'ico', 'aria-hidden': 'true' }, item.icon),
            el('span', {}, item.label),
          ),
        ),
      ),
    );
    header.after(nav);
  }
}

/**
 * Селектор предмета.
 * Важно: выставляем и атрибут selected, и свойство value.
 * Одного value мало — при повторной отрисовке из разметки браузер
 * показывает первый option, и подпись «залипает» на «Математика».
 */
function subjectSelect(current) {
  const active = SUBJECTS.includes(current) ? current : SUBJECTS[0];
  const sel = el('select', {
    class: 'subject-select',
    'aria-label': 'Выбор предмета',
    title: 'Выбор предмета',
    onchange: (e) => { store.setSubject(e.target.value); go({ view: 'map' }); },
  }, ...SUBJECTS.map((s) => el('option', {
    value: s,
    selected: s === active ? true : null,
  }, subjectLabel(s))));
  sel.value = active;
  return sel;
}

function subjectLabel(id) {
  const labels = {
    math: 'Математика',
    russian: 'Русский язык',
    physics: 'Физика',
    english: 'Английский язык',
    ege_math: 'ЕГЭ Математика',
    python: 'Python',
  };
  return labels[id] || id;
}

function initials(name) {
  return String(name || '?').trim().slice(0, 2).toUpperCase();
}

/** Инициализация: проверка сессии. */
async function init() {
  const plan = await loadPlan();
  const subjects = getSubjects(plan);
  const savedSubject = store.getSubject();
  if (!subjects.find((s) => s.id === savedSubject)) {
    store.setSubject(subjects[0]?.id ?? 'math');
  }

  // Применяем сохранённую тему
  const savedTheme = getItem('kw:theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  // ?guest=1 — быстрый вход гостем (кнопка «Пробная игра» на лендинге).
  const params = new URLSearchParams(location.search);
  const subject = params.get('subject');
  if (subjects.some((item) => item.id === subject)) store.setSubject(subject);
  const invite = params.get('room')?.trim().toUpperCase() || '';
  const online = params.get('online') === '1' || /^[A-HJ-NP-Z2-9]{8}$/u.test(invite);
  if ((params.get('guest') === '1' || online) && !store.isLoggedIn()) {
    store.startGuest();
  }
  if (online) return go({ view: 'online', invite });
  if (params.has('guest')) history.replaceState(null, '', location.pathname);

  if (store.isLoggedIn()) {
    store.touchStreak();
    go({ view: params.get('profile') === '1' ? 'profile' : 'map' });
  } else {
    go({ view: 'login' });
  }
}

init().catch(() => app.append(el('main', { class: 'app-main' },
  el('h1', {}, 'Не удалось открыть Knowledge Wars'),
  el('p', {}, 'Перезагрузи страницу и проверь подключение при первом запуске.'),
  el('button', { type: 'button', class: 'btn btn-primary', onclick: () => location.reload() }, 'Повторить'),
)));
