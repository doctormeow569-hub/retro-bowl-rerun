import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = (f) => readFileSync(new URL('./' + f, import.meta.url), 'utf8');

function setup() {
  let field = null, storage = {}, upgrades = [];
  const state = { user: 0, year: 2, week: 3, phase: 'season', teams: Array.from({ length: 32 }, () => []), office: { facilities: [2, 1, 1], credits: 8, staff: [] } };
  const root = {
    RBC27: { saveFields: { add: (k, v) => { field = v; } }, master: () => ({ gmlco_mode: true, gmlqb_mode: 0, gmlyear: 1 }), online: () => false },
    RBC27ProLeague: { state: () => state, team: (i) => 'Team ' + (i + 1), franchise: () => true },
    RBC27FranchiseCore: { office: (s) => s.office, upgrade: (s, kind, i) => upgrades.push([kind, i]) },
    localStorage: { getItem: (k) => storage[k] ?? null, setItem: (k, v) => storage[k] = v }
  };
  runInNewContext(read('world-view.js'), { window: root, console, requestAnimationFrame: (fn) => root.requestAnimationFrame(fn) });
  return { root, W: root.RBEWorldView, R: root.RBBuildingRegistry };
}

const REQUIRED_FIELDS = ['id', 'name', 'level', 'route', 'available', 'desc', 'status', 'notifications', 'upgrades', 'x', 'y', 'w', 'h'];

test('building registry lists every campus and city building with required fields', () => {
  const { R } = setup();
  for (const level of ['campus', 'city']) {
    assert.ok(Array.isArray(R[level]) && R[level].length > 0);
    for (const b of R[level]) {
      for (const f of REQUIRED_FIELDS) assert.ok(Object.prototype.hasOwnProperty.call(b, f), `${level}/${b.id} missing ${f}`);
      assert.equal(typeof b.id, 'string');
      assert.ok(b.name.length > 0);
      assert.ok(['college', 'nfl'].includes(b.level));
      assert.ok(['available', 'planned'].includes(b.status));
      assert.equal(b.available, b.status === 'available');
      assert.ok(Array.isArray(b.notifications));
    }
  }
});

test('registry is consistent with interactive buildings', () => {
  const { W, R } = setup();
  const interactive = W.buildings();
  const regAvail = (arr) => arr.filter((b) => b.available).map((b) => b.id).sort();
  assert.deepEqual(Array.from(regAvail(R.campus)).sort(), Array.from(interactive.campus, (b) => b.id).sort());
  assert.deepEqual(Array.from(regAvail(R.city)).sort(), Array.from(interactive.city, (b) => b.id).sort());
});

test('every available building has a non-null route that exists in ACTIONS', () => {
  const { W, R } = setup();
  const actions = W.actions;
  for (const level of ['campus', 'city']) {
    for (const b of R[level]) {
      if (b.available) {
        assert.ok(b.route, `${level}/${b.id} available but route is null`);
        assert.ok(actions.includes(b.route), `${level}/${b.id} route ${b.route} not in ACTIONS`);
      } else {
        assert.equal(b.route, null, `${level}/${b.id} planned but has a route`);
      }
    }
  }
});

test('no unrelated campus building redirects to League Rules', () => {
  const { R } = setup();
  const collegeRulesUsers = R.campus.filter((b) => b.available && b.route === 'collegeRules').map((b) => b.id);
  assert.deepEqual(Array.from(collegeRulesUsers), ['athletics'], 'only Athletics Office may open League Rules');
});

test('campus interactive set is small and functional', () => {
  const { W } = setup();
  const ids = Array.from(W.buildings().campus, (b) => b.id).sort();
  assert.deepEqual(ids, ['athletics', 'media', 'practice', 'recruiting', 'stadium', 'trophy']);
});

test('openAction returns false for unknown actions and true for known ones', () => {
  const { W } = setup();
  assert.equal(W.openAction('definitely-not-an-action'), false);
  assert.equal(W.actionFor('campus', 'recruiting'), 'recruit');
  assert.equal(W.actionFor('campus', 'nope'), null);
});
