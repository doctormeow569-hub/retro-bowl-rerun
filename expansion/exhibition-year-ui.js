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
 function refresh(){
  if(!panel)return;
  summary.textContent='ROSTER ERA • '+years.map(y=>y==='all-time'?'ALL-TIME':y).join(' / ');
  sync();notice.textContent='Away: '+label(0)+' · Home: '+label(1)+(ready()?' — ready to play. Historical and all-time ratings are editorial estimates.':' — choose a supported season/team or 2026.');
  selects.forEach((s,i)=>{for(const option of s.options){const y=option.value==='all-time'?'all-time':Number(option.value);const available=y===2026||(root.RBUHistoricalPacks||[]).some(p=>p.teamUid===uid(i)&&p.year===y);option.textContent=seasonText(y)+(available?'':' — unavailable');option.disabled=!available&&y!==years[i];}s.value=String(years[i]);});
 }
 function mount(){
  panel=root.document.createElement('details');
  panel.setAttribute('aria-label','Exhibition season selection');
  Object.assign(panel.style,{position:'fixed',top:'6px',right:'6px',zIndex:'99989',background:'#182638',color:'#fff',border:'1px solid #b9c8d7',padding:'6px 9px',font:'bold 12px monospace',maxWidth:'min(300px, 85vw)',boxSizing:'border-box'});
  summary=root.document.createElement('summary');summary.style.cursor='pointer';panel.appendChild(summary);
  ['Away','Home'].forEach((label,i)=>{
   const row=root.document.createElement('label');
   Object.assign(row.style,{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'8px',marginTop:'8px'});
   row.appendChild(root.document.createTextNode(label+' season'));
   const select=root.document.createElement('select');select.setAttribute('aria-label',label+' season');
   Object.assign(select.style,{background:'#223b50',color:'white',font:'inherit',padding:'4px'});
   for(const year of [2026,'all-time',...Array.from({length:28},(_,j)=>2025-j)]){const option=root.document.createElement('option');option.value=String(year);option.textContent=year==='all-time'?'ALL-TIME':String(year);select.appendChild(option);}
   select.addEventListener('change',()=>{years[i]=select.value==='all-time'?'all-time':Number(select.value);refresh();});
   selects.push(select);row.appendChild(select);panel.appendChild(row);
  });
  notice=root.document.createElement('p');notice.setAttribute('role','status');notice.style.lineHeight='1.4';panel.appendChild(notice);
  const reset=root.document.createElement('button');reset.type='button';reset.textContent='RESET TO CURRENT';reset.addEventListener('click',()=>{years[0]=years[1]=2026;refresh();});panel.appendChild(reset);
  root.document.body.appendChild(panel);refresh();
 }
 R.hook('btn_click_Exhibition_Play','expansion/exhibition-year',function(native){return function(){
  if(setup()){sync();if(!ready()){if(panel){panel.open=true;refresh();}return;}try{const g=root.global,m=R.master();if(g&&m){g.rbCollegeExhibitionRosterDirty=true;const a=root.gml_Script_s_get_team_by_id(m,m,uid(0)),h=root.gml_Script_s_get_team_by_id(m,m,uid(1));if(root.ds_exists(a,1)&&root.ds_exists(h,1))root.rb_college_exh_rosters(m,m,a,h);}}catch(e){if(years.some(y=>y!==2026)){if(panel){panel.open=true;notice.textContent='Historical roster could not be loaded. Reset to current or retry.';}return;}}}
  return native.apply(this,arguments);
 };});
 function tick(){
  const active=setup();
  if(active&&!wasSetup){years[0]=years[1]=2026;if(!panel)mount();panel.open=false;refresh();}
  if(panel)panel.style.display=active?'block':'none';
  if(active){const key=[uid(0),uid(1),...years].join(':');if(key!==last){last=key;refresh();}}
  wasSetup=active;
 }
 root.RBUExhibitionYearUI={years:()=>years.slice(),ready};
 root.setInterval(tick,200);
})(window);
