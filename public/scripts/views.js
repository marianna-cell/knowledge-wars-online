/**
 * views.js — экраны приложения: вход → карта → тема → профиль → лидерборд → настройки.
 * Каждая функция возвращает DOM-узел и получает объект ctx { go }.
 */
import { el, initials, toast, confetti } from './ui.js';
import * as store from './store.js';
import { loadSubject, cellKey as makeCellKey, PASS_RATIO, QUESTIONS_PER_TOPIC } from './data.js';
import { getItem, setItem, removeItem } from './storage.js';
import * as duels from './duels.js';

/* ---------------- Вход / регистрация ---------------- */
export function LoginView({ onDone }) {
  const email = el('input', {
    id: 'email', type: 'email', placeholder: 'you@example.com',
    autocomplete: 'email', required: true,
  });
  const password = el('input', {
    id: 'password', type: 'password', placeholder: 'Минимум 6 символов',
    autocomplete: 'current-password', required: true,
  });
  const name = el('input', {
    id: 'name', type: 'text', placeholder: 'Как тебя зовут?',
    autocomplete: 'nickname', maxlength: '24',
  });

  const emailErr = el('p', { class: 'err', role: 'alert' });
  const passErr = el('p', { class: 'err', role: 'alert' });
  const nameErr = el('p', { class: 'err', role: 'alert' });
  const formErr = el('p', { class: 'err', role: 'alert' });

  const nameField = el('div', { class: 'field' },
    el('label', { for: 'name' }, 'Имя (для регистрации)'),
    name,
    nameErr,
  );

  // Режим формы: login | register | reset (передаётся с лендинга)
  let mode = 'login';
  const savedMode = getItem('kw:loginMode');
  if (savedMode === 'register' || savedMode === 'reset') mode = savedMode;
  removeItem('kw:loginMode');

  // Создаём элементы, которые будем обновлять
  const titleEl = el('h1', { id: 'login-title' }, mode === 'register' ? 'Создать аккаунт' : 'Войти в аккаунт');
  const subtitleEl = el('p', { class: 'sub', id: 'login-subtitle' },
    mode === 'register'
      ? 'Заполни поля ниже, чтобы начать играть'
      : 'Введи email и пароль, чтобы продолжить',
  );
  const submitBtn = el('button', { class: 'btn btn-primary', type: 'submit', id: 'login-submit-btn' }, mode === 'register' ? 'Зарегистрироваться' : 'Войти');
  const toggleBtn = el('button', {
    class: 'btn',
    type: 'button',
    onclick: () => {
      if (mode === 'reset') {
        mode = 'login';
      } else {
        mode = mode === 'login' ? 'register' : 'login';
      }
      updateModeUI();
    },
    id: 'login-toggle-btn'
  }, mode === 'login' ? 'Зарегистрироваться' : (mode === 'register' ? 'Уже есть аккаунт? Войти' : 'Назад к входу'));

  const forgotBtn = el('button', {
    class: 'btn btn-ghost',
    type: 'button',
    style: 'margin-top:0.5rem;font-size:0.85rem',
    onclick: () => {
      mode = 'reset';
      updateModeUI();
    },
    id: 'forgot-btn'
  }, 'Забыл пароль?');

  function updateModeUI() {
    const isRegister = mode === 'register';
    const isReset = mode === 'reset';
    const isResetConfirm = mode === 'reset-confirm';
    nameField.style.display = isRegister ? 'flex' : 'none';
    name.required = isRegister;
    email.required = true;
    password.required = !isReset && !isResetConfirm;
    submitBtn.textContent = isRegister ? 'Зарегистрироваться' : (isReset ? 'Отправить код' : (isResetConfirm ? 'Сохранить пароль' : 'Войти'));
    toggleBtn.textContent = isRegister ? 'Уже есть аккаунт? Войти' : (isReset ? 'Назад к входу' : (isResetConfirm ? 'Назад к входу' : 'Зарегистрироваться'));
    titleEl.textContent = isRegister ? 'Создать аккаунт' : (isReset ? 'Восстановление пароля' : (isResetConfirm ? 'Новый пароль' : 'Войти в аккаунт'));
    subtitleEl.textContent = isRegister
      ? 'Заполни поля ниже, чтобы начать играть'
      : (isReset ? 'Введи email — пришлём код для смены пароля' : (isResetConfirm ? 'Введи код из письма и новый пароль' : 'Введи email и пароль, чтобы продолжить'));
    password.style.display = (isReset || isResetConfirm) ? 'block' : 'block';
    password.placeholder = isResetConfirm ? 'Новый пароль (мин. 6)' : 'Минимум 6 символов';
    password.type = 'password';
    password.autocomplete = isResetConfirm ? 'new-password' : 'current-password';
    forgotBtn.style.display = (mode === 'login') ? 'block' : 'none';
  }

  function clearErrors() {
    emailErr.textContent = '';
    passErr.textContent = '';
    nameErr.textContent = '';
    formErr.textContent = '';
  }

  function handle(action) {
    clearErrors();
    try {
      if (action === 'register') {
        store.register(email.value, password.value, name.value);
      } else if (action === 'reset') {
        store.requestPasswordReset(email.value);
        toast('Код отправлен на ' + email.value + ' (демо: проверьте консоль)');
        // Переходим к вводу нового пароля
        mode = 'reset-confirm';
        updateModeUI();
      } else if (action === 'reset-confirm') {
        store.confirmPasswordReset(email.value, password.value);
        toast('Пароль изменён! Войдите с новым паролем.');
        mode = 'login';
        updateModeUI();
        password.value = '';
      } else {
        store.loginWithPassword(email.value, password.value);
      }
      onDone();
    } catch (err) {
      const msg = err.message;
      if (/не найден/i.test(msg)) {
        // Аккаунта нет — предлагаем сразу перейти к регистрации.
        emailErr.textContent = msg;
        mode = 'register';
        updateModeUI();
        emailErr.textContent = 'Аккаунт не найден. Заполните имя и нажмите «Зарегистрироваться».';
        name.focus();
      } else if (msg.includes('email')) emailErr.textContent = msg;
      else if (msg.includes('Пароль') || msg.includes('пароль')) passErr.textContent = msg;
      else if (msg.includes('имя') || msg.includes('Имя')) nameErr.textContent = msg;
      else if (msg.includes('код') || msg.includes('Код')) passErr.textContent = msg;
      else formErr.textContent = msg;
    }
  }

  const form = el('form', {
    onsubmit: (e) => {
      e.preventDefault();
      handle(mode);
    },
  },
    el('div', { class: 'field' },
      el('label', { for: 'email' }, 'Email'),
      email,
      emailErr,
    ),
    el('div', { class: 'field' },
      el('label', { for: 'password' }, 'Пароль'),
      password,
      passErr,
    ),
    nameField,
    formErr,
    el('div', { class: 'auth-actions' },
      submitBtn,
      toggleBtn,
      forgotBtn,
    ),
  );

  /* --- Сохранённые аккаунты: быстрый вход в один клик --- */
  const savedAccounts = store.listAccounts();
  const savedBlock = savedAccounts.length
    ? el('div', { class: 'saved-accounts' },
        el('p', { class: 'saved-title' }, 'Сохранённые аккаунты'),
        ...savedAccounts.map((acc) =>
          el('button', {
            class: 'saved-acc',
            type: 'button',
            onclick: () => {
              mode = 'login';
              updateModeUI();
              email.value = acc.email;
              password.focus();
              clearErrors();
            },
          },
            el('span', { class: 'avatar' }, initials(acc.name)),
            el('span', { class: 'saved-acc-text' },
              el('strong', {}, acc.name),
              el('span', { class: 'muted small' }, acc.email),
            ),
            el('span', { class: 'saved-acc-go' }, '→'),
          ),
        ),
      )
    : null;

  /* --- Предупреждение, если браузер не сохраняет данные --- */
  const persistWarn = store.isStoragePersistent()
    ? null
    : el('p', { class: 'warn-box', role: 'alert' },
        '⚠️ Браузер блокирует постоянное хранилище. Аккаунт будет действовать только до закрытия вкладки. ' +
        'Откройте страницу в обычном окне (не в приватном режиме) или разрешите cookies.',
      );

  const wrap = el('div', { class: 'login-wrap' },
    el('div', { class: 'login-card fade-up' },
      el('div', { class: 'brand', style: 'margin-bottom:1.25rem' },
        el('i', { class: 'dot' }), 'Knowledge ', el('span', { class: 'accent' }, 'Wars'),
      ),
      titleEl,
      subtitleEl,
      persistWarn,
      savedBlock,
      form,
      el('button', {
        class: 'btn btn-ghost guest-entry',
        type: 'button',
        onclick: () => { store.startGuest(); onDone(); },
      }, 'Пробная игра без регистрации'),
      el('p', { class: 'muted', style: 'font-size:0.75rem;margin-top:1rem' },
        'Аккаунт и прогресс сохраняются в этом браузере — можно вернуться в любой момент.',
      ),
    ),
  );

  setTimeout(() => (savedAccounts.length ? password : email).focus(), 60);
  updateModeUI();

  return wrap;
}

