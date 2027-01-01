import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {menuDOM} from './menu-dom-fixture.mjs';
const read=f=>readFileSync(new URL('./'+f,import.meta.url),'utf8');
const run=(file,root)=>runInNewContext(read(file),{window:root,console});
function setup(side='college',year=2009){
 const dom=menuDOM(),master={gmlco_mode:true,gmlyear:1};let fields;
 const root={...dom,global:{},RBC27:{master:()=>master,online:()=>false,saveFields:{add:(_,f)=>fields=f}},RBC27CoachMode:{saved:()=>({side,year}),historicalYear:()=>year}};
 run('coach-eras.js',root);run('dynasty-rules.js',root);run('historical-moments.js',root);run('feature-hub.js',root);
 return {root,fields,hub:root.RBEFeatureHub,body:root.document.body,rules:root.RBUDynastyRules,master};
}
test('mandatory new coach rules use actual saved year and can opt out of historical adapters',()=>{
 const {root,hub,body,rules,fields,master}=setup();assert.equal(rules.needsSetup(),false);
 fields.fresh();assert.equal(rules.needsSetup(),true);assert.equal(hub.setup('college'),true);
 assert.ok(body.find(e=>e.textContent==='CHOOSE YOUR RULES'));assert.ok(body.find(e=>e.textContent==='BCS'));
 body.find(e=>e.textContent==='SELECT NATIVE RULES').click();body.find(e=>e.textContent==='START COACH MODE').click();
 assert.equal(rules.needsSetup(),false);assert.equal(rules.state().collegePolicy,'modern');assert.equal(rules.collegeOvertime(),null);assert.equal(body.children.length,0);
 run('historical-postseason.js',root);master.gmlyear=10;assert.equal(root.RBUHistoricalPostseason.sizeFor(master),null);
 let value='';const io={string:(k,v)=>v!==''?(value=v):value};fields.save(io);fields.fresh();fields.load(io);assert.equal(rules.state().collegePolicy,'modern');assert.equal(rules.needsSetup(),false);
});
test('NFL new-save era choices apply overtime policy; year labels remain valid after 2026',()=>{
 const {hub,body,rules,fields,master}=setup('nfl',2012);fields.fresh();assert.equal(hub.setup('nfl'),true);body.find(e=>e.textContent==='START COACH MODE').click();
 assert.equal(rules.state().mode,'yearly');assert.equal(rules.nflOT(false).minutes,15);assert.equal(rules.nflOT(false).possession,'modified');
 master.gmlyear=25;assert.ok(hub.overview('college',2036,'era').length);
});
test('feature guide and historical catalog browse without pretending exact moments are playable',()=>{
 const {hub,body}=setup();assert.equal(hub.guide(),true);assert.ok(body.find(e=>e.textContent==='HISTORIC MOMENTS'));
 body.find(e=>e.textContent==='BROWSE MOMENTS').click();assert.ok(body.find(e=>e.textContent==='HISTORIC MOMENTS'));
 assert.ok(body.find(e=>e.textContent==='The Minneapolis Miracle'));assert.ok(body.find(e=>e.textContent==='OPEN EXHIBITION SETUP'));
 assert.ok(body.find(e=>typeof e.textContent==='string'&&e.textContent.includes('not yet wired')));
 const filter=body.find(e=>e.attrs['aria-label']==='Filter historical moments');filter.value='college';filter.onchange();assert.equal(body.find(e=>e.textContent==='The Minneapolis Miracle'),null);assert.ok(body.find(e=>e.textContent?.includes('Rose Bowl')));
 hub.close();assert.equal(body.children.length,0);
});
test('Play Angry Shockers card opens from the feature guide',()=>{
 const {hub,body}=setup();assert.equal(hub.shockersRun.length,4);
 assert.equal(hub.guide(),true);assert.ok(body.find(e=>e.textContent==='PLAY ANGRY'));
 body.find(e=>e.textContent==='ENTER KOCH ARENA').click();
 assert.ok(body.find(e=>e.textContent==='REVENGE AT RUPP'));
 assert.ok(body.find(e=>e.textContent==='73-71'));
 assert.ok(body.find(e=>typeof e.textContent==='string'&&e.textContent.includes('New Year')));
 hub.close();assert.equal(body.children.length,0);
});
test('production workflow ships and tests feature hub',()=>{
 const pages=readFileSync(new URL('../.github/workflows/pages.yml',import.meta.url),'utf8');
 assert.match(pages,/cp expansion\/feature-hub.js/);assert.match(pages,/js\/expansion-feature-hub.js/);assert.match(pages,/node --test expansion\/feature-hub.test.mjs/);
 const patch=read('patch-coach-year.mjs');assert.match(patch,/RBUDynastyRules\?\.markSetup/);
});

test('standalone practice uses a temporary fixture and consumes exactly one sandbox launch',()=>{
 const g={},m={},ticks=[];let plays=0;
 const teams=[{uid:142},{uid:36}],fix={away_team:142,home_team:36};
 const root={global:g,RBC27:{master:()=>m,online:()=>false},
  document:{getElementById:()=>({querySelector:()=>({click(){Object.assign(g,{gmlexhibition:true,rbCollegeExhibition:true,gmlexh_fix:fix});}})})},
  setInterval:f=>{ticks.push(f);return 1},ds_map_find_value:(map,k)=>map?.[k],
  room_get_name:()=> 'rm_exhibition',g_pBuiltIn:{get_current_room:()=>1},
  gml_Script_s_set_up_uniforms_exhibition:()=>{m.gmlteam=teams;},
  gml_Script_btn_click_Exhibition_Play:()=>{plays++;},
  RBUExhibitionYearUI:{cancelMoment(){},loadSelected:()=>({ok:true})}};
 run('practice-mode.js',root);const api=root.RBEPracticeMode;
 assert.equal(api.launchSandbox(),true);ticks[0]();assert.equal(plays,1);assert.equal(api.venueActive(),true);
 const c={gmlteam:teams};
 assert.equal(api.beginSandbox(c),true);assert.equal(c.gmlscrimmage,-25);assert.equal(c.gmldown,1);assert.equal(c.gmlyards,10);assert.equal(c.rbExpansionSandbox,true);
 assert.equal(api.beginSandbox(c),false);assert.equal(api.sessions(),1);
 root.RBC27.controller=()=>c;assert.equal(api.active(),true);assert.equal(api.venueActive(),true);
 g.gmlexhibition=false;assert.equal(api.active(),false);assert.equal(api.venueActive(),false);
});
