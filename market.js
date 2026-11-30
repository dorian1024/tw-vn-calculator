'use strict';

const copyByLanguage = {
  'zh-Hant': {
    title: '市場單位翻譯機', help: '輸入價格和重量，換成每公斤單價再比較。',
    twdTitle: '台灣報價', vndTitle: '越南報價', price: '價格', weight: '重量', unit: '重量單位',
    jin: '台斤', kg: '公斤', g: '公克', compare: '跨幣別比較',
    presets: '快速匯率', rate: '手動匯率：1 TWD 等於多少 VND', reference: '1 台斤 = 600 公克',
    incomplete: '輸入兩地價格、重量和匯率即可比較。',
    invalid: '價格須為零或正數，重量和匯率須大於零。',
    cheaper: place => place + '的每公斤單價較低。',
    tie: '兩地每公斤單價相同。',
  },
  vi: {
    title: 'Công cụ quy đổi đơn vị', help: 'Nhập giá và khối lượng để so sánh đơn giá mỗi kilôgam.',
    twdTitle: 'Giá tại Đài Loan', vndTitle: 'Giá tại Việt Nam', price: 'Giá', weight: 'Khối lượng', unit: 'Đơn vị',
    jin: 'Cân Đài Loan', kg: 'Kilôgam', g: 'Gam', compare: 'So sánh theo tỷ giá',
    presets: 'Tỷ giá chọn nhanh', rate: 'Tỷ giá tự nhập: 1 TWD bằng bao nhiêu VND?', reference: '1 cân Đài Loan = 600 gam',
    incomplete: 'Nhập giá và khối lượng ở cả hai nơi, cùng với tỷ giá.',
    invalid: 'Giá phải từ 0 trở lên. Khối lượng và tỷ giá phải lớn hơn 0.',
    cheaper: place => 'Đơn giá mỗi kilôgam tại ' + place + ' thấp hơn.',
    tie: 'Đơn giá mỗi kilôgam ở hai nơi bằng nhau.',
  },
  en: {
    title: 'Market unit converter', help: 'Enter prices and weights to compare the price per kilogram.',
    twdTitle: 'Taiwan price', vndTitle: 'Vietnam price', price: 'Price', weight: 'Weight', unit: 'Weight unit',
    jin: 'Taiwanese catty', kg: 'Kilogram', g: 'Gram', compare: 'Compare across currencies',
    presets: 'Quick exchange rates', rate: 'Manual exchange rate: how many VND equal 1 TWD?', reference: '1 Taiwanese catty = 600 grams',
    incomplete: 'Enter both prices and weights, and the exchange rate.',
    invalid: 'Prices must be zero or more. Weights and the exchange rate must be greater than zero.',
    cheaper: place => 'The price per kilogram is lower in ' + place + '.',
    tie: 'The price per kilogram is the same in both places.',
  },
};

const modeLabels = {
  'zh-Hant': { mode: '換算模式', weightMode: '重量', areaMode: '土地面積' },
  vi: { mode: 'Chế độ quy đổi', weightMode: 'Khối lượng', areaMode: 'Diện tích đất' },
  en: { mode: 'Conversion mode', weightMode: 'Weight', areaMode: 'Land area' },
};

const areaCopy = {
  'zh-Hant': {
    help: '可只輸入土地面積換算單位，也可填價格比較每平方公尺單價。',
    weight: '面積', unit: '面積單位', m2: '平方公尺', ping: '坪', ha: '公頃',
    reference: '1 坪約為 3.3058 平方公尺，1 公頃 = 10,000 平方公尺',
    incomplete: '輸入兩地價格、面積和匯率即可比較。',
    invalid: '價格須為零或正數，面積和匯率須大於零。',
    cheaper: place => place + '的每平方公尺單價較低。',
    tie: '兩地每平方公尺單價相同。',
  },
  vi: {
    help: 'Nhập diện tích để quy đổi, hoặc nhập thêm giá đất để so sánh đơn giá mỗi mét vuông.',
    weight: 'Diện tích', unit: 'Đơn vị diện tích', m2: 'Mét vuông', ping: 'Bình Đài Loan', ha: 'Héc ta',
    reference: '1 bình Đài Loan ≈ 3,3058 m²; 1 ha = 10.000 m²',
    incomplete: 'Nhập giá và diện tích ở cả hai nơi, cùng với tỷ giá.',
    invalid: 'Giá phải từ 0 trở lên. Diện tích và tỷ giá phải lớn hơn 0.',
    cheaper: place => 'Đơn giá mỗi mét vuông tại ' + place + ' thấp hơn.',
    tie: 'Đơn giá mỗi mét vuông ở hai nơi bằng nhau.',
  },
  en: {
    help: 'Enter a land area to convert units, or add prices to compare the cost per square metre.',
    weight: 'Area', unit: 'Area unit', m2: 'Square metre', ping: 'Taiwanese ping', ha: 'Hectare',
    reference: '1 Taiwanese ping ≈ 3.3058 m²; 1 ha = 10,000 m²',
    incomplete: 'Enter both prices and areas, and the exchange rate.',
    invalid: 'Prices must be zero or more. Areas and the exchange rate must be greater than zero.',
    cheaper: place => 'The price per square metre is lower in ' + place + '.',
    tie: 'The price per square metre is the same in both places.',
  },
};

