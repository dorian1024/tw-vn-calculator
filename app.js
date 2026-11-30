'use strict';
const get = id => document.getElementById(id);
const key = 'lindaimi.tw-vn.v1';
const defaults = {tw:'full', vn:'mekong', twCustom:'', vnCustom:'', direction:'tw', amount:'100'};
const units = {tw:'TWD', vn:'VND'};
const names = {tw:'台灣', vn:'越南'};
const quick = {tw:[50,100,500,1000], vn:[10000,50000,100000,500000]};
const number = (n, digits=2) => n.toLocaleString('zh-TW',{maximumFractionDigits:digits});
const compact = n => n >= 1e6 ? number(n/1e6,3)+' triệu' : number(n/1000,3)+' K';
const salary = r => r.monthly ?? r.annual/12;
const tone = (country,id) => ({taichung:'#9b6aca',tainan:'#219a99',mekong:'#c89a35'}[id] ??
  (country==='tw' ? '#3d85c8' : ['urban','new','outer','old'].includes(id) ? '#ce6262' : '#789181'));
const parse = v => String(v).trim()==='' ? NaN : Number(v);
let state = {...defaults};
let data;
function restore(){
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if(!saved) return;
    for(const c of ['tw','vn']){
      if(saved[c]==='custom'||data[c].some(r=>r.id===saved[c])) state[c]=saved[c];
      if(typeof saved[c+'Custom']==='string') state[c+'Custom']=saved[c+'Custom'];
    }
    if(['tw','vn'].includes(saved.direction)) state.direction=saved.direction;
    if(typeof saved.amount==='string') state.amount=saved.amount;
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
    const label=c==='tw'?'台灣':'越南';
    get('settings').insertAdjacentHTML('beforeend',`<label for="${c}"><i class="dot" id="${c}Dot"></i>${label}月收入</label><select id="${c}"></select><div id="${c}Field"><label for="${c}Custom">自訂月收入（${units[c]}）</label><input id="${c}Custom" type="number" step="any" inputmode="decimal"></div><small id="${c}Note"></small>`);
    for(const r of data[c]) get(c).add(new Option(r.name,r.id));
    get(c).add(new Option('自訂收入','custom'));
  }
}
function render(){
  for(const c of ['tw','vn']){
    const region=data[c].find(r=>r.id===state[c]);
    const valid=Number.isFinite(income(c)) && income(c)>0;
    get(c+'Field').hidden=!!region;
    get(c+'Custom').setAttribute('aria-invalid',String(!valid));
    get(c+'Dot').style.setProperty('--tone',tone(c,state[c]));
    get(c+'Note').textContent=valid ? money(income(c),c)+(c==='vn'?'（'+compact(income(c))+'）':'')+'／月 · '+(region?.note??'自訂收入') : '請輸入大於零的月收入。';
  }
  const from=state.direction, to=from==='tw'?'vn':'tw';
  const amount=parse(state.amount), ratio=amount/income(from), factor=income(to)/income(from);
  const priceOK=Number.isFinite(amount)&&amount>=0;
  const valid=priceOK && [income(from),income(to)].every(n=>Number.isFinite(n)&&n>0) && [factor,ratio*100,ratio*income(to)].every(Number.isFinite);
  get('amount').setAttribute('aria-invalid',String(!priceOK));
  get('currency').textContent='（'+units[from]+'）';
  get('result').textContent=valid?money(ratio*income(to),to):'—';
  get('short').textContent=valid?(to==='vn'?compact(ratio*income(to))+' · ':'')+names[to]+'等值消費':priceOK?'請確認月收入與金額範圍。':'請輸入零或正數的商品價格。';
  get('share').textContent=valid?number(ratio*100,4)+'%':'—';
  get('factor').textContent=valid?number(factor,6)+' '+units[to]+'/'+units[from]:'—';
  get('caption').textContent='依目前'+names[from]+'收入，比較'+names[to]+'各地的同等負擔金額。';
  get('rows').replaceChildren();
  for(const r of data[to]){
    const value=ratio*salary(r);
    const row=document.createElement('div');
    row.className='row';
    row.innerHTML=`<span><i class="dot" style="--tone:${tone(to,r.id)}"></i>${r.name}</span><b>${valid&&Number.isFinite(value)?money(value,to)+(to==='vn'?'<small>'+compact(value)+'</small>':''):'—'}</b>`;
    get('rows').append(row);
  }
}
function sync(){
  for(const id of Object.keys(defaults)) get(id).value=state[id];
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
  const res=await fetch('./data.json');
  if(!res.ok) throw Error();
  data=await res.json();
  restore();buildSettings();sync();
  for(const id of Object.keys(defaults)){
    get(id).addEventListener(get(id).tagName==='SELECT'?'change':'input',()=>{
      state[id]=get(id).value;
      if(id==='direction') sync(); else render();
      save();
    });
  }
  get('reset').onclick=()=>{state={...defaults};sync();save();};
  if('serviceWorker' in navigator){
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
    get('offline').textContent='已可離線使用';
  }
}
start().catch(()=>{get('offline').textContent='資料或離線快取載入失敗，請連線後重新整理。';});
