import { getState } from './store.js';

if (getState().user) {
  document.querySelector('.solo-label').textContent = 'Продолжить поход';
  document.querySelector('#hero-title').innerHTML = 'Карта <em>ждёт</em>';
  document.querySelector('#account-link').textContent = 'Мой профиль';
  document.querySelector('#account-link').href = '/index.html?profile=1';
}

const buttons = [...document.querySelectorAll('[data-answer]')];
const feedback = document.querySelector('.demo-feedback');
buttons.forEach((button) => button.addEventListener('click', () => {
  const correct = button.dataset.answer === '27';
  buttons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
  feedback.textContent = correct ? 'Верно! 3 × 3 × 3 = 27. Клетка твоя.' : 'Ещё попытка. Умножь длину ребра саму на себя три раза.';
  feedback.classList.toggle('success', correct);
  button.closest('.practice').classList.toggle('captured', correct);
}));
