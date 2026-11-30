'use strict';

const copyByLanguage = {
  'zh-Hant': {
    title: '市場單位翻譯機', help: '輸入價格和重量，換成每公斤單價再比較。',
    twdTitle: '台灣報價', vndTitle: '越南報價', price: '價格', weight: '重量', unit: '重量單位',
    jin: '台斤', kg: '公斤', g: '公克', compare: '跨幣別比較',
    presets: '快速匯率', rate: '匯率：1 TWD 等於多少 VND', reference: '1 台斤 = 600 公克',
    incomplete: '輸入兩地價格、重量和匯率即可比較。',
    invalid: '價格須為零或正數，重量和匯率須大於零。',
    cheaper: place => place + '的每公斤單價較低。',
    tie: '兩地每公斤單價相同。',
  },
  vi: {
    title: 'Công cụ quy đổi đơn vị', help: 'Nhập giá và khối lượng để so sánh đơn giá mỗi kilôgam.',
    twdTitle: 'Giá tại Đài Loan', vndTitle: 'Giá tại Việt Nam', price: 'Giá', weight: 'Khối lượng', unit: 'Đơn vị',
    jin: 'Cân Đài Loan', kg: 'Kilôgam', g: 'Gam', compare: 'So sánh theo tỷ giá',
    presets: 'Tỷ giá chọn nhanh', rate: 'Tỷ giá: 1 TWD bằng bao nhiêu VND?', reference: '1 cân Đài Loan = 600 gam',
    incomplete: 'Nhập giá và khối lượng ở cả hai nơi, cùng với tỷ giá.',
    invalid: 'Giá phải từ 0 trở lên. Khối lượng và tỷ giá phải lớn hơn 0.',
    cheaper: place => 'Đơn giá mỗi kilôgam tại ' + place + ' thấp hơn.',
    tie: 'Đơn giá mỗi kilôgam ở hai nơi bằng nhau.',
  },
  en: {
    title: 'Market unit converter', help: 'Enter prices and weights to compare the price per kilogram.',
    twdTitle: 'Taiwan price', vndTitle: 'Vietnam price', price: 'Price', weight: 'Weight', unit: 'Weight unit',
    jin: 'Taiwanese catty', kg: 'Kilogram', g: 'Gram', compare: 'Compare across currencies',
    presets: 'Quick exchange rates', rate: 'Exchange rate: how many VND equal 1 TWD?', reference: '1 Taiwanese catty = 600 grams',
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

const operations = {
  'zh-Hant': {
    operation: '操作方式', linked: '雙向換算', independent: '兩地獨立比價',
    linkHelp: '任一側輸入價格或數量，另一側會按匯率或所選單位換算。',
    linkRate: '請輸入或選擇匯率，開始台幣與越盾換算。',
    linkPrice: '請在任一側輸入金額。',
    linkTotal: '同一筆金額',
  },
  vi: {
    operation: 'Cách sử dụng', linked: 'Quy đổi hai chiều', independent: 'So sánh hai báo giá',
    linkHelp: 'Nhập giá hoặc số lượng ở một bên để tự động quy đổi sang bên kia.',
    linkRate: 'Nhập hoặc chọn tỷ giá để quy đổi TWD và VND.',
    linkPrice: 'Nhập số tiền vào một trong hai bên.',
    linkTotal: 'Cùng một khoản tiền',
  },
  en: {
    operation: 'Operation', linked: 'Two-way conversion', independent: 'Compare two prices',
    linkHelp: 'Enter a price or quantity on either side to convert it to the other currency or unit.',
    linkRate: 'Enter or choose an exchange rate to convert TWD and VND.',
    linkPrice: 'Enter an amount on either side.',
    linkTotal: 'Equivalent amounts',
  },
};

const quoteCopy = {
  "zh-Hant": {
    "quoteTitle": "貼上報價",
    "quoteLabel": "報價",
    "quoteParse": "辨識",
    "quoteAmount": "金額",
    "quoteCurrency": "幣別",
    "quoteUnit": "單位",
    "quoteChoose": "請選擇",
    "quoteApply": "套用",
    "quoteCheck": "請手動確認金額",
    "quoteReady": "請核對金額、幣別及單位",
    "quoteInvalid": "請填入有效金額、幣別及單位",
    "quoteApplied": "已套用",
    "quoteJin": "台斤",
    "quotePing": "坪"
  },
  "vi": {
    "quoteTitle": "Dán báo giá",
    "quoteLabel": "Báo giá",
    "quoteParse": "Nhận diện",
    "quoteAmount": "Số tiền",
    "quoteCurrency": "Tiền tệ",
    "quoteUnit": "Đơn vị",
    "quoteChoose": "Vui lòng chọn",
    "quoteApply": "Áp dụng",
    "quoteCheck": "Hãy kiểm tra số tiền",
    "quoteReady": "Kiểm tra số tiền, tiền tệ và đơn vị trước khi áp dụng",
    "quoteInvalid": "Nhập số tiền hợp lệ, tiền tệ và đơn vị",
    "quoteApplied": "Đã áp dụng",
    "quoteJin": "Cân Đài Loan",
    "quotePing": "Bình Đài Loan"
  },
  "en": {
    "quoteTitle": "Paste a quote",
    "quoteLabel": "Quote",
    "quoteParse": "Parse",
    "quoteAmount": "Amount",
    "quoteCurrency": "Currency",
    "quoteUnit": "Unit",
    "quoteChoose": "Choose",
    "quoteApply": "Apply",
    "quoteCheck": "Check the amount manually",
    "quoteReady": "Review the amount, currency and unit before applying",
    "quoteInvalid": "Enter a valid amount, currency and unit",
    "quoteApplied": "Applied",
    "quoteJin": "Taiwanese catty",
    "quotePing": "Taiwanese ping"
  }
};

const rateCopy = {
  'zh-Hant': {
    useOnlineRate: '自動匯率', rateManual: '使用自訂匯率。',
    rateLoading: '正在取得最新匯率…', rateUnavailable: '目前無法取得匯率，可以手動輸入或使用快速選項。',
    rateLatest: date => '最新可取得的參考匯率 · 報價日期 ' + date,
    rateSaved: date => '使用上次取得的參考匯率 · 報價日期 ' + date,
  },
  vi: {
    useOnlineRate: 'Tỷ giá tự động', rateManual: 'Đang dùng tỷ giá tự nhập.',
    rateLoading: 'Đang tải tỷ giá mới nhất…', rateUnavailable: 'Không tải được tỷ giá. Hãy nhập hoặc chọn một mức tỷ giá.',
    rateLatest: date => 'Tỷ giá tham khảo mới nhất · Ngày ' + date,
    rateSaved: date => 'Tỷ giá tham khảo đã lưu · Ngày ' + date,
  },
  en: {
    useOnlineRate: 'Automatic rate', rateManual: 'Using a custom exchange rate.',
    rateLoading: 'Checking for the latest rate…', rateUnavailable: 'The online rate is unavailable. Enter a rate or choose a preset.',
    rateLatest: date => 'Latest available reference rate · Quoted ' + date,
    rateSaved: date => 'Last saved reference rate · Quoted ' + date,
  },
};

const calculatorKey = 'tw-vn-calculator.settings';
const marketKey = 'tw-vn-market.settings';
const onlineRateKey = marketKey + '.online-rate';
const rateUrl = 'https://api.frankfurter.dev/v2/rate/TWD/VND';
const quantities = {
  weight: { units: { jin: 0.6, kg: 1, g: 0.001 }, symbol: 'kg', defaults: ['jin', 'kg'] },
  area: { units: { m2: 1, ping: 400 / 121, ha: 10000 }, symbol: 'm²', defaults: ['ping', 'm2'] },
};
const marketGet = id => document.getElementById(id);
const modeField = marketGet('marketMode');
const rateButtons = document.querySelectorAll('[data-rate]');
const fields = document.querySelectorAll('main input:not(#quoteEntry input), main select:not(#marketMode, #marketOperation, #quoteEntry select)');
let mode = readSettings(marketKey).mode === 'area' ? 'area' : 'weight';
const operationField = marketGet('marketOperation');
let operation = readSettings(marketKey).operation === 'compare' ? 'compare' : 'linked';
let manualRate = false;
let onlineQuote = readSettings(onlineRateKey);
if (!validOnlineQuote(onlineQuote)) onlineQuote = undefined;
let rateStatus = 'saved';
let lastRateCheck = 0;
let ratePending = false;
let priceSource = 'twd';
let quantitySource = 'twd';
const previousUnits = {};
const otherCurrency = currency => currency === 'twd' ? 'vnd' : 'twd';

function marketCopy() {
  return {
    ...copyByLanguage[marketLanguage],
    ...modeLabels[marketLanguage],
    ...operations[marketLanguage],
    ...rateCopy[marketLanguage],
    ...quoteCopy[marketLanguage],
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

function validOnlineQuote(quote) {
  return Number.isFinite(quote?.rate) && quote.rate > 0
    && typeof quote.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(quote.date);
}

function applyOnlineRate() {
  if (manualRate) return;
  marketGet('marketRate').value = onlineQuote ? String(onlineQuote.rate) : '';
  if (operation === 'linked') syncLinkedPrices();
}

async function checkOnlineRate(force = false) {
  if (manualRate || ratePending || (!force && Date.now() - lastRateCheck < 300000)) return;
  if (!navigator.onLine) {
    rateStatus = 'saved';
    renderMarket();
    return;
  }
  ratePending = true;
  lastRateCheck = Date.now();
  renderMarket();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(rateUrl, { signal: controller.signal, credentials: 'omit' });
    if (!response.ok) throw new Error('Rate request failed');
    const quote = await response.json();
    if (!validOnlineQuote(quote) || quote.base !== 'TWD' || quote.quote !== 'VND') {
      throw new Error('Invalid rate response');
    }
    if (!onlineQuote || onlineQuote.date <= quote.date) {
      onlineQuote = { rate: quote.rate, date: quote.date };
      writeSettings(onlineRateKey, onlineQuote);
    }
    rateStatus = 'latest';
  } catch {
    rateStatus = 'saved';
  } finally {
    clearTimeout(timeout);
    ratePending = false;
    applyOnlineRate();
    renderMarket();
  }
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

function syncLinkedPrices() {
  const rate = readNumber('marketRate').value;
  const price = readNumber(priceSource + 'Price', true).value;
  const target = otherCurrency(priceSource);
  const amount = priceSource === 'twd' ? price * rate : price / rate;
  marketGet(target + 'Price').value = Number.isFinite(amount) && amount <= Number.MAX_SAFE_INTEGER
    ? String(target === 'vnd' ? Math.round(amount) : Number(amount.toFixed(2)))
    : '';
}

function syncLinkedQuantities(changedUnit) {
  const { units } = quantities[mode];
  const sourceUnit = marketGet(quantitySource + 'Unit').value;
  const currentQuantity = readNumber(quantitySource + 'Weight').value;
  const baseQuantity = currentQuantity * units[
    changedUnit === quantitySource ? previousUnits[quantitySource] : sourceUnit
  ];
  for (const currency of ['twd', 'vnd']) {
    const unit = marketGet(currency + 'Unit').value;
    previousUnits[currency] = unit;
    if (currency === quantitySource && changedUnit !== currency) continue;
    const value = baseQuantity / units[unit];
    marketGet(currency + 'Weight').value = Number.isFinite(value) && value > 0
      ? String(Number(value.toPrecision(15))) : '';
  }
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
  marketGet('useOnlineRate').setAttribute('aria-pressed', String(!manualRate));
  marketGet('marketRateSource').hidden = manualRate || !onlineQuote;
  const rateLabel = marketGet('marketRateStatus');
  if (manualRate) rateLabel.textContent = copy.rateManual;
  else if (onlineQuote) rateLabel.textContent = copy[rateStatus === 'latest' ? 'rateLatest' : 'rateSaved'](onlineQuote.date);
  else rateLabel.textContent = ratePending ? copy.rateLoading : copy.rateUnavailable;
  for (const button of rateButtons) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.rate) === rate.value));
  }
  syncMoneyInput('twdPrice', 'TWD', marketLanguage);
  syncMoneyInput('vndPrice', 'VND', marketLanguage);
  const twdInVnd = unitPrices.twd * rate.value;
  const result = marketGet('marketResult');
  if (invalid || rate.invalid) {
    result.textContent = copy.invalid;
  } else if (operation === 'linked') {
    const twd = marketGet('twdPrice').valueAsNumber;
    const vnd = marketGet('vndPrice').valueAsNumber;
    if (!Number.isFinite(rate.value)) result.textContent = copy.linkRate;
    else if (![twd, vnd].every(Number.isFinite)) result.textContent = copy.linkPrice;
    else result.textContent = copy.linkTotal + ' · ' + marketNumber(twd) + ' TWD ≈ ' + marketNumber(vnd) + ' VND';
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
    const key = element.dataset.marketCopy;
    element.textContent = key === 'help' && operation === 'linked' ? copy.linkHelp : copy[key];
  }
  if (marketOfflineStatus) marketGet('offline').textContent = languages[marketLanguage][marketOfflineStatus];
  renderMarket();
}

