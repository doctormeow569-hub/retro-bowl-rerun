import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./asset-registry.js', import.meta.url), 'utf8'), { window: root }); return root.RBUAssetRegistry; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates assets', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.validateAsset({ id:'a1', type:'helmet' }).id, 'a1');
  assert.equal(api.validateAsset({ type:'x' }), null);
});

test('adds and lists assets', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.add({ id:'a1', type:'helmet', name:'Modern Helmet', verified:true }).ok, true);
  assert.equal(api.list().length, 1);
  assert.equal(api.get('a1').verified, true);
});