/* ---------------- Карта знаний ---------------- */
export function MapView({ go }) {
  const wrap = el('div', { class: 'campaign fade-up' });
  const grid = el('div', { class: 'map-grid' });
  const subject = store.getSubject();

  loadSubject(subject).then((topics) => {
    const captured = store.capturedCount();
    const user = store.getState().user;
    const recommended = topics.find((topic, i) => {
      const row = Math.floor(i / 5);
      const col = i % 5;
      const key = makeCellKey(row, col);
      return !store.isCaptured(topic.id) && !store.isEnemyCell(key)
        && (store.isStartCell(key) || hasCapturedNeighbour(row, col, topics));
    });
    const goals = [
      { title: 'Первый захват', total: 1 },
      { title: 'Закрепись на карте', total: 5 },
      { title: 'Освой территорию', total: 12 },
      { title: 'Завоюй всю карту', total: topics.length },
    ];
    const goal = goals.find((item) => captured < item.total);
    const rank = captured >= topics.length ? 'Мастер карты'
      : captured >= 12 ? 'Стратег' : captured >= 5 ? 'Разведчик' : captured > 0 ? 'Проводник' : 'Новичок';

    wrap.append(
      el('section', { class: 'campaign-header', 'aria-labelledby': 'campaign-title' },
        el('div', {},
          el('a', { class: 'campaign-home', href: '/landing.html' }, '← Главный экран'),
          el('h1', { id: 'campaign-title' }, 'Карта знаний'),
          el('p', {}, `${subjectLabel(subject)} · ${topics.length} клеток · ${rank}`),
        ),
        el('button', {
          class: 'btn btn-ghost',
          type: 'button',
          onclick: () => go({ view: 'online' }),
        }, 'Дуэль с другом'),
      ),
      el('section', { class: 'mission', 'aria-labelledby': 'mission-title' },
        el('div', {},
          el('p', { class: 'mission-label' }, 'Цель похода'),
          el('h2', { id: 'mission-title' }, goal?.title ?? 'Карта завоёвана'),
          el('p', {}, !goal ? 'Выбери другой предмет или сыграй с другом.'
            : !captured ? 'Прочитай первый урок и дай 8 верных ответов из 10.'
              : recommended ? `Следующая клетка · ${recommended.title}` : 'Выбери на карте клетку соперника и отбей её в дуэли.'),
        ),
        el('div', { class: 'mission-controls' },
          goal ? el('label', { class: 'mission-progress' },
            el('span', {}, `Захвачено ${captured} из ${goal.total}`),
            el('progress', { max: goal.total, value: captured }),
          ) : null,
          recommended ? el('button', { type: 'button', class: 'btn btn-primary',
            onclick: () => go({ view: 'topic', topicId: recommended.id }),
          }, !captured ? 'Начать первую миссию' : 'К следующей клетке') : null,
        ),
      ),
      el('div', { class: 'stats-row' },
        stat('Захвачено', `${captured}/${topics.length}`),
        stat('Очки', user.points),
        stat('Серия', user.streak + ' дн.'),
        stat('Точность', bestAvg(topics) + '%'),
      ),
      el('div', { class: 'campaign-board' }, grid),
      el('div', { class: 'map-legend' },
        el('span', {}, el('i', { class: 'start' }), 'Старт'),
        el('span', {}, el('i', { class: 'mine' }), 'Твоя клетка'),
        el('span', {}, el('i', { class: 'enemy' }), 'Занято соперником'),
        el('span', {}, el('i', { class: 'locked' }), 'Закрыто'),
      ),
    );

    topics.forEach((topic, i) => {
      const row = Math.floor(i / 5);
      const col = i % 5;
      const key = makeCellKey(row, col);
      const progress = store.getProgress(topic.id);
      const enemyName = store.cellOwnerName(key);
      const enemy = enemyName ? { name: enemyName } : null;

      const unlocked = store.isStartCell(key) || progress.captured || hasCapturedNeighbour(row, col, topics);

      let cls = 'cell';
      if (progress.captured) cls += ' mine';
      else if (enemy) cls += ' enemy';
      else if (!unlocked) cls += ' locked';
      if (store.isStartCell(key)) cls += ' start';
      if (recommended && recommended.id === topic.id) cls += ' next';

      const pct = progress.captured ? 100 : progress.best;

      grid.append(el('button', {
        class: cls,
        type: 'button',
        'aria-label': `${topic.title}: ${progress.captured ? 'захвачено' : enemy ? 'занято ' + enemy.name : unlocked ? 'доступно' : 'закрыто'}, прогресс ${pct}%`,
        onclick: () => {
          if (enemy) {
            // Клетку занимает соперник — её можно отбить только в дуэли.
            go({ view: 'duel', topicId: topic.id, cellKey: key });
            return;
          }
          if (!unlocked) return toast('Сначала захвати соседнюю клетку');
          // Сначала открываем урок, потом квиз
          go({ view: 'topic', topicId: topic.id });
        },
      },
        el('span', { class: 'cell-inner' },
          el('span', { class: 'icon' }, topic.icon),
          el('span', { class: 'name' }, topic.title),
          el('span', { class: 'meta' },
            progress.captured
              ? '✓ захвачено'
              : enemy
                ? '⚔ дуэль'
                : progress.best > 0
                  ? `${pct}%`
                  : unlocked ? 'начать' : '—',
          ),
          enemy && !progress.captured ? el('span', { class: 'owner' }, enemy.name) : null,
          recommended && recommended.id === topic.id ? el('span', { class: 'next-tag' }, 'далее') : null,
          !unlocked && !enemy
            ? el('span', { class: 'lock', html: '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>' })
            : null,
        ),
        el('span', { class: 'bar' }, el('i', { style: `width:${pct}%` })),
      ));
    });
  }).catch((e) => {
    wrap.append(el('p', { class: 'err' }, 'Ошибка загрузки карты: ' + e.message));
  });

  return wrap;
}

