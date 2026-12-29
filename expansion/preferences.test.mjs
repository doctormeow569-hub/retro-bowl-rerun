import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./preferences.js', import.meta.url), 'utf8'), { window: root }); return root.RBUPreferences; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('favorites add and remove', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.addFavorite('team1').ok, true);
  assert.equal(api.listFavorites().length,1);
  assert.equal(api.listFavorites()[0],'team1');
  assert.equal(api.addFavorite('team1').ok, true);
  assert.equal(api.removeFavorite('team1').ok, true);
  assert.equal(api.listFavorites().length,0);
});

test('recents dedupe and limit', () => {
  const api = load({ localStorage: storage() });
  for(let i=0;i<15;i++) api.addRecent('t'+i);
  const r = api.listRecents();
  assert.equal(r.length, 12);
  assert.equal(r[0], 't14');
  assert.equal(r.includes('t0'), false);
});

test('empty ids rejected', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.addFavorite('').ok, false);
  assert.equal(api.addRecent('   ').ok, false);
});