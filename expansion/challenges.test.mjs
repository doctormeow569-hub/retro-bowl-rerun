import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./challenges.js', import.meta.url), 'utf8'), { window: root }); return root.RBUChallenges; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates challenges', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.validateChallenge({ id:'c1', title:'Comeback' }).id, 'c1');
  assert.equal(api.validateChallenge({ title:'x' }), null);
});

test('adds and completes challenge', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.add({ id:'c1', title:'Comeback', type:'gameplay' }).ok, true);
  assert.equal(api.list().length, 1);
  assert.equal(api.complete('c1').ok, true);
  assert.equal(api.get('c1').status, 'completed');
});