function stat(k, v) {
  return el('div', { class: 'stat' },
    el('div', { class: 'k' }, k),
    el('div', { class: 'v' }, String(v)),
  );
}

/** Средняя лучшая точность по предмету. */
function bestAvg(topics) {
  const scores = topics.map((t) => store.getProgress(t.id).best).filter((b) => b > 0);
  if (!scores.length) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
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

function hasCapturedNeighbour(row, col, topics) {
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  return dirs.some(([dr, dc]) => {
    const r = row + dr;
    const c = col + dc;
    if (r < 0 || r > 4 || c < 0 || c > 4) return false;
    const t = topics[r * 5 + c];
    return t && store.isCaptured(t.id);
  });
}

/* ---------------- Экран темы (урок + квиз) ---------------- */
/**
 * Разбирает текст урока на блоки и превращает в DOM.
 * Поддерживает:
 *   ```lang ... ```   — блок кода (с подсветкой строк)
 *   ## Заголовок      — подзаголовок
 *   - пункт           — маркированный список
 *   > текст           — важная заметка (callout)
 *   обычный абзац     — параграф
 */
function renderLesson(text) {
  const nodes = [];
  const lines = String(text).replace(/\r/g, '').split('\n');
  let i = 0;

  const flushParagraph = (buf) => {
    const body = buf.join('\n').trim();
    if (!body) return;
    // Внутри абзаца одиночные переводы строки сохраняем как <br>
    const p = el('p', {});
    body.split('\n').forEach((line, idx) => {
      if (idx) p.append(el('br'));
      p.append(document.createTextNode(line));
    });
    nodes.push(p);
  };

  let para = [];

  while (i < lines.length) {
    const line = lines[i];

    // Блок кода (``` или ~~~)
    if (/^\s*(```|~~~)/.test(line)) {
      flushParagraph(para);
      para = [];
      const fence = line.trim().slice(0, 3);
      const lang = line.trim().slice(3).trim();
      i++;
      const code = [];
      while (i < lines.length && !lines[i].trim().startsWith(fence)) {
        code.push(lines[i]);
        i++;
      }
      i++; // закрывающий фенс
      nodes.push(
        el('div', { class: 'code-block' },
          lang ? el('div', { class: 'code-lang' }, lang) : null,
          el('pre', {}, el('code', {}, code.join('\n'))),
        ),
      );
      continue;
    }

    // Подзаголовок
    if (/^##\s+/.test(line)) {
      flushParagraph(para);
      para = [];
      nodes.push(el('h4', { class: 'lesson-h' }, line.replace(/^##\s+/, '')));
      i++;
      continue;
    }

    // Заметка
    if (/^>\s?/.test(line)) {
      flushParagraph(para);
      para = [];
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      const noteBody = el('div', {});
      buf.forEach((l, idx) => {
        if (idx) noteBody.append(el('br'));
        noteBody.append(document.createTextNode(l));
      });
      nodes.push(el('div', { class: 'lesson-note' },
        el('span', { class: 'lesson-note-ico', 'aria-hidden': 'true' }, '💡'),
        noteBody,
      ));
      continue;
    }

    // Список
    if (/^\s*[-•]\s+/.test(line)) {
      flushParagraph(para);
      para = [];
      const items = [];
      while (i < lines.length && /^\s*[-•]\s+/.test(lines[i])) {
        items.push(el('li', {}, lines[i].replace(/^\s*[-•]\s+/, '')));
        i++;
      }
      nodes.push(el('ul', { class: 'lesson-list' }, ...items));
      continue;
    }

    // Пустая строка — граница абзаца
    if (!line.trim()) {
      flushParagraph(para);
      para = [];
      i++;
      continue;
    }

    para.push(line);
    i++;
  }

  flushParagraph(para);
  return nodes;
}

export function TopicView({ go, topicId }) {
  const wrap = el('div', { class: 'fade-up' });
  let topic = null;

  loadSubject(store.getSubject()).then((topics) => {
    topic = topics.find((t) => t.id === topicId);
    if (!topic) {
      wrap.append(el('p', { class: 'err' }, 'Тема не найдена'));
      return;
    }
    renderTheory();
  });

  function renderTheory() {
    const theory = topic.theory || 'Теория для этой темы пока не добавлена. Ожидайте обновления!';
    const progress = store.getProgress(topic.id);
    wrap.replaceChildren(
      el('div', { class: 'quiz-wrap' },
        el('div', { class: 'page-head-bar' },
          el('button', { class: 'back-link', onclick: () => go({ view: 'map' }) }, '← К карте'),
        ),
        el('div', { class: 'page-head', style: 'margin-bottom:0' },
          el('div', { class: 'quiz-head-row' },
            el('div', {},
              el('h2', { style: 'margin:0' }, `${topic.icon} ${topic.title}`),
              el('p', { style: 'margin:0.25rem 0 0' },
                progress.captured
                  ? 'Клетка захвачена · можно улучшить результат'
                  : progress.best > 0
                    ? `Лучший результат: ${progress.best}% · нужно 80%`
                    : 'Прочитай урок и ответь на 10 вопросов',
              ),
            ),
          ),
        ),
        el('div', { class: 'card-panel theory-panel' },
          el('div', { class: 'theory-content' },
            el('h3', {}, '📖 Теория'),
            ...renderLesson(theory),
          ),
          el('div', { class: 'auth-actions', style: 'margin-top:1.5rem' },
            el('button', { class: 'btn btn-primary', onclick: () => go({ view: 'quiz', topicId: topic.id }) }, 'Перейти к вопросам →'),
            el('button', { class: 'btn btn-ghost', onclick: () => go({ view: 'map' }) }, 'Вернуться на карту'),
          ),
        ),
      ),
    );
  }

  return wrap;
}

/* ---------------- Квиз ---------------- */

export function QuizView({ go, topicId }) {
  const wrap = el('div', { class: 'fade-up' });
  let topic = null;
  let index = 0;
  const chosen = [];   // выбранный вариант для каждого вопроса (undefined = не отвечен)

  loadSubject(store.getSubject()).then((topics) => {
    topic = topics.find((t) => t.id === topicId);
    if (!topic) {
      wrap.append(el('p', { class: 'err' }, 'Тема не найдена'));
      return;
    }
    renderQuestion();
  });

  const progressBar = el('div', { class: 'quiz-progress' });
  const panel = el('div', { class: 'card-panel' });
  const title = el('h2', { class: 'quiz-title' });
  const navButtons = el('div', { class: 'quiz-nav' });

  wrap.append(
    el('div', { class: 'quiz-wrap' },
      el('div', { class: 'page-head-bar' },
        el('button', { class: 'back-link', onclick: () => go({ view: 'map' }) }, '← К карте'),
        el('button', { class: 'back-link', onclick: () => go({ view: 'topic', topicId }), title: 'Повторить теорию' }, '📖 Теория'),
      ),
      el('div', { class: 'quiz-head' },
        el('div', { class: 'quiz-head-row' }, title, progressBar),
      ),
      panel,
      navButtons,
    ),
  );

  function correctCount() {
    return chosen.reduce((acc, c, i) => (c !== undefined && c === topic.questions[i].a ? acc + 1 : acc), 0);
  }

  function isLast() {
    return index === topic.questions.length - 1;
  }

  let advanceTimer = null;
  let countdownTimer = null;

  function clearTimers() {
    if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
    if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
  }

  function renderQuestion() {
    clearTimers();
    const q = topic.questions[index];
    title.textContent = `${topic.title} · ${index + 1}/${topic.questions.length}`;
    progressBar.replaceChildren(
      ...topic.questions.map((_, i) =>
        el('i', {
          class: chosen[i] === undefined ? '' : (chosen[i] === topic.questions[i].a ? 'done' : 'bad'),
        }),
      ),
    );

    const answered = chosen[index] !== undefined;

    const optionNodes = q.o.map((text, i) =>
      el('button', {
        class: 'option',
        type: 'button',
        disabled: answered,
        onclick: (e) => answer(i, e.currentTarget),
      },
        el('span', { class: 'key' }, 'ABCD'[i]),
        el('span', {}, text),
      ),
    );

    if (answered) {
      optionNodes.forEach((b, i) => {
        if (i === q.a) b.classList.add('correct');
        else if (i === chosen[index]) b.classList.add('wrong');
      });
    }

    // replaceChildren(null) вставил бы текст «null» — поэтому фильтруем.
    panel.replaceChildren(
      ...[
        el('p', { class: 'q' }, q.q),
        el('div', { class: 'options' }, ...optionNodes),
        answered
          ? el('div', { class: `explanation ${chosen[index] === q.a ? 'ok' : 'bad'}` },
              el('strong', {}, chosen[index] === q.a ? 'Верно! ' : 'Неверно. '),
              q.explanation
                ? q.explanation
                : `Правильный ответ: ${q.o[q.a]}.`,
            )
          : null,
      ].filter(Boolean),
    );

    const prevBtn = el('button', {
      class: 'btn btn-ghost',
      type: 'button',
      disabled: index === 0,
      onclick: () => { index--; renderQuestion(); },
    }, '← Назад');

    const nextBtn = el('button', {
      class: 'btn btn-primary',
      type: 'button',
      disabled: !answered,
      onclick: () => {
        if (isLast()) renderResult();
        else { index++; renderQuestion(); }
      },
    }, isLast() ? 'Завершить' : 'Вперед →');

    navButtons.replaceChildren(prevBtn, nextBtn);
  }

  function answer(choice, node) {
    const q = topic.questions[index];
    chosen[index] = choice;

    const buttons = [...panel.querySelectorAll('.option')];
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.a) b.classList.add('correct');
      else if (i === choice) b.classList.add('wrong');
    });
    node.classList.add(choice === q.a ? 'correct' : 'wrong');

    const expl = el('div', { class: `explanation ${choice === q.a ? 'ok' : 'bad'}` },
      el('strong', {}, choice === q.a ? 'Верно! ' : 'Неверно. '),
      q.explanation ? q.explanation : `Правильный ответ: ${q.o[q.a]}.`,
    );
    panel.append(expl);

    const nextBtn = navButtons.querySelector('.btn-primary');
    if (nextBtn) nextBtn.disabled = false;

    progressBar.replaceChildren(
      ...topic.questions.map((_, i) =>
        el('i', {
          class: chosen[i] === undefined ? '' : (chosen[i] === topic.questions[i].a ? 'done' : 'bad'),
        }),
      ),
    );

    // Автопереход к следующему вопросу через несколько секунд
    if (!isLast()) {
      const DELAY = 2; // секунд
      let left = DELAY;
      const hint = el('p', { class: 'auto-next' },
        el('span', { class: 'auto-next-text' }, `Следующий вопрос через ${Math.ceil(left)}…`),
        el('button', {
          class: 'auto-next-cancel',
          type: 'button',
          onclick: () => {
            clearTimers();
            if (hint.isConnected) hint.replaceChildren(el('span', { class: 'auto-next-text' }, 'Автопереход отменён'));
          },
        }, 'Отменить'),
      );
      panel.append(hint);

      countdownTimer = setInterval(() => {
        left -= 0.1;
        const textNode = hint.querySelector('.auto-next-text');
        if (textNode && left > 0) textNode.textContent = `Следующий вопрос через ${Math.ceil(left)}…`;
      }, 100);

      advanceTimer = setTimeout(() => {
        clearTimers();
        if (!hint.isConnected) return; // пользователь уже ушёл/перешёл вручную
        index++;
        renderQuestion();
      }, DELAY * 1000);
    }
  }

  function renderResult() {
    const total = topic.questions.length;
    const correct = correctCount();
    const result = store.submitAttempt(topic.id, correct, total);
    const win = result.pct >= PASS_RATIO * 100;
    title.textContent = topic.title;
    progressBar.replaceChildren(
      ...topic.questions.map((_, i) =>
        el('i', { class: chosen[i] === topic.questions[i].a ? 'done' : 'bad' }),
      ),
    );

    if (result.justCaptured) {
      confetti();
      toast('Клетка захвачена! +150 очков');
    }

    navButtons.replaceChildren();

    panel.replaceChildren(
      el('div', { class: `result ${win ? 'win' : 'lose'}` },
        el('div', { class: 'score' }, `${correct}/${total}`),
        el('div', { class: 'verdict' }, result.justCaptured ? 'Клетка захвачена!' : win ? 'Миссия выполнена'
          : result.captured ? 'Клетка остаётся твоей' : 'До захвата ещё один шаг'),
        el('p', { class: 'hint' },
          win
            ? `Точность ${result.pct}% · +${result.gained} очков`
            : `Нужно 80% (8 из ${total}). Твой лучший результат: ${store.getProgress(topic.id).best}%`,
        ),
        el('div', { class: 'actions' },
          el('button', { class: 'btn btn-primary', onclick: () => go({ view: 'map' }) }, result.justCaptured ? 'Дальше по карте' : 'К карте'),
          !win ? el('button', { class: 'btn', onclick: () => go({ view: 'quiz', topicId: topic.id }) }, 'Ещё раз') : null,
          el('button', { class: 'btn btn-ghost', onclick: () => go({ view: 'topic', topicId: topic.id }) }, 'Повторить урок'),
        ),
      ),
    );
  }

  wrap.destroy = clearTimers;
  return wrap;
}

export function ProfileView({ go }) {
  const user = store.getState().user;
  const captured = store.capturedCount();

  return el('div', { class: 'fade-up' },
    el('div', { class: 'page-head' },
      el('h2', {}, 'Профиль'),
      el('p', {}, 'Твой прогресс и достижения'),
    ),
    el('div', { class: 'panel' },
      el('div', { class: 'profile-top' },
        el('div', { class: 'avatar', style: `background:${user.color};color:#04070f` }, initials(user.name)),
        el('div', { style: 'min-width:0' },
          el('h2', {}, user.name),
          el('p', { class: 'muted', style: 'margin:0.15rem 0 0;font-size:0.85rem;overflow:hidden;text-overflow:ellipsis' },
            user.email ?? 'Гостевой режим',
          ),
        ),
      ),
      el('div', { class: 'stats-row', style: 'margin-bottom:0' },
        stat('Захвачено', `${captured}/25`),
        stat('Очки', user.points),
        stat('Streak', user.streak + ' дн.'),
        stat('Прогресс', Math.round((captured / 25) * 100) + '%'),
      ),
    ),
    el('div', { class: 'panel' },
      el('h3', { class: 'panel-title' }, '⚡ Быстрые действия'),
      el('p', { class: 'panel-desc' }, 'Продолжи игру, измени настройки или выйди из аккаунта.'),
      el('div', { class: 'profile-actions' },
        el('button', { class: 'btn btn-primary', onclick: () => go({ view: 'map' }) }, '▶ Продолжить игру'),
        el('button', { class: 'btn', onclick: () => go({ view: 'leaderboard' }) }, '🏆 Рейтинг'),
        el('button', { class: 'btn', onclick: () => go({ view: 'settings' }) }, '⚙️ Настройки'),
        el('button', {
          class: 'btn btn-ghost',
          onclick: () => { store.logout(); go({ view: 'login' }); },
        }, 'Выйти'),
      ),
    ),
    el('div', { class: 'panel' },
      el('h3', { class: 'panel-title' }, '💾 Данные'),
      el('p', { class: 'panel-desc' },
        'Аккаунт и прогресс сохраняются в этом браузере. Сброс удалит все захваченные клетки и очки.',
      ),
      el('button', {
        class: 'btn btn-danger',
        onclick: () => {
          if (confirm('Сбросить весь прогресс? Это действие нельзя отменить.')) {
            store.resetAll();
            go({ view: 'login' });
          }
        },
      }, 'Сбросить прогресс'),
    ),
  );
}

/* ---------------- Лидерборд ---------------- */
export function LeaderboardView({ go }) {
  const rows = store.leaderboard();
  const list = el('div', { class: 'lb-list' });

  rows.forEach((r, i) => {
    const rank = i + 1;
    list.append(
      el('div', {
        class: `lb-row${r.isMe ? ' me' : ''}${rank <= 3 ? ' top' + rank : ''}`,
      },
        el('span', { class: 'rank' }, String(rank).padStart(2, '0')),
        el('span', { class: 'who' },
          el('i', { class: 'avatar', style: `background:${r.color};color:#04070f` }, initials(r.name)),
          el('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, r.name),
          r.isMe ? el('span', { class: 'you' }, 'ТЫ') : null,
        ),
        el('span', { class: 'cells' }, `${r.captured} клеток`),
        el('span', { class: 'pts' }, r.points.toLocaleString('ru-RU')),
      ),
    );
  });

  const me = rows.find((r) => r.isMe);
  const myRank = me ? rows.indexOf(me) + 1 : null;

  return el('div', { class: 'fade-up' },
    el('div', { class: 'page-head' },
      el('h2', {}, 'Рейтинг'),
      el('p', {}, myRank ? `Ты на ${myRank} месте из ${rows.length}` : 'Топ-10 игроков по очкам'),
    ),
    el('div', { class: 'panel' }, list),
    el('div', { class: 'auth-actions', style: 'margin-top:1rem' },
      el('button', { class: 'btn btn-primary', onclick: () => go({ view: 'map' }) }, '▶ Захватить больше клеток'),
      el('button', { class: 'btn btn-ghost', onclick: () => go({ view: 'profile' }) }, 'Мой профиль'),
    ),
  );
}


/* ---------------- Настройки ---------------- */
export function SettingsView({ go }) {
  const wrap = el('div', { class: 'fade-up' });
  const user = store.getState().user;
  const isGuest = !user?.email;

  const savedTheme = getItem('kw:theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  /* --- Тема --- */
  const themeBtn = el('button', {
    class: 'btn',
    onclick: () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      setItem('kw:theme', next);
      themeBtn.textContent = next === 'dark' ? 'Тёмная 🌙' : 'Светлая ☀️';
      toast(`Тема: ${next === 'dark' ? 'Тёмная' : 'Светлая'}`);
    },
  }, savedTheme === 'dark' ? 'Тёмная 🌙' : 'Светлая ☀️');

  wrap.append(
    el('div', { class: 'page-head' },
      el('h2', {}, 'Настройки'),
      el('p', {}, 'Оформление, аккаунт и безопасность'),
    ),
    el('div', { class: 'panel' },
      el('h3', { class: 'panel-title' }, '🎨 Оформление'),
      el('div', { class: 'setting-row' },
        el('div', {},
          el('label', { class: 'setting-label' }, 'Тема интерфейса'),
          el('p', { class: 'muted small', style: 'margin:0.15rem 0 0' }, 'Переключается мгновенно и запоминается'),
        ),
        themeBtn,
      ),
    ),
  );

  /* --- Гость: предложение создать аккаунт --- */
  if (isGuest) {
    const gEmail = el('input', { type: 'email', placeholder: 'you@example.com', autocomplete: 'email' });
    const gPass = el('input', { type: 'password', placeholder: 'Минимум 6 символов', autocomplete: 'new-password' });
    const gName = el('input', { type: 'text', placeholder: 'Как тебя зовут?', maxlength: '24', value: user?.name === 'Гость' ? '' : (user?.name || '') });
    const gErr = el('p', { class: 'err', role: 'alert' });

    const form = el('form', {
      onsubmit: (e) => {
        e.preventDefault();
        gErr.textContent = '';
        try {
          store.upgradeGuest(gEmail.value, gPass.value, gName.value);
          toast('Аккаунт создан — прогресс сохранён!');
          go({ view: 'map' });
        } catch (err) {
          gErr.textContent = err.message;
        }
      },
    },
      el('div', { class: 'field' }, el('label', {}, 'Имя'), gName),
      el('div', { class: 'field' }, el('label', {}, 'Email'), gEmail),
      el('div', { class: 'field' }, el('label', {}, 'Пароль'), gPass),
      gErr,
      el('div', { style: 'margin-top:1rem' },
        el('button', { class: 'btn btn-primary', type: 'submit' }, 'Создать аккаунт'),
      ),
    );

    wrap.append(
      el('div', { class: 'panel' },
        el('h3', { class: 'panel-title' }, '👤 Ты играешь как гость'),
        el('p', { class: 'panel-desc' },
          `Прогресс сохранён в этом браузере (${store.capturedCount()} клеток, ${user?.points ?? 0} очков). Создай аккаунт, чтобы привязать его к своему профилю.`,
        ),
        form,
      ),
      el('div', { class: 'panel' },
        el('h3', { class: 'panel-title' }, 'ℹ️ О приложении'),
        el('p', { class: 'panel-desc', style: 'margin:0' },
          'Knowledge Wars · MVP. 6 предметов × 25 тем × 10 вопросов. Данные хранятся локально в браузере.',
        ),
      ),
    );
    return wrap;
  }

  /* --- Профиль --- */
  const nameInput = el('input', { type: 'text', value: user.name || '', maxlength: '24' });
  const emailInput = el('input', { type: 'email', value: user.email || '', disabled: true });

  wrap.append(
    el('div', { class: 'panel' },
      el('h3', { class: 'panel-title' }, '👤 Профиль'),
      el('div', { class: 'field' }, el('label', {}, 'Имя'), nameInput),
      el('div', { class: 'field' },
        el('label', {}, 'Email'),
        emailInput,
        el('p', { class: 'muted small', style: 'margin:0.2rem 0 0' }, 'Email изменить нельзя'),
      ),
      el('div', { style: 'margin-top:1rem' },
        el('button', {
          class: 'btn btn-primary',
          onclick: () => {
            try {
              store.updateProfile({ name: nameInput.value });
              toast('Имя сохранено');
            } catch (err) {
              toast(err.message);
            }
          },
        }, 'Сохранить имя'),
      ),
    ),
  );

  /* --- Пароль --- */
  const oldPass = el('input', { type: 'password', placeholder: 'Текущий пароль', autocomplete: 'current-password' });
  const newPass = el('input', { type: 'password', placeholder: 'Новый пароль (мин. 6)', autocomplete: 'new-password' });
  const newPass2 = el('input', { type: 'password', placeholder: 'Повтори новый пароль', autocomplete: 'new-password' });
  const passMsg = el('p', { class: 'err', role: 'alert' });

  wrap.append(
    el('div', { class: 'panel' },
      el('h3', { class: 'panel-title' }, '🔒 Безопасность'),
      el('div', { class: 'field' }, el('label', {}, 'Текущий пароль'), oldPass),
      el('div', { class: 'field' }, el('label', {}, 'Новый пароль'), newPass),
      el('div', { class: 'field' }, el('label', {}, 'Повторите новый пароль'), newPass2),
      passMsg,
      el('div', { style: 'margin-top:1rem' },
        el('button', {
          class: 'btn btn-primary',
          onclick: () => {
            passMsg.textContent = '';
            passMsg.style.color = '';
            if (newPass.value !== newPass2.value) {
              passMsg.textContent = 'Пароли не совпадают';
              return;
            }
            try {
              store.changePassword(oldPass.value, newPass.value);
              oldPass.value = newPass.value = newPass2.value = '';
              passMsg.style.color = 'var(--green)';
              passMsg.textContent = 'Пароль изменён';
              toast('Пароль обновлён');
            } catch (err) {
              passMsg.textContent = err.message;
            }
          },
        }, 'Сменить пароль'),
      ),
      el('p', { class: 'muted small', style: 'margin-top:1rem' },
        'Пароль хранится в хешированном виде в localStorage.',
      ),
    ),
    el('div', { class: 'panel' },
      el('h3', { class: 'panel-title' }, '🚪 Аккаунт'),
      el('div', { class: 'setting-row' },
        el('div', {},
          el('label', { class: 'setting-label' }, 'Выйти из аккаунта'),
          el('p', { class: 'muted small', style: 'margin:0.15rem 0 0' }, 'Прогресс сохранится — сможешь вернуться'),
        ),
        el('button', {
          class: 'btn',
          onclick: () => {
            store.logout();
            toast('Вы вышли из аккаунта');
            go({ view: 'login' });
          },
        }, 'Выйти'),
      ),
    ),
    el('div', { class: 'panel' },
      el('h3', { class: 'panel-title' }, '⚠️ Опасная зона'),
      el('div', { class: 'setting-row' },
        el('div', {},
          el('label', { class: 'setting-label' }, 'Сброс прогресса'),
          el('p', { class: 'muted small', style: 'margin:0.15rem 0 0' }, 'Удаляет все захваченные клетки и очки'),
        ),
        el('button', {
          class: 'btn btn-danger',
          onclick: () => {
            if (!confirm('Сбросить весь прогресс? Это действие нельзя отменить.')) return;
            store.resetAll();
            toast('Прогресс сброшен');
            go({ view: 'login' });
          },
        }, 'Сбросить'),
      ),
    ),
  );

  return wrap;
}

/* ---------------- Дуэли за клетку ---------------- */

/**
 * Экран дуэли.
 * route: { view:'duel' } — лобби
 *        { view:'duel', cellKey, topicId } — создать комнату на этой клетке
 *        { view:'duel', roomCode } — комната/матч
 */
export function DuelView({ go, topicId, cellKey, roomCode }) {
  const wrap = el('div', { class: 'fade-up' });
  if (roomCode) renderRoom(roomCode);
  else renderLobby();
  return wrap;

  /* ================= Лобби ================= */

  function renderLobby() {
    const user = store.getState().user;
    const subject = store.getSubject();

    const cellSelect = el('select', { class: 'field-select', 'aria-label': 'Клетка для дуэли' });
    const passInput = el('input', { type: 'text', placeholder: 'Пароль комнаты (мин. 3)', maxlength: '24' });
    const nameInput = el('input', { type: 'text', placeholder: 'Твоё имя', maxlength: '24', value: user?.name || 'Игрок 1' });
    const createErr = el('p', { class: 'err', role: 'alert' });

    loadSubject(subject).then((topics) => {
      cellSelect.replaceChildren(
        ...topics.map((t, i) => {
          const key = cellKey_of(i);
          const owner = store.cellOwnerName(key);
          const mine = store.getProgress(t.id).captured;
          return el('option', {
            value: `${key}|${t.id}`,
            selected: cellKey === key && topicId === t.id ? true : null,
          }, `${t.title}${owner ? ' · ' + owner : mine ? ' · твоя' : ''}`);
        }),
      );
    }).catch(() => {
      cellSelect.replaceChildren(el('option', { value: '' }, 'Не удалось загрузить темы'));
    });

    const createForm = el('form', {
      onsubmit: (e) => {
        e.preventDefault();
        createErr.textContent = '';
        try {
          const [key, tid] = String(cellSelect.value || '').split('|');
          if (!tid) throw new Error('Выбери клетку на карте');
          const room = duels.createRoom({
            topicId: tid,
            cellKey: key,
            subject,
            password: passInput.value,
            hostName: nameInput.value || user?.name || 'Игрок 1',
            ownerId: store.cellOwner(key),
            ownerName: store.cellOwnerName(key),
          });
          toast(`Комната ${room.code} создана`);
          go({ view: 'duel', roomCode: room.code });
        } catch (err) {
          createErr.textContent = err.message;
        }
      },
    },
      el('div', { class: 'field' }, el('label', {}, 'Клетка'), cellSelect),
      el('div', { class: 'field' }, el('label', {}, 'Пароль комнаты'), passInput),
      el('div', { class: 'field' }, el('label', {}, 'Твоё имя'), nameInput),
      createErr,
      el('div', { style: 'margin-top:1rem' },
        el('button', { class: 'btn btn-primary', type: 'submit' }, '⚔ Создать комнату'),
      ),
    );

    const codeInput = el('input', { type: 'text', placeholder: 'KW-XXXX', maxlength: '8' });
    const joinPass = el('input', { type: 'password', placeholder: 'Пароль комнаты' });
    const joinName = el('input', { type: 'text', placeholder: 'Твоё имя', maxlength: '24', value: user?.name || 'Игрок 2' });
    const joinErr = el('p', { class: 'err', role: 'alert' });

    const joinForm = el('form', {
      onsubmit: (e) => {
        e.preventDefault();
        joinErr.textContent = '';
        try {
          const room = duels.joinRoom(codeInput.value, joinPass.value, joinName.value);
          toast(`Ты в комнате ${room.code}`);
          go({ view: 'duel', roomCode: room.code });
        } catch (err) {
          joinErr.textContent = err.message;
        }
      },
    },
      el('div', { class: 'field' }, el('label', {}, 'Код комнаты'), codeInput),
      el('div', { class: 'field' }, el('label', {}, 'Пароль'), joinPass),
      el('div', { class: 'field' }, el('label', {}, 'Твоё имя'), joinName),
      joinErr,
      el('div', { style: 'margin-top:1rem' },
        el('button', { class: 'btn btn-primary', type: 'submit' }, 'Войти в дуэль'),
      ),
    );

    const active = duels.listRooms().filter((r) => r.status !== 'finished');
    const activeList = active.length
      ? el('div', { class: 'panel', style: 'margin-top:1rem' },
          el('h3', { class: 'panel-title' }, '🔥 Активные комнаты'),
          el('div', { class: 'room-list' },
            ...active.map((r) =>
              el('button', {
                class: 'room-row',
                type: 'button',
                onclick: () => go({ view: 'duel', roomCode: r.code }),
              },
                el('span', { class: 'room-code' }, r.code),
                el('span', { class: 'room-info' },
                  el('strong', {}, r.hostName + (r.guestName ? ' vs ' + r.guestName : ' · ждём соперника')),
                  el('span', { class: 'muted small' }, r.status === 'playing' ? 'идёт матч' : 'ожидание'),
                ),
                el('span', { class: 'saved-acc-go' }, '→'),
              ),
            ),
          ),
        )
      : null;

    wrap.replaceChildren(
      pageHead('Дуэли', 'Сразись за клетку — победитель забирает её у соперника'),
      el('div', { class: 'duel-banner' },
        el('span', { class: 'duel-banner-ico', 'aria-hidden': 'true' }, '⚔'),
        el('div', {},
          el('strong', {}, 'Как это работает'),
          el('p', {}, 'Оба игрока отвечают на 10 вопросов одной темы. Кто набрал больше — забирает клетку.'),
        ),
      ),
      el('div', { class: 'duel-grid' },
        el('div', { class: 'panel' },
          el('h3', { class: 'panel-title' }, '⚔ Создать комнату'),
          el('p', { class: 'panel-desc' }, 'Выбери клетку, поставь пароль и отправь код другу.'),
          createForm,
        ),
        el('div', { class: 'panel' },
          el('h3', { class: 'panel-title' }, '🔑 Войти по коду'),
          el('p', { class: 'panel-desc' }, 'Введи код и пароль комнаты от друга.'),
          joinForm,
        ),
      ),
      activeList,
    );
  }

  /* ================= Комната ================= */

  function renderRoom(code) {
    const room = duels.getRoom(code);
    if (!room) {
      wrap.replaceChildren(
        pageHead('Дуэль не найдена', 'Возможно, комната удалена'),
        el('div', { class: 'panel' },
          el('p', { class: 'panel-desc' }, 'Комнаты с таким кодом нет. Создай новую дуэль.'),
          el('button', { class: 'btn btn-primary', onclick: () => go({ view: 'duel' }) }, 'К дуэлям'),
        ),
      );
      return;
    }

    const statusBox = el('div', { class: 'duel-status' });
    const body = el('div', { class: 'duel-body' });
    const topicTitle = el('span', { class: 'muted small' }, 'загрузка клетки…');

    loadSubject(room.subject)
      .then((topics) => {
        const t = topics.find((x) => x.id === room.topicId);
        topicTitle.textContent = t ? t.title : room.topicId;
      })
      .catch(() => { topicTitle.textContent = room.topicId; });

    wrap.replaceChildren(
      pageHead('Дуэль ' + room.code, ''),
      el('div', { class: 'panel' },
        el('div', { class: 'duel-code-row' },
          el('div', { class: 'duel-code-main' },
            el('span', { class: 'muted small' }, 'Код комнаты'),
            el('strong', { class: 'duel-code-big' }, room.code),
          ),
          el('button', {
            class: 'btn btn-ghost',
            type: 'button',
            onclick: () => {
              const text = `Комната ${room.code}, пароль: ${room.password}`;
              if (navigator.clipboard?.writeText) {
                navigator.clipboard.writeText(text).then(
                  () => toast('Код и пароль скопированы'),
                  () => toast(text),
                );
              } else toast(text);
            },
          }, 'Копировать'),
        ),
        el('p', { class: 'duel-cell' }, '⚔ Клетка: ', topicTitle),
        statusBox,
        body,
      ),
    );

    paint();

    function currentRoom() {
      return duels.getRoom(code) || room;
    }

    function paint() {
      const r = currentRoom();
      const h = r.players.host;
      const g = r.players.guest;
      statusBox.replaceChildren(
        el('div', { class: 'duel-player' + (r.winner === 'host' ? ' win' : '') },
          el('span', { class: 'duel-name' }, h.name),
          el('span', { class: 'duel-score' }, h.score === null ? '—' : `${h.score}/${h.total}`),
        ),
        el('span', { class: 'duel-vs' }, 'VS'),
        el('div', { class: 'duel-player' + (r.winner === 'guest' ? ' win' : '') },
          el('span', { class: 'duel-name' }, g.name || 'ждём соперника'),
          el('span', { class: 'duel-score' }, g.score === null ? '—' : `${g.score}/${g.total}`),
        ),
      );
    }

    function paintBody() {
      const r = currentRoom();

      if (r.status === 'waiting') {
        body.replaceChildren(
          el('div', { class: 'duel-wait' },
            el('p', { class: 'panel-desc' },
              'Отправь другу код и пароль комнаты. Как только он войдёт — сможете сыграть оба. ' +
              'Ты можешь пройти свои вопросы прямо сейчас.'),
            el('div', { class: 'auth-actions' },
              el('button', {
                class: 'btn btn-primary',
                type: 'button',
                onclick: () => runQuiz('host'),
              }, '▶ Пройти мои 10 вопросов'),
              el('button', {
                class: 'btn btn-ghost',
                type: 'button',
                onclick: () => { paint(); paintBody(); },
              }, 'Обновить'),
            ),
          ),
        );
        return;
      }

      if (r.status === 'playing') {
        const hostDone = r.players.host.score !== null;
        const guestDone = r.players.guest.score !== null;
        if (hostDone && guestDone) {
          finish();
          return;
        }
        const slot = !hostDone ? 'host' : 'guest';
        const name = r.players[slot].name || (slot === 'host' ? 'Игрок 1' : 'Игрок 2');
        body.replaceChildren(
          el('div', { class: 'duel-wait' },
            el('p', { class: 'panel-desc' },
              `Сейчас отвечает ${name}. Вопросы одинаковые для обоих — 10 штук.`),
            el('div', { class: 'auth-actions' },
              el('button', {
                class: 'btn btn-primary',
                type: 'button',
                onclick: () => runQuiz(slot),
              }, '▶ Начать свои 10 вопросов'),
              el('button', {
                class: 'btn btn-ghost',
                type: 'button',
                onclick: () => { paint(); paintBody(); },
              }, 'Обновить'),
            ),
          ),
        );
        return;
      }

      finish();
    }

    function finish() {
      const r = currentRoom();
      const w = r.winner;
      const winnerName = w === 'host' ? r.players.host.name : w === 'guest' ? r.players.guest.name : null;

      // Победитель забирает клетку у соперника (один раз на комнату).
      if (w && !r.applied) {
        const res = store.claimCellFromRival(r.cellKey, r.topicId);
        duels.markApplied(r.code);
        if (res.ok) {
          confetti();
          toast(`Клетка отбита у ${res.ownerName}!`);
        }
      }

      body.replaceChildren(
        el('div', { class: 'duel-result' },
          el('div', { class: 'score' },
            `${r.players.host.score ?? 0} : ${r.players.guest.score ?? 0}`),
          el('div', { class: 'verdict' }, w === 'draw' ? 'Ничья 🤝' : `Победил ${winnerName}`),
          el('p', { class: 'hint' },
            w === 'draw'
              ? 'Клетка остаётся у владельца. Сыграйте ещё раз.'
              : 'Победитель забирает клетку.'),
          el('div', { class: 'actions' },
            el('button', { class: 'btn btn-primary', onclick: () => go({ view: 'map' }) }, 'К карте'),
            el('button', { class: 'btn btn-ghost', onclick: () => go({ view: 'duel' }) }, 'Новая дуэль'),
          ),
        ),
      );
    }

    function runQuiz(slot) {
      const r = currentRoom();
      loadSubject(r.subject).then((topics) => {
        const topic = topics.find((t) => t.id === r.topicId);
        if (!topic) {
          body.replaceChildren(el('p', { class: 'err' }, 'Тема не найдена'));
          return;
        }
        const playerName = r.players[slot].name || (slot === 'host' ? 'Игрок 1' : 'Игрок 2');
        let index = 0;
        let correct = 0;
        const box = el('div', { class: 'duel-quiz' });
        body.replaceChildren(box);

        function step() {
          if (index >= topic.questions.length) {
            duels.submitScore(r.code, slot, correct, topic.questions.length);
            paint();
            paintBody();
            return;
          }
          const q = topic.questions[index];
          const opts = q.o.map((text, i) =>
            el('button', {
              class: 'option',
              type: 'button',
              onclick: () => {
                if (i === q.a) correct++;
                [...box.querySelectorAll('.option')].forEach((b, bi) => {
                  b.disabled = true;
                  if (bi === q.a) b.classList.add('correct');
                  else if (bi === i) b.classList.add('wrong');
                });
                index++;
                setTimeout(step, 650);
              },
            },
              el('span', { class: 'key' }, 'ABCD'[i]),
              el('span', {}, text),
            ),
          );

          box.replaceChildren(
            el('div', { class: 'duel-progress' },
              el('span', { class: 'muted small' },
                `${playerName} · вопрос ${index + 1}/${topic.questions.length}`),
              el('span', { class: 'muted small' }, `верно: ${correct}`),
            ),
            el('p', { class: 'q' }, q.q),
            el('div', { class: 'options' }, ...opts),
          );
        }
        step();
      }).catch((e) => {
        body.replaceChildren(el('p', { class: 'err' }, 'Ошибка загрузки: ' + e.message));
      });
    }

    paintBody();
  }

  /* ================= Утилиты ================= */

  function cellKey_of(index) {
    return makeCellKey(Math.floor(index / 5), index % 5);
  }

  function pageHead(title, sub) {
    return el('div', { class: 'page-head' },
      el('div', { class: 'page-head-row' },
        el('div', {},
          el('h2', {}, title),
          sub ? el('p', {}, sub) : null,
        ),
        el('div', { class: 'page-head-actions' },
          el('button', { class: 'btn btn-ghost', onclick: () => go({ view: 'map' }) }, '← К карте'),
        ),
      ),
    );
  }
}
