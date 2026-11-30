'use strict';
const get = id => document.getElementById(id);
const key = 'tw-vn-calculator.settings';
const defaults = {tw:'full', vn:'zone-1', twCustom:'', vnCustom:'', direction:'tw', amount:'100', twPrice:'', vnPrice:'', language:'zh-Hant'};
const units = {tw:'TWD', vn:'VND'};
const sources = {
  full: 'https://www.stat.gov.tw/News_Content.aspx?n=3703&s=235863',
  minimum: 'https://www.mol.gov.tw/1607/28162/28166/28180/70460/76761/76833/',
  counties: 'https://www.dgbas.gov.tw/News_Content.aspx?n=3602&s=235514',
  vietnam: 'https://www.nso.gov.vn/wp-content/uploads/2026/05/01-Sach-Bao-cao-lao-dong-viec-lam-2024.pdf',
};
const quick = {tw:[50,100,500,1000], vn:[10000,50000,100000,500000]};
const number = (n, digits=2) => n.toLocaleString(({vi:'vi-VN', en:'en-US'})[state.language] ?? 'zh-TW',{maximumFractionDigits:digits});
const compact = n => n >= 1e6 ? number(n/1e6,3)+(state.language === 'en' ? ' million' : ' triệu') : number(n/1000,3)+' K';
function salary(region){
  if(region.members){
    const total = region.members.reduce((sum, county) => sum + county.annual, 0);
    return total / region.members.length / 12;
  }
  return region.monthly ?? region.annual / 12;
}
const tone = (country,id) => ({'chang-tou':'#9b6aca','nan-gao':'#219a99','zone-3':'#c89a35'}[id] ??
  (country==='tw' ? '#3d85c8' : id==='zone-1' ? '#ce6262' : '#789181'));
const parse = v => String(v).trim()==='' ? NaN : Number(v);
let state = {...defaults};
let data;
let offlineStatus;
const originalLabels = {};
const strings = () => languages[state.language];
function restore(){
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if(!saved) return;
    if(Object.hasOwn(languages, saved.language)) state.language = saved.language;
    if(saved.tw === 'minimum2025') saved.tw = 'minimum';
    const previousVietnamIncome = new Map([
      ['urban', '10240000'], ['old', '9966000'], ['outer', '9042000'], ['fixed', '10000000'],
      ['zone-4', '6400000'], ['mekong', '7189000'], ['new', '10455000'], ['rural', '7300000'],
    ]).get(saved.vn);
    if(previousVietnamIncome){
      saved.vn = 'custom';
      saved.vnCustom = previousVietnamIncome;
    }
    for(const c of ['tw','vn']){
      const region = data[c].find(r => r.id === saved[c] || r.members?.some(m => m.id === saved[c]));
      if(region) state[c] = region.id;
      if(saved[c] === 'custom') state[c] = 'custom';
      if(typeof saved[c+'Custom']==='string') state[c+'Custom']=saved[c+'Custom'];
    }
    if(['tw','vn'].includes(saved.direction)) state.direction=saved.direction;
    for (const id of ['amount', 'twPrice', 'vnPrice']) {
      if (typeof saved[id] === 'string') state[id] = saved[id];
    }
  } catch {}
}
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
function income(c){
  const region=data[c].find(r=>r.id===state[c]);
  return region ? salary(region) : parse(state[c+'Custom']);
}
function money(value,c){
  return number(value,c==='tw'?2:0)+' '+units[c];
}
function buildSettings(){
  for(const c of ['tw','vn']){
    get('settings').insertAdjacentHTML('beforeend',`<label for="${c}"><i class="dot" id="${c}Dot"></i><span id="${c}IncomeLabel"></span></label><select id="${c}"></select><div id="${c}Field"><label id="${c}CustomLabel" for="${c}Custom"></label><input id="${c}Custom" type="number" step="any" inputmode="decimal"></div><small id="${c}Note"></small>`);
  }
}

const languageButtons = document.querySelectorAll('[data-language]');
const inputIds = Object.keys(defaults).filter(id => id !== 'language');

function localize() {
  const copy = strings();
  document.documentElement.lang = state.language;
  for (const button of languageButtons) {
    const active = button.dataset.language === state.language;
    button.setAttribute('aria-pressed', String(active));
    if (active) {
      get('languageFlag').src = button.querySelector('img').src;
      get('languageName').textContent = button.textContent.trim();
      get('languageName').lang = state.language;
    }
  }
  for (const [id, label] of Object.entries(originalLabels)) {
    get(id).textContent = copy.labels?.[id] ?? label;
  }
  document.title = get('pageTitle').textContent;
  for (const c of ['tw', 'vn']) {
    get(c+'IncomeLabel').textContent = copy.income(copy[c]);
    get(c+'CustomLabel').textContent = copy.customIncome(units[c]);
    get(c).replaceChildren();
    for (const region of data[c]) get(c).add(new Option(regionLabel(region, state.language), region.id));
    get(c).add(new Option(copy.custom, 'custom'));
  }
  if (offlineStatus) get('offline').textContent = copy[offlineStatus];
}
function renderPriceComparison(copy) {
  const shares = {};
  let invalidPrice = false;
  for (const country of ['tw', 'vn']) {
    const id = country + 'Price';
    const price = parse(state[id]);
    const monthlyIncome = income(country);
    const share = price / monthlyIncome * 100;
    const priceValid = Number.isFinite(price) && price >= 0;
    const inputInvalid = get(id).validity.badInput || (state[id] !== '' && !priceValid);
    get(id).setAttribute('aria-invalid', String(inputInvalid));
    invalidPrice ||= inputInvalid;
    shares[country] = priceValid && monthlyIncome > 0 && Number.isFinite(monthlyIncome)
      && Number.isFinite(share) ? share : NaN;
    get(id + 'Share').textContent = Number.isFinite(shares[country]) ? number(shares[country], 4) + '%' : '—';
  }

  const gap = shares.tw - shares.vn;
  const result = get('priceComparisonResult');
  if (invalidPrice) result.textContent = copy.invalidPrice;
  else if (!state.twPrice || !state.vnPrice) result.textContent = copy.priceMissing;
  else if (!Number.isFinite(gap)) result.textContent = copy.invalidRange;
  else if (Math.abs(gap) < 0.00005) result.textContent = copy.priceTie;
  else result.textContent = copy.priceHigher(copy[gap > 0 ? 'tw' : 'vn'], number(Math.abs(gap), 4));
}

