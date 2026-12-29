import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./creation-metadata.js', import.meta.url), 'utf8'), { window: root }); return root.RBUCreationMetadata; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates creations', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.validateCreation({ id:'c1', type:'team', name:'My Team' }).id, 'c1');
  assert.equal(api.validateCreation({ type:'team', name:'x' }), null);
});

test('adds and removes creations', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.add({ id:'c1', type:'team', name:'My Team' }).ok, true);
  assert.equal(api.list().length, 1);
  assert.equal(api.remove('c1').ok, true);
  assert.equal(api.list().length, 0);
});