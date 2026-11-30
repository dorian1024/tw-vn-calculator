'use strict';

const toolNavigationCopy = {
  'zh-Hant': ['工具', '生活成本', '比較消費與收入負擔', '市場單位翻譯機', '換算單價、重量與面積'],
  vi: ['Công cụ', 'Chi phí sinh hoạt', 'So sánh chi tiêu theo thu nhập', 'Quy đổi đơn vị', 'Đổi đơn giá, khối lượng và diện tích'],
  en: ['Tools', 'Cost of living', 'Compare spending relative to income', 'Market unit converter', 'Convert unit prices, weight and area'],
};

function renderToolLanguage(language) {
  document.documentElement.lang = language;
  const [navigation, cost, costDescription, market, marketDescription] = toolNavigationCopy[language];
  document.getElementById('toolNavigation').setAttribute('aria-label', navigation);
  document.getElementById('costLink').textContent = cost;
  document.getElementById('costDescription').textContent = costDescription;
  document.getElementById('marketLink').textContent = market;
  document.getElementById('marketDescription').textContent = marketDescription;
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
  languageMenu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !languageMenu.open) return;
    languageMenu.open = false;
    languageMenu.querySelector('summary').focus();
  });
  document.addEventListener('click', event => {
    if (!languageMenu.contains(event.target)) languageMenu.open = false;
  });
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
