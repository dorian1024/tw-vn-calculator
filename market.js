'use strict';

const copyByLanguage = {
  'zh-Hant': {
    title: '市場單位翻譯機', help: '輸入價格和重量，換成每公斤單價再比較。',
    twdTitle: '台灣報價', vndTitle: '越南報價', price: '價格', weight: '重量', unit: '重量單位',
    jin: '台斤', kg: '公斤', g: '公克', compare: '跨幣別比較',
    rate: '手動匯率：1 TWD 等於多少 VND', reference: '1 台斤 = 600 公克',
    incomplete: '輸入兩地價格、重量和匯率即可比較。',
    invalid: '價格須為零或正數，重量和匯率須大於零。',
    cheaper: place => place + '的每公斤單價較低。',
    tie: '兩地每公斤單價相同。',
  },
  vi: {
    title: 'Quy đổi đơn giá theo cân nặng', help: 'Nhập giá và khối lượng để so sánh đơn giá mỗi kilôgam.',
    twdTitle: 'Giá tại Đài Loan', vndTitle: 'Giá tại Việt Nam', price: 'Giá', weight: 'Khối lượng', unit: 'Đơn vị',
    jin: 'Cân Đài Loan', kg: 'Kilôgam', g: 'Gam', compare: 'So sánh theo tỷ giá',
    rate: 'Tỷ giá tự nhập: 1 TWD bằng bao nhiêu VND?', reference: '1 cân Đài Loan = 600 gam',
    incomplete: 'Nhập giá và khối lượng ở cả hai nơi, cùng với tỷ giá.',
    invalid: 'Giá phải từ 0 trở lên. Khối lượng và tỷ giá phải lớn hơn 0.',
    cheaper: place => 'Đơn giá mỗi kilôgam tại ' + place + ' thấp hơn.',
    tie: 'Đơn giá mỗi kilôgam ở hai nơi bằng nhau.',
  },
  en: {
    title: 'Market unit converter', help: 'Enter prices and weights to compare the price per kilogram.',
    twdTitle: 'Taiwan price', vndTitle: 'Vietnam price', price: 'Price', weight: 'Weight', unit: 'Weight unit',
    jin: 'Taiwanese catty', kg: 'Kilogram', g: 'Gram', compare: 'Compare across currencies',
    rate: 'Manual exchange rate: how many VND equal 1 TWD?', reference: '1 Taiwanese catty = 600 grams',
    incomplete: 'Enter both prices and weights, and the exchange rate.',
    invalid: 'Prices must be zero or more. Weights and the exchange rate must be greater than zero.',
    cheaper: place => 'The price per kilogram is lower in ' + place + '.',
    tie: 'The price per kilogram is the same in both places.',
  },
};

const calculatorKey = 'tw-vn-calculator.settings';
const marketKey = 'tw-vn-market.settings';
const kilograms = { jin: 0.6, kg: 1, g: 0.001 };
const marketGet = id => document.getElementById(id);
const fields = document.querySelectorAll('main input, main select');

function readSettings(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

function writeSettings(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The tool continues to work if local storage is unavailable.
  }
}

let marketLanguage = 'zh-Hant';
let marketOfflineStatus;
function restoreLanguage() {
  const saved = readSettings(calculatorKey).language;
  marketLanguage = Object.hasOwn(copyByLanguage, saved) ? saved : 'zh-Hant';
}

function readNumber(id, allowZero = false) {
  const field = marketGet(id);
  const value = field.valueAsNumber;
  const valid = Number.isFinite(value) && (allowZero ? value >= 0 : value > 0);
  const invalid = field.validity.badInput || (field.value !== '' && !valid);
  field.setAttribute('aria-invalid', String(invalid));
  return { value: valid ? value : NaN, invalid };
}

function marketNumber(value) {
  const locale = { 'zh-Hant': 'zh-TW', vi: 'vi-VN', en: 'en-US' }[marketLanguage];
  return value.toLocaleString(locale, { maximumFractionDigits: 4 });
}

function renderMarket() {
  const copy = copyByLanguage[marketLanguage];
  const unitPrices = {};
  let invalid = false;
  for (const currency of ['twd', 'vnd']) {
    const price = readNumber(currency + 'Price', true);
    const weight = readNumber(currency + 'Weight');
    invalid ||= price.invalid || weight.invalid;
    const totalKg = weight.value * kilograms[marketGet(currency + 'Unit').value];
    const perKg = price.value / totalKg;
    unitPrices[currency] = perKg;
    marketGet(currency + 'UnitPrice').textContent = Number.isFinite(perKg)
      ? marketNumber(perKg) + ' ' + currency.toUpperCase() + '/kg'
      : '—';
  }

  const rate = readNumber('marketRate');
  const twdInVnd = unitPrices.twd * rate.value;
  const result = marketGet('marketResult');
  if (invalid || rate.invalid) {
    result.textContent = copy.invalid;
  } else if (![twdInVnd, unitPrices.vnd].every(Number.isFinite)) {
    result.textContent = copy.incomplete;
  } else {
    const difference = twdInVnd - unitPrices.vnd;
    const tolerance = Number.EPSILON * 4 * Math.max(twdInVnd, unitPrices.vnd);
    const names = languages[marketLanguage];
    const comparison = Math.abs(difference) <= tolerance ? copy.tie : copy.cheaper(difference < 0 ? names.tw : names.vn);
    result.textContent = names.tw + ' ' + marketNumber(twdInVnd) + ' VND/kg · '
      + names.vn + ' ' + marketNumber(unitPrices.vnd) + ' VND/kg. ' + comparison;
  }
}

function localizeMarket() {
  const copy = copyByLanguage[marketLanguage];
  renderToolLanguage(marketLanguage);
  document.title = copy.title;
  marketGet('brandText').textContent = { 'zh-Hant': '台越工具集', vi: 'Công cụ Đài–Việt', en: 'Taiwan–Vietnam Tools' }[marketLanguage];
  for (const element of document.querySelectorAll('[data-market-copy]')) {
    element.textContent = copy[element.dataset.marketCopy];
  }
  if (marketOfflineStatus) marketGet('offline').textContent = languages[marketLanguage][marketOfflineStatus];
  renderMarket();
}

const savedMarket = readSettings(marketKey);
for (const field of fields) {
  const value = savedMarket[field.id];
  if (typeof value === 'string' && (field.tagName !== 'SELECT' || Object.hasOwn(kilograms, value))) {
    field.value = value;
  }
  field.addEventListener('input', () => {
    renderMarket();
    writeSettings(marketKey, Object.fromEntries(Array.from(fields, input => [input.id, input.value])));
  });
}
restoreLanguage();
localizeMarket();
bindToolMenus(language => {
  marketLanguage = language;
  writeSettings(calculatorKey, { ...readSettings(calculatorKey), language });
  localizeMarket();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    restoreLanguage();
    localizeMarket();
  }
});
enableToolOffline(() => {
  marketOfflineStatus = 'ready';
  marketGet('offline').textContent = languages[marketLanguage].ready;
}).catch(() => {
  marketOfflineStatus = 'error';
  marketGet('offline').textContent = languages[marketLanguage].error;
});
