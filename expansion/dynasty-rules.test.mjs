import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const load=(file,root)=>runInNewContext(readFileSync(new URL('./'+file,import.meta.url),'utf8'),{window:root});
test('historical rules boundary and save-scoped switch',()=>{
 let fields,year=1,storage={};const root={RBC27:{online:()=>false,master:()=>({gmlyear:year,gmlco_mode:true}),saveFields:{add:(_,v)=>fields=v}},RBC27CoachMode:{saved:()=>({year:2009}),historicalYear:()=>2009}};
 load('dynasty-rules.js',root);const a=root.RBUDynastyRules;
 assert.equal(a.timeline(2009).college.postseason,'BCS');assert.equal(a.timeline(2020).college.nil,false);assert.equal(a.timeline(2021).college.nil,true);
 assert.equal(a.timeline(2012).nfl.regularPossession,'modified');assert.equal(a.timeline(2022).nfl.postseasonPossession,'both');assert.equal(a.timeline(2025).nfl.regularPossession,'both');
 assert.equal(a.nflOT(false),null);assert.equal(a.set({version:1,mode:'yearly'}),true);assert.equal(a.nflOT(false).minutes,15);assert.equal(a.nflOT(false).possession,'sudden');year=9;assert.equal(a.nflOT(false).minutes,10);
 const io={string(k,v){if(arguments.length===2&&v!==''){storage[k]=v;return v;}return storage[k]||'';}};
 a.set({version:1,mode:'custom',custom:{regularOT:7,regularPossession:'both'}});assert.equal(a.nflOT(false).minutes,7);fields.save(io);fields.fresh();assert.equal(a.nflOT(false),null);fields.load(io);assert.equal(a.nflOT(false).minutes,7);
 root.RBC27.online=()=>true;assert.equal(a.nflOT(false),null);assert.equal(a.set({version:1,mode:'yearly'}),false);
});
test('NFL historical opening rejects incomplete or duplicate players',()=>{
 const teams=Array.from({length:32},(_,t)=>Array.from({length:24},(_,i)=>[t+':'+i,'Player '+t+' '+i,'Player',25]));
 const root={RBUNFLRosterIndex:{2009:teams}};load('nfl-history.js',root);
 assert.equal(root.RBUNFLHistory.years()[0],2009);assert.equal(root.RBUNFLHistory.opening(2009)[31].length,24);
 teams[1][0]=teams[0][0];assert.equal(root.RBUNFLHistory.opening(2009),null);
});

test('league rules entry is available only in active Coach Mode options, not the home overlay',()=>{
 let room='rm_options',home=null,saved={side:'college',year:2017};
 const master={gmlco_mode:true,gmlyear:1};
 const root={RBC27:{online:()=>false,master:()=>master},RBC27CoachMode:{saved:()=>saved,historicalYear:()=>2017},
  g_pBuiltIn:{get_current_room:()=>1},room_get_name:()=>room,
  document:{getElementById:id=>id==='rbc-home'?home:null},getComputedStyle:e=>({visibility:e.visibility||'visible'})};
 load('dynasty-rules.js',root);const a=root.RBUDynastyRules;
 assert.equal(a.canOpen(),true);
 room='rm_options_2';assert.equal(a.canOpen(),true);
 home={hidden:false,getClientRects:()=>[{}]};assert.equal(a.canOpen(),false);assert.equal(a.open(),false);
 home.hidden=true;assert.equal(a.canOpen(),true);
 home.hidden=false;home.visibility='hidden';assert.equal(a.canOpen(),true);
 home=null;room='rm_game';assert.equal(a.canOpen(),false);
 room='rm_options';master.gmlqb_mode=1;assert.equal(a.canOpen(),false);
 master.gmlqb_mode=0;root.global={gmlexhibition:true};assert.equal(a.canOpen(),false);
 root.global={};root.RBC27.online=()=>true;assert.equal(a.canOpen(),false);
 root.RBC27.online=()=>false;saved=null;assert.equal(a.canOpen(),false);
});
test('league rules uses the native settings row, not a floating launcher',()=>{
 const patch=readFileSync(new URL('./patch-broadcast-settings.mjs',import.meta.url),'utf8');
 const script=readFileSync(new URL('./dynasty-rules.js',import.meta.url),'utf8');
 assert.match(patch,/slot: "DynastyRules"/);
 assert.match(patch,/x: RIGHT_X, y: DAY_Y\[4\]/);
 assert.match(patch,/RBUDynastyRules\?\.canOpen\(\)/);
 assert.doesNotMatch(script,/button\.textContent='DYNASTY RULES'/);
});