function render(){
  const copy = strings();
  renderPriceComparison(copy);
  for(const c of ['tw','vn']){
    const region=data[c].find(r=>r.id===state[c]);
    const valid=Number.isFinite(income(c)) && income(c)>0;
    get(c+'Field').hidden=!!region;
    get(c+'Custom').setAttribute('aria-invalid',String(!valid));
    get(c+'Dot').style.setProperty('--tone',tone(c,state[c]));
    get(c+'Note').textContent=valid ? money(income(c),c)+(c==='vn'?'（'+compact(income(c))+'）':'')+copy.month+' · '+regionNote(region,c,state.language) : copy.invalidIncome;
    const label = copy[c] + ' · ' + (region ? regionLabel(region,state.language) : copy.custom);
    get(c+'Basis').textContent = label + ' · ' + get(c+'Note').textContent;
    const link = get(c+'Source');
    link.hidden = !region;
    if(region) link.href = c === 'vn' ? sources.vietnam : sources[region.id] ?? sources.counties;
  }
  const from=state.direction, to=from==='tw'?'vn':'tw';
  const amount=parse(state.amount), ratio=amount/income(from), factor=income(to)/income(from);
  const priceOK=Number.isFinite(amount)&&amount>=0;
  const valid=priceOK && [income(from),income(to)].every(n=>Number.isFinite(n)&&n>0) && [factor,ratio*100,ratio*income(to)].every(Number.isFinite);
  get('amount').setAttribute('aria-invalid',String(!priceOK));
  get('currency').textContent='（'+units[from]+'）';
  get('result').textContent=valid?money(ratio*income(to),to):'—';
  get('short').textContent=valid?(to==='vn'?compact(ratio*income(to))+' · ':'')+copy.equivalent(copy[to]):priceOK?copy.invalidRange:copy.invalidPrice;
  get('share').textContent=valid?number(ratio*100,4)+'%':'—';
  get('factor').textContent=valid?number(factor,6)+' '+units[to]+'/'+units[from]:'—';
  get('caption').textContent=copy.compare(copy[from],copy[to]);
  get('rows').replaceChildren();
  for(const r of data[to]){
    const value=ratio*salary(r);
    const row=document.createElement('div');
    row.className='row';
    row.innerHTML=`<span><i class="dot" style="--tone:${tone(to,r.id)}"></i>${regionLabel(r,state.language)}</span><b>${valid&&Number.isFinite(value)?money(value,to)+(to==='vn'?'<small>'+compact(value)+'</small>':''):'—'}</b>`;
    get('rows').append(row);
  }
}
function sync(){
  for(const id of inputIds) get(id).value=state[id];
  get('quick').replaceChildren();
  for(const price of quick[state.direction]){
    const button=document.createElement('button');
    button.textContent=state.direction==='vn'?compact(price):number(price);
    button.onclick=()=>{state.amount=String(price);get('amount').value=price;render();save();};
    get('quick').append(button);
  }
  render();
}
async function start(){
  const res=await fetch('./data.json?v=V1.3.19');
  if(!res.ok) throw Error();
  data=await res.json();
  restore();
  for (const id of Object.keys(languages.vi.labels)) originalLabels[id] = get(id).textContent;
  buildSettings();
  localize();
  sync();
  for(const id of inputIds){
    get(id).addEventListener(get(id).tagName==='SELECT'?'change':'input',()=>{
      state[id]=get(id).value;
      if(id==='direction') sync(); else render();
      save();
    });
  }
  const menu = get('languageMenu');
  function closeLanguageMenu() {
    menu.open = false;
    get('languageTrigger').focus();
  }
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) closeLanguageMenu();
  });
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  for (const button of languageButtons) {
    button.addEventListener('click', () => {
      closeLanguageMenu();
      state.language = button.dataset.language;
      localize();
      sync();
      save();
    });
  }
  get('reset').onclick=()=>{state={...defaults, language:state.language};sync();save();};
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
    offlineStatus = 'ready';
    get('offline').textContent = strings().ready;
  }
}
start().catch(()=>{offlineStatus = 'error'; get('offline').textContent = strings().error;});
