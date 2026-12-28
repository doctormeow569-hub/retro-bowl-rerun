import test from 'node:test';
import assert from 'node:assert/strict';
import {START_YEARS, offseason, validateStart, coachingDestinations} from './season-timeline.mjs';
import {PLAYOFF_DIVISIONS, createBracket, recordWinner, nextRound} from './playoffs.mjs';
import {validateClass, classForOffseason, mergeDraftClass} from './historical-classes.mjs';
for (const year of START_YEARS) {
 test('historical offseason '+year, ()=>{
  assert.equal(validateStart(year),year);
  assert.deepEqual(offseason(year),{season:year+1,recruitingClass:year+1,draftClass:year+1});
  for(const kind of ['recruiting','draft']) {
   assert.equal(classForOffseason([],kind,year).year,year+1);
   assert.equal(classForOffseason([],kind,year).missingHistoricalData,true);
  }
 });
}
for(const division of PLAYOFF_DIVISIONS) for(const size of [24,32,40,64]){
 test(division+' '+size+' team bracket',()=>{
  const seeds=Array.from({length:size},(_,i)=>division+'-'+(i+1));
  let b=createBracket(seeds,size), played=0;
  const byes=b.games.filter(g=>g.winner).map(g=>g.winner);
  assert.equal(byes.length,2**Math.ceil(Math.log2(size))-size);
  assert.ok(seeds.slice(0,byes.length).every(x=>byes.includes(x)));
  while(!b.champion){for(const g of b.games)if(!g.winner){b=recordWinner(b,g.id,g.a);played++}b=nextRound(b)}
  assert.equal(played,size-1);assert.equal(b.champion,seeds[0]);
 });
}
test('draft imports preserve identity and reject duplicates',()=>{
 const p={id:'test-1',name:'Fictional Player',position:'QB',classYear:2012,origin:'generated'};
 const pack={kind:'draft',year:2012,coverage:'generated',players:[p]};
 assert.throws(()=>validateClass({...pack,players:[p,p]}));
 assert.equal(mergeDraftClass(pack,[{...p,team:'Alternate team'}]).players.length,1);
 assert.equal(classForOffseason([pack],'draft',2011),pack);
});
test('middle school is opt-in',()=>{
 assert.ok(!coachingDestinations('high-school').includes('middle-school'));
 assert.ok(coachingDestinations('high-school',{middleSchool:true}).includes('middle-school'));
});
