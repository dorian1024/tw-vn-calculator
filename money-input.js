'use strict';

const moneyInputs = new Map();
const moneyUnits = {
  TWD: [{ scale: 10000 }, { scale: 1, limit: 4, decimal: true }],
  VND: [{ scale: 1e9 }, { scale: 1e6, limit: 3 }, { scale: 1000, limit: 3 }, { scale: 1, limit: 3 }],
};
const moneyCopy = {
  'zh-Hant': {
    TWD: ['萬', '元'], VND: ['Tỷ', 'Triệu', 'K', '越盾餘額'],
    total: '合計', invalid: '請檢查各欄的金額。', locale: 'zh-TW',
  },
  vi: {
    TWD: ['Vạn', 'Đài tệ lẻ'], VND: ['Tỷ', 'Triệu', 'K', 'Đồng lẻ'],
    total: 'Tổng', invalid: 'Hãy kiểm tra số tiền ở từng ô.', locale: 'vi-VN',
  },
  en: {
    TWD: ['10,000s', 'TWD remainder'], VND: ['Billions', 'Millions', 'Thousands', 'VND remainder'],
    total: 'Total', invalid: 'Check the amount in each field.', locale: 'en-US',
  },
};

function syncMoneyInput(id, currency, language) {
  const original = document.getElementById(id);
  let control = moneyInputs.get(id);
  if (!control) {
    const group = document.createElement('div');
    group.className = 'money-input';
    group.setAttribute('role', 'group');
    const slots = document.createElement('div');
    slots.className = 'money-slots';
    const total = document.createElement('small');
    total.id = id + '-total';
    total.setAttribute('aria-live', 'polite');
    group.append(slots, total);
    original.after(group);
    original.hidden = true;
    control = { original, group, slots, total };
    moneyInputs.set(id, control);
  }

  if (control.currency !== currency) {
    control.currency = currency;
    buildMoneySlots(control);
    control.lastValue = undefined;
  }
  control.language = language;
  const copy = moneyCopy[language];
  const label = document.querySelector('label[for="' + id + '"]')
    ?? document.querySelector('label[for="' + id + '-part-0"]');
  if (label) {
    label.htmlFor = id + '-part-0';
    control.group.setAttribute('aria-label', label.textContent.trim());
  }
  for (const [index, part] of control.parts.entries()) {
    part.label.textContent = copy[currency][index];
  }
  if (control.lastValue !== original.value) {
    populateMoneySlots(control);
    control.lastValue = original.value;
    control.invalid = false;
  }
  renderMoneyTotal(control);
}

function buildMoneySlots(control) {
  const { original, slots, currency } = control;
  slots.replaceChildren();
  slots.dataset.currency = currency;
  control.parts = moneyUnits[currency].map(({ scale, limit, decimal }, index) => {
    const wrapper = document.createElement('label');
    const label = document.createElement('span');
    const input = document.createElement('input');
    input.id = original.id + '-part-' + index;
    input.type = 'text';
    input.inputMode = decimal ? 'decimal' : 'numeric';
    input.enterKeyHint = scale === 1 ? 'done' : 'next';
    input.autocomplete = 'off';
    input.setAttribute('aria-describedby', control.total.id);
    if (limit && !decimal) input.maxLength = limit;
    wrapper.append(label, input);
    slots.append(wrapper);

    input.addEventListener('input', event => {
      updateMoneyOriginal(control);
      if (event.inputType === 'insertText' && limit && !decimal && /^\d+$/.test(input.value)
        && input.value.length === limit) focusMoneySlot(control.parts[index + 1]?.input);
    });
    input.addEventListener('keydown', event => {
      const next = control.parts[index + 1]?.input;
      const previous = control.parts[index - 1]?.input;
      if (event.key === 'Enter' && next) {
        event.preventDefault();
        focusMoneySlot(next);
      }
      if (event.key === 'Backspace' && !input.value && previous) {
        event.preventDefault();
        previous.focus();
      }
    });
    return { input, label, scale, limit, decimal };
  });
}

function focusMoneySlot(input) {
  if (!input) return;
  input.focus();
  input.select();
}

function populateMoneySlots({ original, parts }) {
  const value = original.valueAsNumber;
  const valid = Number.isFinite(value) && value >= 0;
  const whole = Math.trunc(value);
  for (const [index, part] of parts.entries()) {
    const range = index ? parts[index - 1].scale / part.scale : Infinity;
    const digits = Math.floor(whole / part.scale);
    const amount = range === Infinity ? digits : digits % range;
    const fraction = part.decimal ? value - whole : 0;
    const isLast = index === parts.length - 1;
    part.input.value = valid && (amount || fraction || isLast)
      ? String(Number((amount + fraction).toFixed(8)))
      : '';
  }
}

function updateMoneyOriginal(control) {
  const { original, parts } = control;
  let anyValue = false;
  let invalid = false;
  let value = 0;
  for (const part of parts) {
    const text = part.input.value.trim().replace(',', '.');
    if (!text) continue;
    anyValue = true;
    const valid = (part.decimal ? /^\d*(?:\.\d+)?$/ : /^\d+$/).test(text)
      && (!part.limit || Number(text) < 10 ** part.limit);
    invalid ||= !valid;
    value += Number(text) * part.scale;
  }
  control.invalid = invalid || !Number.isFinite(value) || value > Number.MAX_SAFE_INTEGER;
  original.value = anyValue && !control.invalid ? String(value) : '';
  control.lastValue = original.value;
  original.dispatchEvent(new Event('input', { bubbles: true }));
}

function renderMoneyTotal(control) {
  const copy = moneyCopy[control.language];
  const { original, parts, total, currency } = control;
  const invalid = control.invalid || original.getAttribute('aria-invalid') === 'true';
  for (const { input } of parts) input.setAttribute('aria-invalid', String(invalid));
  const value = original.valueAsNumber;
  total.textContent = control.invalid ? copy.invalid : copy.total + ' · ' + (
    Number.isFinite(value)
      ? value.toLocaleString(copy.locale, { maximumFractionDigits: currency === 'TWD' ? 8 : 0 }) + ' ' + currency
      : '—'
  );
}
