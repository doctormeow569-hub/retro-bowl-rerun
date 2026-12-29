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
test('production workflow ships and tests feature hub',()=>{
 const pages=readFileSync(new URL('../.github/workflows/pages.yml',import.meta.url),'utf8');
 assert.match(pages,/cp expansion\/feature-hub.js/);assert.match(pages,/js\/expansion-feature-hub.js/);assert.match(pages,/node --test expansion\/feature-hub.test.mjs/);
 const patch=read('patch-coach-year.mjs');assert.match(patch,/RBUDynastyRules\?\.markSetup/);
});
