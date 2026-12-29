import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./practice-settings.js', import.meta.url), 'utf8'), { window: root }); return root.RBUPracticeSettings; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates settings', () => {
  const api = load({ localStorage: storage() });
  const v = api.validateSettings({ down:3, distance:7, ballPosition:40, hash:'left', quarter:2, timeouts:2, unlimitedStamina:false, injuriesEnabled:true, penaltiesEnabled:true });
  assert.equal(v.down, 3);
  assert.equal(v.distance, 7);
  assert.equal(v.hash, 'left');
});

test('stores and retrieves settings', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.set({ down:4, distance:1, ballPosition:99, hash:'right', quarter:4, timeouts:1, unlimitedStamina:true, injuriesEnabled:false, penaltiesEnabled:false }).ok, true);
  const g = api.get();
  assert.equal(g.down, 4);
  assert.equal(g.distance, 1);
  assert.equal(g.ballPosition, 99);
});