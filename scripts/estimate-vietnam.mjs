import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Vietnam NSO Labour Force Survey 2024. Counts in thousands of people.
// Table 3.2: non-agricultural wage workers and their share of all employment.
const urbanEmployed = 12386.4 / 0.622;
const ruralEmployed = 13492.6 / 0.422;
const hanoiWageWorkersProxy = 2578.1;
const hcmWageWorkersProxy = 3166.1;

// Table 11: wage-worker shares. Table 2.1: Mekong total employment.
const nationalUrban = urbanEmployed * 0.636;
const nationalRural = ruralEmployed * 0.476;
const mekongUrbanEmploymentShare = (0.450 - 0.419) / (0.536 - 0.419);
const mekongUrban = 9361.3 * mekongUrbanEmploymentShare * 0.536;

// Table 15: monthly earnings in thousands of VND.
const earnings = {
  national: { urban: 9725, rural: 7799 },
  hanoi: { overall: 11253, urban: 12832, rural: 9395 },
  hcm: { overall: 9966, urban: 10240, rural: 9042 },
  mekong: { urban: 7758 },
};

function splitCity(workers, { overall, urban, rural }) {
  const urbanWorkers = workers * (overall - rural) / (urban - rural);
  return { urban: urbanWorkers, rural: workers - urbanWorkers };
}

const hanoi = splitCity(hanoiWageWorkersProxy, earnings.hanoi);
const hcm = splitCity(hcmWageWorkersProxy, earnings.hcm);
const mekongUrbanIncome = mekongUrban * earnings.mekong.urban;
const zones = [
  {
    id: 'zone-1',
    workers: hanoiWageWorkersProxy + hcmWageWorkersProxy,
    income: hanoiWageWorkersProxy * earnings.hanoi.overall + hcmWageWorkersProxy * earnings.hcm.overall,
  },
  {
    id: 'zone-2',
    workers: nationalUrban - hanoi.urban - hcm.urban - mekongUrban,
    income: nationalUrban * earnings.national.urban - hanoi.urban * earnings.hanoi.urban
      - hcm.urban * earnings.hcm.urban - mekongUrbanIncome,
  },
  {
    id: 'zone-3',
    workers: nationalRural - hanoi.rural - hcm.rural + mekongUrban,
    income: nationalRural * earnings.national.rural - hanoi.rural * earnings.hanoi.rural
      - hcm.rural * earnings.hcm.rural + mekongUrbanIncome,
  },
];

const options = JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8')).vn;
const results = zones.map(({ id, workers, income }) => {
  assert.ok(workers > 0 && income > 0, id);
  const monthly = income / workers * 1000;
  const roundedMonthly = Math.round(monthly / 100000) * 100000;
  return { id, workersInThousands: workers, monthly, roundedMonthly };
});
console.table(results);
assert.deepEqual(options.map(({ id, monthly }) => [id, monthly]),
  results.map(({ id, roundedMonthly }) => [id, roundedMonthly]));
