/* Choose-year UI for the native exhibition setup. Historical data guard.
 * No historical game can start until the corresponding roster pack integration exists.
 */
(function(root){
 'use strict';
 const R=root.RBC27;
 if(!R||typeof R.hook!=='function'||root.RBUExhibitionYearUI)return;
 const years=[2026,2026];
 let panel=null,notice=null,summary=null,selects=[],wasSetup=false,last='';
 const api=root.RBUHistoricalExhibition;
 const uid=i=>{try{return Number(root.ds_map_find_value(root.global.gmlexh_fix,i===0?'away_team':'home_team'));}catch(_){return -1;}};
 const pack=i=>(root.RBUHistoricalPacks||[]).find(p=>p.year===years[i]&&p.teamUid===uid(i));
 function sync(){for(let i=0;i<2;i++){const p=years[i]===2026?null:pack(i),old=api?.summary(i);if(p){if(old?.year!==p.year||old?.teamUid!==p.teamUid)api?.select(i,p);}else if(old)api?.clear(i);}}
 function label(i){return years[i]===2026?'Current':pack(i)?pack(i).teamName+' '+(years[i]==='all-time'?'All-Time':years[i])+' (24-player lineup)':'Not available for selected team';}
 function setup(){
  try{return !R.online()&&!!root.global?.gmlexhibition&&!!root.global?.rbCollegeExhibition&&
    !root.RBC27CareerStart?.practice?.()&&root.room_get_name(root.g_pBuiltIn.get_current_room())==='rm_exhibition';}catch(_){return false;}
 }
 function ready(){return years.every((y,i)=>y===2026||!!pack(i));}
 function seasonText(y){return y==='all-time'?'ALL-TIME':y===2026?'2026 (CURRENT)':String(y);}
 let picker=null,side=0;
 const css=(e,v)=>Object.assign(e.style,v);
 function button(label,fn){const e=root.document.createElement('button');e.type='button';e.textContent=label;css(e,{background:'linear-gradient(135deg,#273658,#201b38)',color:'#fff',border:'2px solid #a9bfe7',borderRadius:'3px',boxShadow:'0 3px 0 #080d21',font:'inherit',cursor:'pointer',padding:'8px'});e.onclick=fn;return e;}
 function close(){if(picker)picker.style.display='none';}
 function open(i){side=i;picker.style.display='flex';refresh();}
 function refresh(){
  if(!panel)return;
  sync();
  selects.forEach((e,i)=>e.textContent='YEAR '+(years[i]===2026?'NOW':seasonText(years[i])));
  if(!picker||picker.style.display==='none')return;
  picker.replaceChildren();
  let name='';try{const m=R.master(),t=root.gml_Script_s_get_team_by_id(m,m,uid(side));name=root.ds_map_find_value(t,'name')||'';}catch(_){}
  const heading=root.document.createElement('div');heading.textContent=String(name|| (side===0?'AWAY TEAM':'HOME TEAM')).toUpperCase();css(heading,{fontSize:'clamp(20px,4vw,48px)',textAlign:'center'});picker.appendChild(heading);
  const sub=root.document.createElement('div');sub.textContent='PICK A YEAR';css(sub,{color:'#f4d477',textAlign:'center',fontSize:'clamp(12px,2vw,24px)'});picker.appendChild(sub);
  const grid=root.document.createElement('div');css(grid,{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(clamp(69px,11vw,132px),1fr))',gap:'clamp(5px,1vw,14px)',width:'100%',flex:'1',alignContent:'center'});
  for(const y of [2026,...Array.from({length:28},(_,j)=>2025-j),'all-time']){
   const available=y===2026||(root.RBUHistoricalPacks||[]).some(p=>p.teamUid===uid(side)&&p.year===y);
   const e=button(y===2026?'NOW':seasonText(y),()=>{years[side]=y;close();refresh();});e.disabled=!available;e.title=available?'Select season':'Roster not available yet';css(e,{minHeight:'clamp(30px,7vh,72px)',fontSize:'clamp(10px,2.5vw,32px)',opacity:available?1:.35,cursor:available?'pointer':'not-allowed'});if(years[side]===y)css(e,{background:'#d9bc76',color:'#21182e',borderColor:'#fff2bc',boxShadow:'0 0 15px #f7d68b66'});e.setAttribute('aria-pressed',String(years[side]===y));grid.appendChild(e);
  }
  picker.appendChild(grid);
  notice=root.document.createElement('div');notice.textContent='Dimmed years: roster not available yet';css(notice,{fontSize:'clamp(9px,1.2vw,14px)',textAlign:'center'});picker.appendChild(notice);
  const back=button('BACK',close);css(back,{width:'25%',alignSelf:'center'});picker.appendChild(back);
 }
 function mount(){
  panel=root.document.createElement('div');panel.setAttribute('aria-label','Exhibition season selection');css(panel,{position:'fixed',inset:'0',zIndex:'99989',pointerEvents:'none',font:'bold clamp(10px,1.5vw,20px) RBUBoot,monospace'});
  for(let i=0;i<2;i++){const e=button('YEAR NOW',()=>open(i));css(e,{position:'absolute',bottom:'18%',left:i===0?'9%':'78%',pointerEvents:'auto'});selects.push(e);panel.appendChild(e);}
  picker=root.document.createElement('div');css(picker,{position:'absolute',inset:'0',display:'none',flexDirection:'column',gap:'8px',padding:'4% 4% 3%',boxSizing:'border-box',background:'radial-gradient(ellipse at 14% 21%,#8b42bb55,transparent 52%),radial-gradient(ellipse at 85% 74%,#2466b965,transparent 50%),radial-gradient(circle at 19% 31%,#f5f6ff 0 1px,transparent 1.8px),radial-gradient(circle at 72% 61%,#ccdfff 0 1px,transparent 1.7px),radial-gradient(circle at 39% 82%,#d9bfff 0 .8px,transparent 1.5px),linear-gradient(145deg,#050817,#24113d 54%,#060d23)',backgroundSize:'auto,auto,73px 67px,113px 97px,47px 59px,auto',color:'#fff',pointerEvents:'auto',overflowY:'auto'});panel.appendChild(picker);
  root.document.body.appendChild(panel);refresh();
 }
 R.hook('btn_click_Exhibition_Play','expansion/exhibition-year',function(native){return function(){
  if(setup()){sync();if(!ready()){if(panel){open(years[0]!==2026&&!pack(0)?0:1);}return;}try{const g=root.global,m=R.master();if(g&&m){g.rbCollegeExhibitionRosterDirty=true;const a=root.gml_Script_s_get_team_by_id(m,m,uid(0)),h=root.gml_Script_s_get_team_by_id(m,m,uid(1));if(root.ds_exists(a,1)&&root.ds_exists(h,1))root.rb_college_exh_rosters(m,m,a,h);}}catch(e){if(years.some(y=>y!==2026)){if(panel){open(0);notice.textContent='Historical roster could not be loaded. Reset to current or retry.';}return;}}}
  return native.apply(this,arguments);
 };});
 function tick(){
  const active=setup();
  if(active&&!wasSetup){years[0]=years[1]=2026;if(!panel)mount();close();refresh();}
  if(panel)panel.style.display=active?'block':'none';
  if(active){const key=[uid(0),uid(1),...years].join(':');if(key!==last){last=key;refresh();}}
  wasSetup=active;
 }
 root.RBUExhibitionYearUI={years:()=>years.slice(),ready};
 root.setInterval(tick,200);
})(window);

