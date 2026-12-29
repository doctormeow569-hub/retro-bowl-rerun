import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./cfp-rankings.js', import.meta.url), 'utf8'), { window: root }); return root.RBUCFPRankings; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates entries', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.validateEntry({ teamId:'uga', rank:1, record:'12-0' }).teamId, 'uga');
  assert.equal(api.validateEntry({ teamId:'x', rank:0 }), null);
  assert.equal(api.validateEntry({ rank:1 }), null);
});

test('stores and retrieves rankings', () => {
  const api = load({ localStorage: storage() });
  const res = api.set(2024,12,[{teamId:'uga',rank:1,record:'12-0',prevRank:2,movement:'up'},{teamId:'osu',rank:2,record:'11-1'}]);
  assert.equal(res.ok,true);
  assert.equal(res.count,2);
  assert.equal(api.get(2024,12).length,2);
  assert.equal(api.get(2024,12)[0].rank,1);
});

test('invalid entries filtered', () => {
  const api = load({ localStorage: storage() });
  const res = api.set(2024,13,[{teamId:'a',rank:1},{bad:true}]);
  assert.equal(res.count,1);
});