import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(root){ runInNewContext(readFileSync(new URL('./storyline-central.js', import.meta.url), 'utf8'), { window: root }); return root.RBUStorylineCentral; }
function storage(){ const data=new Map(); return { getItem(k){return data.has(k)?data.get(k):null;}, setItem(k,v){data.set(k,String(v));}, removeItem(k){data.delete(k);} }; }

test('validates storyline records', () => {
  const api = load({ localStorage: storage() });
  const valid = api.validate({ id:'s1', type:'underdog-run', title:'Underdog', description:'A run', saveId:'save1' });
  assert.ok(valid);
  assert.equal(valid.type, 'underdog-run');
  assert.equal(api.validate({ ...valid, type:'bad' }), null);
  assert.equal(api.validate({ ...valid, id:'' }), null);
});

test('stores and removes storylines', () => {
  const root = { localStorage: storage() };
  const api = load(root);
  const r = api.add({ id:'s1', type:'heisman-campaign', title:'Heisman', description:'Campaign' });
  assert.equal(r.ok, true);
  assert.equal(api.list().length, 1);
  assert.equal(api.add({ id:'s1', type:'heisman-campaign', title:'Dup', description:'Dup' }).ok, false);
  assert.equal(api.remove('s1').ok, true);
  assert.equal(api.list().length, 0);
});

test('types list is stable', () => {
  const api = load({ localStorage: storage() });
  assert.ok(api.types().includes('cinderella'));
  assert.equal(api.types().length, 13);
});