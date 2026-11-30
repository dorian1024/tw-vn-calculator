'use strict';

const toolNames = {
  'zh-Hant': ['工具', '生活成本', '市場單位翻譯機'],
  vi: ['Công cụ', 'Chi phí sinh hoạt', 'Quy đổi đơn giá theo cân nặng'],
  en: ['Tools', 'Cost of living', 'Market unit converter'],
};

function renderToolLanguage(language) {
  document.documentElement.lang = language;
  const [menu, cost, market] = toolNames[language];
  document.getElementById('toolsLabel').textContent = menu;
  document.getElementById('costLink').textContent = cost;
  document.getElementById('marketLink').textContent = market;
  for (const button of document.querySelectorAll('[data-language]')) {
    const active = button.dataset.language === language;
    button.setAttribute('aria-pressed', String(active));
    if (!active) continue;
    document.getElementById('languageFlag').src = button.querySelector('img').src;
    const name = document.getElementById('languageName');
    name.textContent = button.textContent.trim();
    name.lang = language;
  }
}

function bindToolMenus(onChange) {
  const languageMenu = document.getElementById('languageMenu');
  const toolsMenu = document.getElementById('toolsMenu');
  for (const menu of [languageMenu, toolsMenu]) {
    menu.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !menu.open) return;
      menu.open = false;
      menu.querySelector('summary').focus();
    });
    document.addEventListener('click', event => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
  }
  for (const button of languageMenu.querySelectorAll('[data-language]')) {
    button.addEventListener('click', () => {
      languageMenu.open = false;
      languageMenu.querySelector('summary').focus();
      onChange(button.dataset.language);
    });
  }
}

async function enableToolOffline(onReady) {
  if('serviceWorker' in navigator){
    const workers = navigator.serviceWorker;
    let controller = workers.controller;
    workers.addEventListener('controllerchange', () => {
      const next = workers.controller;
      if (controller && next && controller !== next) location.reload();
      controller = next;
    });
    const registration = await workers.register('./sw.js', {updateViaCache:'none'});
    let checkingForUpdate = false;
    async function checkForUpdate() {
      if (!navigator.onLine || checkingForUpdate) return;
      checkingForUpdate = true;
      try {
        await registration.update();
      } catch {
        // Network access can disappear before the browser reports it.
      } finally {
        checkingForUpdate = false;
      }
    }
    window.addEventListener('online', checkForUpdate);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkForUpdate();
    });
    checkForUpdate();
    await navigator.serviceWorker.ready;
    onReady();
  }
}
