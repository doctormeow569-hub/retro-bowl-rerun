import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./multiplayer-settings.js', import.meta.url), 'utf8'), { window: root }); return root.RBUMultiplayerSettings; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates settings', () => {
  const api = load({ localStorage: storage() });
  const v = api.validateSettings({ player1Control:'keyboard', player2Control:'controller', quarterLength:7, difficulty:'hard', soundEnabled:true });
  assert.equal(v.player2Control, 'controller');
  assert.equal(v.quarterLength, 7);
});

test('stores and retrieves settings', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.set({ player1Control:'keyboard', player2Control:'keyboard', quarterLength:3, difficulty:'easy', soundEnabled:false }).ok, true);
  const g = api.get();
  assert.equal(g.quarterLength, 3);
  assert.equal(g.difficulty, 'easy');
  assert.equal(g.soundEnabled, false);
});