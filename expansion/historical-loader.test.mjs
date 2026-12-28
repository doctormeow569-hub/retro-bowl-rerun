/* Execute the actual patched native roster fill function in a small engine-map
 * harness. This exercises the integration, rather than only the JSON packs. */
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {join} from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
const dir=process.env.RBU_GAME_DIR;
test('patched native loader applies each historical pack on either side, restores current rosters, and rejects stale maps',{skip:!dir},()=>{
 const native=readFileSync(join(dir,'js','pe0e54eff250a5d42da8022798f1ddd9adffde582fcc2f844d3fb23cce2d2032d.js'),'utf8');
 const begin=native.indexOf('  function fillMatchList('),end=native.indexOf('  root.RBC27CommunityRosters.fillMatchList=fillMatchList;',begin);
 assert.ok(begin>=0&&end>begin,'Native loader anchor missing');
 const away=[],home=[],g={gmlexhibition:true,rbCollegeExhibition:true,gmlexh_roster_p0:away,gmlexh_roster_p1:home};
 const root={global:g,RBC27:{online:()=>false,master:()=>({})},ds_map_find_value:(m,k)=>m?.[k],ds_exists:(v,t)=>t===2?Array.isArray(v):!!v&&typeof v==='object'&&!Array.isArray(v)&&!v.destroyed,ds_list_size:l=>l.length,ds_list_find_value:(l,i)=>l[i]};
 runInNewContext(readFileSync(new URL('./historical-rosters.js',import.meta.url),'utf8'),{window:root});
 runInNewContext(readFileSync(new URL('./historical-exhibition.js',import.meta.url),'utf8'),{window:root});
 const api=root.RBUHistoricalExhibition;
 // Use the game's own scan lookup so that a reused roster slot cannot retain
 // the previous player's photo when a scan exists for the new player.
 root.RBC27.hook=()=>{};
 root.ds_map_exists=(map,key)=>Object.hasOwn(map,key);
 const scans=readFileSync(join(dir,'js','pbd1cf27f623bed656246a639bb73b19b48136b5698a1e05e69232bfe7d92d2f3.js'),'utf8');
 runInNewContext(scans,{window:root});
 const portraits=list=>list.map(p=>[p.skin,p.face_y,p.face_x].join(':'));
 const fallback=team=>({players:api.validate(root.RBUHistoricalPacks[0]).players.map((p,i)=>({...p,name:'Current Player '+i,rb_community_first:'Current',rb_community_last:'Player '+i}))});
 const ctx={root,ACTIVE:24,ds_exists:root.ds_exists,ds_map_find_value:root.ds_map_find_value,
  ds_list_size:root.ds_list_size,ds_list_find_value:root.ds_list_find_value,ds_map_set:(m,k,v)=>m[k]=v,
  ds_list_clear:l=>l.length=0,ds_list_add:(l,p)=>l.push(p),ds_map_destroy:p=>p.destroyed=true,
  gml_Script_s_create_player:(_a,_b,pos)=>({position:pos,face_set:2,skin:0,face_x:0,face_y:0,rb_facescan_id:'142:oldplayer'}),yyInst:()=>({}),YYASSET_REF:()=>0,
  exhibitionRoster:(_m,t)=>fallback(t),posNative:p=>({QB:1,RB:2,TE:3,WR:4,OL:5,DL:6,OLB:7,MLB:7,DB:8,S:9,K:10,P:10})[p],
  clamp:(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),communityNames:p=>({first:p.rb_community_first,last:p.rb_community_last}),console};
 runInNewContext(native.slice(begin,end)+'\nroot.fill=fillMatchList;',ctx);
 for(const pack of root.RBUHistoricalPacks){
  for(const side of [0,1]){
   const list=side===0?away:home,other=1-side,t={uid:pack.teamUid};
   api.clear(other);api.select(side,pack);
   assert.equal(api.entry({uid:-99},list),null,'Must not load a pack for the wrong team');
   root.fill({}, {},t,list);assert.equal(api.verifyLoaded(side,list).ok,true,pack.teamName+' '+pack.year+' side '+side);
   assert.equal(list.length,24);assert.equal(list[0].fname,pack.players[0].first);assert.equal(list[0].lname,pack.players[0].last);
   const expected=portraits(list);
   assert.equal(new Set(expected).size,24,pack.teamName+' '+pack.year+' duplicate portraits');
   for(const p of list){
    assert.equal(p.face_set,1);
    assert.equal(root.RBC27FaceScans.nativeId(p),root.RBC27FaceScans.rosterId(pack.teamUid,p.fname+' '+p.lname));
   }
   list[3].face_x=(list[3].face_x+1)%8;
   assert.equal(api.verifyLoaded(side,list).ok,false);
   root.fill({}, {},t,list);
   assert.deepEqual(portraits(list),expected,'Stale portrait must be repaired');
   const before=list.slice();root.fill({}, {},t,list);assert.deepEqual(list,before,'Same version should reuse its native maps');
   const old=list[0].fname;list[0].fname='Incorrect';assert.equal(api.verifyLoaded(side,list).ok,false);list[0].fname=old;
   api.clear(side);root.fill({}, {},t,list);assert.equal(api.verifyLoaded(side,list).ok,true);assert.equal(list[0].fname,'Current');
   assert.ok(list.every(p=>p.face_set===2),'Current roster should get its original portrait set back');
  }
 }
 const a=root.RBUHistoricalPacks.find(p=>p.teamUid===142&&p.year===2021),h=root.RBUHistoricalPacks.find(p=>p.teamUid===142&&p.year===2022);
 api.select(0,a);api.select(1,h);root.fill({}, {},{uid:142},away);root.fill({}, {},{uid:142},home);
 assert.equal(api.verifyLoaded(0,away).ok,true);assert.equal(api.verifyLoaded(1,home).ok,true);
 assert.equal(api.verifyLoaded(0,home).ok,false,'Opposite side must not use the other year');
});
