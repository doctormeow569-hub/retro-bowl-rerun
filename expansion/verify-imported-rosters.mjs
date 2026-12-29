import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const index=process.argv[2];if(!index)throw Error('Historical index path required');
const root={};const load=f=>runInNewContext(readFileSync(f,'utf8'),{window:root});
load(index);load(new URL('./imported-rosters.js',import.meta.url));load(new URL('./historical-exhibition.js',import.meta.url));
let count=0;const years=new Set();
for(const uid of Object.keys(root.RBUImportedRosterIndex)){
 const packs=root.RBUImportedRosters.available(Number(uid));
 assert.equal(new Set(packs.map(p=>p.year)).size,packs.length);
 for(const p of packs){
  const validated=root.RBUHistoricalExhibition.validate(p);assert.equal(validated.players.length,24);
  assert.equal(new Set(validated.players.map(v=>[v.skin,v.face_y,v.face_x].join(':'))).size,24);
  assert.equal(new Set(p.players.map(v=>v.id)).size,24);years.add(p.year);count++;
 }
}
assert.ok(count>=1087,'Previous published coverage must not shrink');for(let y=2020;y<=2025;y++)assert.ok(years.has(y));assert.ok(years.size>6,'No older season added');
console.log('Validated',count,'imported historical lineups and distinct portraits; seasons',Array.from(years).sort().join(', '));
