/* Galaxy year picker, grouped by available season. Validate both native
 * lineups before letting a historical exhibition start; no dynasty saves. */
(function(root){
 'use strict';
 const R=root.RBC27,api=root.RBUHistoricalExhibition;
 if(!R||typeof R.hook!=='function'||!api||root.RBUExhibitionYearUI)return;
 const CURRENT=2026,years=[CURRENT,CURRENT],teamIds=[null,null];
 let panel=null,picker=null,notice=null,selects=[],wasSetup=false,last='',side=0,preview=CURRENT,showMissing=false,error='';
 const css=(e,v)=>Object.assign(e.style,v);
 const node=(tag,text,style)=>{const e=root.document.createElement(tag);if(text!=null)e.textContent=text;if(style)css(e,style);return e;};
 const fixtureId=i=>{try{return Number(root.ds_map_find_value(root.global.gmlexh_fix,i===0?'away_team':'home_team'));}catch(_){return -1;}};
 const nativeTeam=i=>{try{const m=R.master(),id=fixtureId(i);if(!m||!Number.isFinite(id))return null;const t=root.gml_Script_s_get_team_by_id(m,m,id);return root.ds_exists(t,1)?t:null;}catch(_){return null;}};
 const uid=i=>{try{const t=nativeTeam(i);return t==null?fixtureId(i):Number(root.ds_map_find_value(t,'uid'));}catch(_){return fixtureId(i);}};
 function available(i){return (root.RBUHistoricalPacks||[]).filter(p=>p.teamUid===uid(i)).sort((a,b)=>a.year==='all-time'?1:b.year==='all-time'?-1:b.year-a.year);}
 const pack=(i,y=years[i])=>available(i).find(p=>p.year===y);
 function setup(){try{return !R.online()&&!!root.global?.gmlexhibition&&!!root.global?.rbCollegeExhibition&&!root.RBC27CareerStart?.practice?.()&&root.room_get_name(root.g_pBuiltIn.get_current_room())==='rm_exhibition';}catch(_){return false;}}
 function sync(){
  for(let i=0;i<2;i++){
   const t=uid(i);if(teamIds[i]!==null&&teamIds[i]!==t){years[i]=CURRENT;if(side===i)preview=CURRENT;}
   teamIds[i]=t;const p=years[i]===CURRENT?null:pack(i),old=api.summary(i);
   if(p){if(old?.year!==p.year||old?.teamUid!==p.teamUid)api.select(i,p);}else{years[i]=CURRENT;if(old)api.clear(i);}
  }
 }
 function ready(){return years.every((y,i)=>y===CURRENT||!!pack(i));}
 function loadSelected(){
  try{
   sync();const m=R.master(),g=root.global,a=nativeTeam(0),h=nativeTeam(1);
   if(!m||!g||a==null||h==null||typeof root.rb_college_exh_rosters!=='function')throw Error('Team rosters not ready');
   g.rbCollegeExhibitionRosterDirty=true;root.rb_college_exh_rosters(m,m,a,h);
   for(let i=0;i<2;i++){
    const check=api.verifyLoaded(i,i===0?g.gmlexh_roster_p0:g.gmlexh_roster_p1);
    if(!check.ok)return {ok:false,side:i,reason:check.reason};
   }
   return {ok:true};
  }catch(e){return {ok:false,side,reason:String(e.message||e)};}
 }
 function seasonText(y){return y==='all-time'?'ALL-TIME':y===CURRENT?'CURRENT':String(y);}
 function button(label,fn){const e=node('button',label,{background:'linear-gradient(135deg,#23375b,#221a39)',color:'#f7f9ff',border:'2px solid #a9bfe7',borderRadius:'5px',boxShadow:'0 3px 0 #080d21',font:'inherit',cursor:'pointer',padding:'10px 12px',minHeight:'44px',outlineOffset:'3px'});e.type='button';e.onclick=fn;return e;}
 function close(){if(picker)picker.style.display='none';selects[side]?.focus?.();error='';}
 function open(i){side=i;preview=years[i];showMissing=false;error='';picker.style.display='flex';refresh();picker.querySelector('[aria-pressed=true]')?.focus();}
 function apply(){
  const old=years[side];years[side]=preview;
  const result=loadSelected();
  if(!result.ok){
   years[side]=old;sync();try{root.global.rbCollegeExhibitionRosterDirty=true;}catch(_){}
   error='Roster could not be verified: '+result.reason+'. Try again or choose Current.';refresh();return;
  }
  close();refresh();
 }
 function refresh(){
  if(!panel)return;sync();
  selects.forEach((e,i)=>{e.textContent=(i===0?'AWAY':'HOME')+' • '+seasonText(years[i]);e.setAttribute('aria-label',(i===0?'Away':'Home')+' team season '+seasonText(years[i]));});
  if(!picker||picker.style.display==='none')return;
  const choices=available(side);if(preview!==CURRENT&&!pack(side,preview))preview=CURRENT;
  picker.replaceChildren();
  const t=nativeTeam(side);let name='';try{if(t)name=root.ds_map_find_value(t,'name');}catch(_){}
  const header=node('div',null,{display:'flex',gap:'12px',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'});
  const heading=node('h1',String(name|| (side===0?'AWAY TEAM':'HOME TEAM')).toUpperCase(),{fontSize:'clamp(20px,3vw,36px)',margin:'0',lineHeight:'1.25',overflowWrap:'anywhere'});
  header.appendChild(heading);header.appendChild(button('BACK',close));picker.appendChild(header);
  picker.appendChild(node('div',(side===0?'AWAY':'HOME')+' • SELECT ROSTER SEASON',{color:'#e7ca80',fontSize:'clamp(11px,1.4vw,16px)'}));
  const layout=node('div',null,{display:'flex',flexWrap:'wrap',gap:'clamp(12px,2vw,24px)',flex:'1',minHeight:'0',alignItems:'stretch'});
  const left=node('section',null,{flex:'1 1 240px',minWidth:'0',display:'flex',flexDirection:'column',gap:'12px',padding:'12px',background:'#10162cba',border:'1px solid #6c83ba',borderRadius:'9px'});
  left.appendChild(node('h2','AVAILABLE SEASONS',{fontSize:'clamp(12px,1.5vw,18px)',margin:'0',color:'#dce9ff'}));
  const grid=node('div',null,{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(105px,1fr))',gap:'10px'});
  for(const y of [CURRENT,...choices.map(p=>p.year)]){
   const e=button(seasonText(y),()=>{preview=y;error='';refresh();picker.querySelector('[aria-pressed=true]')?.focus();});e.setAttribute('aria-pressed',String(preview===y));
   if(preview===y)css(e,{background:'#f1d38d',color:'#17203a',borderColor:'#ffefbd',boxShadow:'0 0 13px #f7d68b55'});
   grid.appendChild(e);
  }
  left.appendChild(grid);
  if(!choices.length)left.appendChild(node('p','No historical lineups are available for this team yet.',{fontSize:'12px',lineHeight:'1.5',color:'#c6d3ea',margin:'0'}));
  const missing=Array.from({length:28},(_,i)=>2025-i).filter(y=>!choices.some(p=>p.year===y));
  if(missing.length){const toggle=button(showMissing?'HIDE UNAVAILABLE YEARS':'SHOW UNAVAILABLE YEARS',()=>{showMissing=!showMissing;refresh();picker.querySelector('[data-unavailable-toggle]')?.focus();});toggle.setAttribute('data-unavailable-toggle','1');toggle.setAttribute('aria-expanded',String(showMissing));left.appendChild(toggle);
   if(showMissing){const unavailable=node('div',null,{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(63px,1fr))',gap:'5px'});missing.forEach(y=>unavailable.appendChild(node('span',String(y),{fontSize:'11px',textAlign:'center',padding:'7px',color:'#bbc6dd',background:'#101827'})));left.appendChild(unavailable);left.appendChild(node('div','Roster data not yet available.',{fontSize:'11px',color:'#c6d3ea'}));}}
  layout.appendChild(left);
  const right=node('section',null,{flex:'2 1 350px',minWidth:'0',display:'flex',flexDirection:'column',gap:'10px',padding:'14px',background:'#10162cde',border:'1px solid #6c83ba',borderRadius:'9px'});
  const chosen=pack(side,preview);
  right.appendChild(node('h2',seasonText(preview)+' LINEUP',{fontSize:'clamp(15px,2vw,24px)',color:'#f1d38d',margin:'0'}));
  if(chosen){
   const real=chosen.players.filter(p=>p.origin==='historical').length;
   right.appendChild(node('div',real+' historical players / '+chosen.players.length+' total • '+(real===chosen.players.length?'historical lineup':'mixed lineup'),{fontSize:'clamp(11px,1.2vw,14px)',lineHeight:'1.5',color:'#dce9ff'}));
   const list=node('div',null,{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(155px,1fr))',gap:'5px 12px',maxHeight:'min(39vh,420px)',overflowY:'auto',minHeight:'68px',paddingRight:'4px'});
   for(const p of chosen.players){
    const item=node('div',null,{display:'flex',alignItems:'center',gap:'7px',padding:'6px 4px',borderBottom:'1px solid #52678a55',minWidth:'0'});
    item.appendChild(node('span',p.pos,{color:'#e7ca80',width:'34px',flexShrink:'0',fontSize:'11px'}));
    item.appendChild(node('span',p.first+' '+p.last+(p.origin==='fictional'?' (fictional)':''),{color:'#fff',fontSize:'clamp(10px,1.2vw,14px)',overflowWrap:'anywhere'}));list.appendChild(item);
   }
   right.appendChild(list);right.appendChild(node('div','Game ratings are editorial estimates.',{fontSize:'11px',color:'#bbc6dd'}));
  }else right.appendChild(node('p','Use the current native team roster.',{fontSize:'14px',lineHeight:'1.5',color:'#dce9ff'}));
  layout.appendChild(right);picker.appendChild(layout);
  notice=node('div',error||'',{fontSize:'12px',color:'#ffd2ca',lineHeight:'1.4'});notice.setAttribute('role','status');picker.appendChild(notice);
  const use=button('USE '+seasonText(preview)+' ROSTER',apply);css(use,{background:'#f1d38d',color:'#17203a',borderColor:'#fff2c5',alignSelf:'stretch',fontSize:'clamp(13px,1.5vw,18px)'});picker.appendChild(use);
 }
 function mount(){
  panel=node('div',null,{position:'fixed',inset:'0',zIndex:'99989',pointerEvents:'none',font:'bold clamp(10px,1.5vw,20px) RBUBoot,monospace'});
  panel.setAttribute('aria-label','Exhibition season selection');
  for(let i=0;i<2;i++){const e=button((i===0?'AWAY':'HOME')+' • CURRENT',()=>open(i));css(e,{position:'absolute',bottom:'17%',left:i===0?'9%':'auto',right:i===1?'9%':'auto',pointerEvents:'auto',fontSize:'clamp(9px,1.2vw,15px)',maxWidth:'26vw',minHeight:'30px',padding:'6px 10px',borderRadius:'8px',background:'linear-gradient(135deg,#142747,#30204f)',border:'1px solid #a9bfe7',boxShadow:'0 2px 10px #05081788',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'});selects.push(e);panel.appendChild(e);}
  picker=node('div',null,{position:'absolute',inset:'0',display:'none',flexDirection:'column',gap:'12px',padding:'clamp(12px,3vw,32px)',boxSizing:'border-box',background:'radial-gradient(ellipse at 14% 21%,#8b42bb55,transparent 52%),radial-gradient(ellipse at 85% 74%,#2466b965,transparent 50%),radial-gradient(circle at 19% 31%,#f5f6ff 0 1px,transparent 1.8px),radial-gradient(circle at 72% 61%,#ccdfff 0 1px,transparent 1.7px),radial-gradient(circle at 39% 82%,#d9bfff 0 .8px,transparent 1.5px),linear-gradient(145deg,#050817,#24113d 54%,#060d23)',backgroundSize:'auto,auto,73px 67px,113px 97px,47px 59px,auto',color:'#fff',pointerEvents:'auto',overflowY:'auto'});
  picker.setAttribute('role','dialog');picker.setAttribute('aria-modal','true');picker.setAttribute('aria-label','Select historical roster season');
  picker.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){const buttons=[...picker.querySelectorAll('button:not([disabled])')];if(!buttons.length)return;if(e.shiftKey&&root.document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus();}else if(!e.shiftKey&&root.document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}}});
  for(const k of ['keyup','keypress'])picker.addEventListener(k,e=>e.stopPropagation());
  panel.appendChild(picker);root.document.body.appendChild(panel);refresh();
 }
 R.hook('btn_click_Exhibition_Play','expansion/exhibition-year',native=>function(){
  if(setup()){sync();if(years.some(y=>y!==CURRENT)||[0,1].some(i=>!api.verifyLoaded(i,i===0?root.global.gmlexh_roster_p0:root.global.gmlexh_roster_p1).ok)){const result=loadSelected();if(!result.ok){if(panel){open(result.side);error='Roster could not be verified: '+result.reason+'. Try again or choose Current.';refresh();}return;}}}
  return native.apply(this,arguments);
 });
 function tick(){
  const active=setup();if(active&&!wasSetup){years.fill(CURRENT);teamIds.fill(null);if(!panel)mount();close();refresh();}
  if(panel)panel.style.display=active?'block':'none';
  if(active){const key=[uid(0),uid(1),...years].join(':');if(key!==last){last=key;refresh();}}
  wasSetup=active;
 }
 root.RBUExhibitionYearUI={years:()=>years.slice(),ready,available,loadSelected};
 root.setInterval(tick,200);
})(window);
