import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { tw } = JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8'));
const monthlySources = {
  full: '主計總處 2025 年工業及服務業薪資統計',
  minimum: '勞動部 2026 年最低工資公告',
};
const countyIds = new Set();
const results = tw.map(region => {
  if (region.monthly !== undefined) {
    assert.ok(monthlySources[region.id] && Number.isFinite(region.monthly) && region.monthly > 0);
    return { 選項: region.name, 年薪來源金額: '', 月收入TWD: region.monthly, 口徑: monthlySources[region.id] };
  }

  const counties = region.members ?? [region];
  assert.ok(counties.length > 0, region.name);
  let annualTotal = 0;
  for (const county of counties) {
    assert.ok(county.id && !countyIds.has(county.id), county.name);
    assert.ok(Number.isFinite(county.annual) && county.annual > 0, county.name);
    countyIds.add(county.id);
    annualTotal += county.annual;
  }
  return {
    選項: region.name,
    年薪來源金額: counties.map(county => `${county.name} ${county.annual.toLocaleString('en-US')}`).join('、'),
    月收入TWD: annualTotal / counties.length / 12,
    口徑: '主計總處 2024 年含獎金全年總薪資中位數，表 7',
  };
});

assert.equal(countyIds.size, 20, '2024 年表 7 涵蓋 20 個縣市');
console.table(results);
