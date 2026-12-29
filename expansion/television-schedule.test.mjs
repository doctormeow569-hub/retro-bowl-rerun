import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./television-schedule.js', import.meta.url), 'utf8'), { window: root }); return root.RBUTelevisionSchedule; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates shows', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.validateShow({ id:'gameday', type:'college-gameday', title:'GameDay' }).id, 'gameday');
  assert.equal(api.validateShow({ type:'x' }), null);
});

test('stores and retrieves shows', () => {
  const api = load({ localStorage: storage() });
  const res = api.setShows(2024,5,[{id:'gd',type:'college-gameday',title:'GameDay',day:'Saturday'},{id:'cf',type:'college-football-final',title:'Final'}]);
  assert.equal(res.ok,true);
  assert.equal(res.count,2);
  assert.equal(api.getShows(2024,5).length,2);
});