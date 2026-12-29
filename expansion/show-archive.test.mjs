import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./show-archive.js', import.meta.url), 'utf8'), { window: root }); return root.RBUShowArchive; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates shows', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.validateShow({ id:'s1', type:'gameday', title:'GameDay' }).id, 's1');
  assert.equal(api.validateShow({ type:'x' }), null);
});

test('adds and lists shows', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.add({ id:'s1', type:'gameday', title:'GameDay', season:2024, week:5 }).ok, true);
  assert.equal(api.list().length, 1);
  assert.equal(api.get('s1').title, 'GameDay');
});

test('dedupes by id', () => {
  const api = load({ localStorage: storage() });
  api.add({ id:'s1', type:'gameday', title:'A' });
  api.add({ id:'s1', type:'gameday', title:'B' });
  assert.equal(api.list().length, 1);
  assert.equal(api.get('s1').title, 'B');
});