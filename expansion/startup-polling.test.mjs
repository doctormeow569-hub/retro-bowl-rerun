import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const files=['pregame.js','broadcast-presentation.js','classic-broadcast.js','stadium-atmosphere.js','galaxy-options.js','player-stat-strip.js','exhibition-year-ui.js'];
function mock(file){
  let calls=0, timer, visible=true;
  const boot={id:'rbu-boot',hidden:false};
  const engine=()=>{calls++;return false;};
  const root={
    document:{hidden:false,body:{classList:{toggle(){}}},getElementById:id=>id==='rbu-boot'&&visible?boot:null,querySelector:()=>null},
    getComputedStyle:()=>({display:'block',visibility:'visible',opacity:'1'}),
    global:{gmlexhibition:true,rbCollegeExhibition:true,gmlexh_fix:{}},
    RBC27:{online:engine,controller:engine,master:engine,hook(){}},
    RBUHistoricalExhibition:{clear(){},summary(){}},
    RBCScorebug:{inspect:engine},
    g_pBuiltIn:{get_current_room:engine},room_get_name:()=> 'rm_home',
    performance:{now:()=>0},localStorage:{getItem:()=>null},
    addEventListener(){},setInterval:fn=>{timer=fn;return 1;},clearInterval(){}
  };
  runInNewContext(readFileSync(new URL('./'+file,import.meta.url),'utf8'),{window:root});
  return {root,boot,tick:()=>timer(),calls:()=>calls,removeBoot:()=>{visible=false;}};
}
for(const file of files)test(file+' avoids premature startup polling',()=>{
  const m=mock(file);
  for(let i=0;i<20;i++)m.tick();
  assert.equal(m.calls(),0);
  m.removeBoot();
  m.tick();
  if(file!=='player-stat-strip.js')assert.ok(m.calls()>0,'Polling should resume after loading');
});
test('hidden boot overlay permits polling to resume',()=>{
  const m=mock('pregame.js');
  m.boot.hidden=true;
  m.tick();
  assert.ok(m.calls()>0);
});
test('CSS-hidden boot overlay permits polling to resume',()=>{
  const m=mock('pregame.js');
  m.root.getComputedStyle=()=>({display:'none',visibility:'visible',opacity:'1'});
  m.tick();
  assert.ok(m.calls()>0);
});
test('exhibition never requests native team using invalid manager or fixture ID',()=>{
  const m=mock('exhibition-year-ui.js');
  let calls=0;
  m.root.ds_map_find_value=(map,key)=>map?.[key];
  m.root.ds_exists=()=>true;
  m.root.gml_Script_s_get_team_by_id=()=>{calls++;return {uid:1,name:'Test'};};
  m.root.global.gmlexh_fix={away_team:1};
  m.root.RBC27.master=()=>-4;
  m.root.RBUExhibitionYearUI.available(0);
  assert.equal(calls,0);
  m.root.RBC27.master=()=>({});
  m.root.global.gmlexh_fix={away_team:-1};
  m.root.RBUExhibitionYearUI.available(0);
  assert.equal(calls,0);
  m.root.global.gmlexh_fix={away_team:null};
  m.root.RBUExhibitionYearUI.available(0);
  assert.equal(calls,0);
});