function comparisonSettingsKey() {
  return mode === 'area' ? marketKey + '.area' : marketKey;
}

function modeSettingsKey() {
  const key = comparisonSettingsKey();
  return operation === 'linked' ? key + '.linked' : key;
}

function restoreModeFields() {
  const saved = readSettings(modeSettingsKey());
  priceSource = saved.priceSource === 'vnd' ? 'vnd' : 'twd';
  quantitySource = saved.quantitySource === 'vnd' ? 'vnd' : 'twd';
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
  const comparison = readSettings(comparisonSettingsKey());
  const savedRate = saved.marketRate ?? comparison.marketRate;
  const savedRateMode = saved.rateMode ?? comparison.rateMode;
  manualRate = savedRateMode === 'manual' || (!savedRateMode && typeof savedRate === 'string' && savedRate !== '');
  marketGet('marketRate').value = manualRate ? String(savedRate ?? '') : '';
  applyOnlineRate();
  if (operation === 'linked') {
    syncLinkedPrices();
    syncLinkedQuantities();
  }
}

modeField.value = mode;
operationField.value = operation;
for (const field of fields) {
  field.addEventListener('input', () => {
    if (field.id === 'marketRate') manualRate = true;
    if (operation === 'linked') {
      const currency = field.id.slice(0, 3);
      if (field.id.endsWith('Price')) priceSource = currency;
      if (field.id.endsWith('Weight')) quantitySource = currency;
      if (field.id.endsWith('Unit') || field.id.endsWith('Weight')) {
        syncLinkedQuantities(field.id.endsWith('Unit') ? currency : undefined);
      } else {
        syncLinkedPrices();
      }
    }
    renderMarket();
    writeSettings(modeSettingsKey(), {
      ...readSettings(modeSettingsKey()),
      ...Object.fromEntries(Array.from(fields, input => [input.id, input.value])),
      marketRate: manualRate ? marketGet('marketRate').value : '',
      rateMode: manualRate ? 'manual' : 'auto',
      priceSource, quantitySource,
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
marketGet('useOnlineRate').addEventListener('click', () => {
  manualRate = false;
  const key = modeSettingsKey();
  writeSettings(key, { ...readSettings(key), marketRate: '', rateMode: 'auto' });
  applyOnlineRate();
  renderMarket();
  checkOnlineRate(true);
});
modeField.addEventListener('change', () => {
  mode = modeField.value;
  writeSettings(marketKey, { ...readSettings(marketKey), mode });
  restoreModeFields();
  localizeMarket();
  checkOnlineRate();
});
operationField.addEventListener('change', () => {
  operation = operationField.value;
  writeSettings(marketKey, { ...readSettings(marketKey), operation });
  restoreModeFields();
  localizeMarket();
  checkOnlineRate();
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
window.addEventListener('online', () => checkOnlineRate(true));
window.addEventListener('offline', () => {
  rateStatus = 'saved';
  renderMarket();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') checkOnlineRate();
});
checkOnlineRate();
enableToolOffline(() => {
  marketOfflineStatus = 'ready';
  marketGet('offline').textContent = languages[marketLanguage].ready;
}).catch(() => {
  marketOfflineStatus = 'error';
  marketGet('offline').textContent = languages[marketLanguage].error;
});

function quoteStatus(key) {
  const status = marketGet('quotePreview');
  status.dataset.marketCopy = key;
  status.textContent = quoteCopy[marketLanguage][key];
}

const quoteText = marketGet('quoteText');
marketGet('quoteParse').addEventListener('click', () => {
  const text = quoteText.value.toLowerCase().normalize('NFKC');
  const match = text.match(/(\d[\d.,]*)\s*(tỷ|ty|triệu|trieu|k|萬|万)?/i);
  if (!match || /\d[.,]\d{3}$/.test(match[1]) || /\d.*\d.*\d.*\d.*\d.*\d.*\d.*\d.*\d.*\d.*\d.*\d.*\d.*\d.*\d.*\d/.test(match[1])) {
    quoteStatus('quoteCheck');
    marketGet('quoteAmount').value = '';
    return;
  }
  const amount = Number(match[1].replace(',', '.'));
  const scale = { 'tỷ':1e9, ty:1e9, 'triệu':1e6, trieu:1e6, k:1e3, '萬':1e4, '万':1e4 }[match[2]] ?? 1;
  marketGet('quoteAmount').value = Number.isFinite(amount * scale) ? String(amount * scale) : '';
  marketGet('quoteCurrency').value = /twd|nt\$|台幣|台币|元|萬|万/.test(text) ? 'twd' : /vnd|vnđ|đồng|dong|tỷ|ty|triệu|trieu|k/.test(text) ? 'vnd' : '';
  const unit = text.match(/(?:\/|每)\s*(m²|m2|平方米|平方公尺|kg|公斤|台斤|斤|坪|ha|公頃|公顷|g)/);
  const units = {'m²':'m2','m2':'m2','平方米':'m2','平方公尺':'m2','公斤':'kg','台斤':'jin','斤':'jin','坪':'ping','公頃':'ha','公顷':'ha'};
  marketGet('quoteUnit').value = unit ? (units[unit[1]] ?? unit[1]) : '';
  quoteStatus('quoteReady');
});
marketGet('quoteApply').addEventListener('click', () => {
  const amount = marketGet('quoteAmount').valueAsNumber;
  const unit = marketGet('quoteUnit').value;
  const currency = marketGet('quoteCurrency').value;
  if (!Number.isFinite(amount) || amount < 0 || !unit || !currency) {
    quoteStatus('quoteInvalid');
    return;
  }
  const desired = ['m2','ping','ha'].includes(unit) ? 'area' : 'weight';
  if (mode !== desired) { modeField.value = desired; modeField.dispatchEvent(new Event('change', {bubbles:true})); }
  marketGet(currency + 'Unit').value = unit;
  marketGet(currency + 'Unit').dispatchEvent(new Event('input', {bubbles:true}));
  marketGet(currency + 'Weight').value = '1';
  marketGet(currency + 'Weight').dispatchEvent(new Event('input', {bubbles:true}));
  marketGet(currency + 'Price').value = String(amount);
  marketGet(currency + 'Price').dispatchEvent(new Event('input', {bubbles:true}));
  quoteStatus('quoteApplied');
});