const calculatorKey = 'tw-vn-calculator.settings';
const marketKey = 'tw-vn-market.settings';
const quantities = {
  weight: { units: { jin: 0.6, kg: 1, g: 0.001 }, symbol: 'kg', defaults: ['jin', 'kg'] },
  area: { units: { m2: 1, ping: 400 / 121, ha: 10000 }, symbol: 'm²', defaults: ['ping', 'm2'] },
};
const marketGet = id => document.getElementById(id);
const modeField = marketGet('marketMode');
const rateButtons = document.querySelectorAll('[data-rate]');
const fields = document.querySelectorAll('main input, main select:not(#marketMode)');
let mode = readSettings(marketKey).mode === 'area' ? 'area' : 'weight';

function marketCopy() {
  return {
    ...copyByLanguage[marketLanguage],
    ...modeLabels[marketLanguage],
    ...(mode === 'area' ? areaCopy[marketLanguage] : {}),
  };
}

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
  const copy = marketCopy();
  const { units, symbol } = quantities[mode];
  const unitPrices = {};
  let invalid = false;
  for (const currency of ['twd', 'vnd']) {
    const price = readNumber(currency + 'Price', true);
    const weight = readNumber(currency + 'Weight');
    invalid ||= price.invalid || weight.invalid;
    const quantity = weight.value * units[marketGet(currency + 'Unit').value];
    const perUnit = price.value / quantity;
    unitPrices[currency] = perUnit;
    marketGet(currency + 'UnitPrice').textContent = Number.isFinite(perUnit)
      ? marketNumber(perUnit) + ' ' + currency.toUpperCase() + '/' + symbol
      : '—';
    const area = marketGet(currency + 'Area');
    area.hidden = mode !== 'area' || !Number.isFinite(quantity);
    if (!area.hidden) {
      area.textContent = marketNumber(quantity) + ' m² · '
        + marketNumber(quantity / units.ping) + ' ' + copy.ping + ' · '
        + marketNumber(quantity / units.ha) + ' ha';
    }
  }

  const rate = readNumber('marketRate');
  for (const button of rateButtons) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.rate) === rate.value));
  }
  syncMoneyInput('twdPrice', 'TWD', marketLanguage);
  syncMoneyInput('vndPrice', 'VND', marketLanguage);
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
    result.textContent = names.tw + ' ' + marketNumber(twdInVnd) + ' VND/' + symbol + ' · '
      + names.vn + ' ' + marketNumber(unitPrices.vnd) + ' VND/' + symbol + '. ' + comparison;
  }
}

function localizeMarket() {
  const copy = marketCopy();
  renderToolLanguage(marketLanguage);
  document.title = copy.title;
  marketGet('ratePresets').setAttribute('aria-label', copy.presets);
  marketGet('brandText').textContent = { 'zh-Hant': '台越工具集', vi: 'Công cụ Đài–Việt', en: 'Taiwan–Vietnam Tools' }[marketLanguage];
  for (const element of document.querySelectorAll('[data-market-copy]')) {
    element.textContent = copy[element.dataset.marketCopy];
  }
  if (marketOfflineStatus) marketGet('offline').textContent = languages[marketLanguage][marketOfflineStatus];
  renderMarket();
}

function modeSettingsKey() {
  return mode === 'area' ? marketKey + '.area' : marketKey;
}

function restoreModeFields() {
  const saved = readSettings(modeSettingsKey());
  const { units, defaults } = quantities[mode];
  for (const [index, currency] of ['twd', 'vnd'].entries()) {
    const select = marketGet(currency + 'Unit');
    select.replaceChildren();
    for (const unit of Object.keys(units)) {
      const option = new Option('', unit);
      option.dataset.marketCopy = unit;
      select.add(option);
    }
    select.value = Object.hasOwn(units, saved[select.id]) ? saved[select.id] : defaults[index];
    for (const [suffix, fallback] of [['Weight', '1'], ['Price', '']]) {
      const field = marketGet(currency + suffix);
      field.value = typeof saved[field.id] === 'string' ? saved[field.id] : fallback;
    }
  }
  marketGet('marketRate').value = typeof saved.marketRate === 'string' ? saved.marketRate : '';
}

modeField.value = mode;
for (const field of fields) {
  field.addEventListener('input', () => {
    renderMarket();
    writeSettings(modeSettingsKey(), {
      ...readSettings(modeSettingsKey()),
      ...Object.fromEntries(Array.from(fields, input => [input.id, input.value])),
    });
  });
}
for (const button of rateButtons) {
  button.addEventListener('click', () => {
    const field = marketGet('marketRate');
    field.value = button.dataset.rate;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
modeField.addEventListener('change', () => {
  mode = modeField.value;
  writeSettings(marketKey, { ...readSettings(marketKey), mode });
  restoreModeFields();
  localizeMarket();
});
restoreLanguage();
restoreModeFields();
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
