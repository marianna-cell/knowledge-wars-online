let installPrompt;
const standalone = window.matchMedia('(display-mode: standalone)');

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch((error) => {
    console.warn('Офлайн-режим Knowledge Wars не запустился.', error);
  });
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
});

window.addEventListener('appinstalled', () => {
  installPrompt = undefined;
  document.querySelectorAll('[data-install]').forEach((button) => { button.hidden = true; });
});

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-install]');
  if (!button || standalone.matches || navigator.standalone) return;

  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = undefined;
    try {
      await prompt.prompt();
      return;
    } catch (error) {
      console.warn('Не удалось показать окно установки.', error);
    }
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'install-dialog';
  dialog.setAttribute('aria-labelledby', 'install-title');
  dialog.innerHTML = `
    <h2 id="install-title">Установить Knowledge Wars</h2>
    <ul>
      <li><strong>Android (Chrome).</strong> Открой меню ⋮ и выбери «Установить приложение» или «На главный экран».</li>
      <li><strong>iPhone или iPad (Safari).</strong> Нажми «Поделиться» и выбери «На экран Домой».</li>
      <li><strong>Компьютер (Chrome или Edge).</strong> Открой меню браузера и найди «Установить Knowledge Wars» или раздел «Приложения».</li>
    </ul>
    <form method="dialog"><button class="btn btn-primary" autofocus>Понятно</button></form>
  `;
  dialog.addEventListener('close', () => { dialog.remove(); button.focus(); }, { once: true });
  document.body.append(dialog);
  dialog.showModal();
});
