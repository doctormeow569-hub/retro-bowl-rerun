import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./save-management.js', import.meta.url), 'utf8'), { window: root }); return root.RBUSaveManagement; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates save slots', () => {
  const api = load({ localStorage: storage() });
  const valid = api.validateSlot({ id:'s1', name:'Slot 1', data:{a:1} });
  assert.ok(valid);
  assert.equal(api.validateSlot({ id:'', name:'x' }), null);
  assert.equal(api.validateSlot('bad'), null);
});

test('creates, renames, exports and imports slots', () => {
  const root = { localStorage: storage() };
  const api = load(root);
  assert.equal(api.create({ id:'s1', name:'Slot 1', data:{x:2} }).ok, true);
  assert.equal(api.list().length, 1);
  assert.equal(api.rename('s1','Renamed').ok, true);
  assert.equal(api.list()[0].name, 'Renamed');
  const exp = api.export('s1');
  assert.equal(exp.ok, true);
  assert.equal(api.import(exp.text).ok, true);
  assert.equal(api.remove('s1').ok, true);
  assert.equal(api.list().length, 0);
});

test('rejects invalid imports', () => {
  const api = load({ localStorage: storage() });
  assert.equal(api.validateImport('{bad'), null);
  assert.equal(api.validateImport('[]'), null);
  assert.equal(api.validateImport('{"id":"x","name":"y"}').id, 'x');
});