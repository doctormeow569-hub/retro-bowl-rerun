import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./program-prestige.js', import.meta.url), 'utf8'), { window: root }); return root.RBUProgramPrestige; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('default prestige is 50', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.get('team1'), 50);
});

test('set clamps values', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.set('team1', 150).value, 100);
  assert.equal(api.set('team1', -10).value, 0);
  assert.equal(api.set('team1', 73).value, 73);
});

test('adjust updates value', () => {
  const api = load({ localStorage: storage() });
  api.set('team1', 50);
  assert.equal(api.adjust('team1', 5).value, 55);
  assert.equal(api.adjust('team1', -100).value, 0);
});

test('list returns entries', () => {
  const api = load({ localStorage: storage() });
  api.set('a', 60);
  api.set('b', 40);
  assert.equal(api.list().length, 2);
});