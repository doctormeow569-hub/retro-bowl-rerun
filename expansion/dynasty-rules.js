/* Save-scoped dynasty rule policy. Values without an engine adapter remain
   informational, not selectable. Native progression is never replaced. */
(function(root){
 const R=root.RBC27,KEY='rb_expansion_rules_v1';
 const modes=['native','yearly','custom'];
 const ints=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 let saved=null;
 function year(side){
  const start=root.RBC27CoachMode?.historicalYear?.()||2026;
  const m=R?.master?.(),n=Number(side==='nfl'?(root.RBC27ProLeague?.state?.()?.year||m?.gmlyear):m?.gmlyear);
  return start+(Number.isFinite(n)&&n>=1?Math.floor(n)-1:0);
 }
 function timeline(y){
  return {college:{nil:y>=2021,portal:y>=2018,postseason:y<2014?'BCS':y<2024?'4-team CFP':'12-team CFP',fcsPlayoff:y<2010?16:y<2013?20:24,
    clock:y<2023?'all first downs':'last two minutes',otTwo:y<2021?3:2,otShootout:y<2019?null:y<2021?5:3},
    nfl:{games:y<2021?16:17,playoffs:y<2020?12:14,regularOT:y<2017?15:10,postseasonOT:15,regularPossession:y<2012?'sudden':y<2025?'modified':'both',postseasonPossession:y<2010?'sudden':y<2022?'modified':'both'}};
 }
 function valid(s){
  if(!s||s.version!==1||!modes.includes(s.mode))return null;
  const c=s.custom||{};
  return {version:1,mode:s.mode,custom:{regularOT:ints(c.regularOT,1,15)?c.regularOT:10,postseasonOT:ints(c.postseasonOT,1,15)?c.postseasonOT:15,
   regularPossession:['sudden','modified','both'].includes(c.regularPossession)?c.regularPossession:'both',postseasonPossession:['sudden','modified','both'].includes(c.postseasonPossession)?c.postseasonPossession:'both'}};
 }
 function initial(){return {version:1,mode:'native',custom:{regularOT:10,postseasonOT:15,regularPossession:'both',postseasonPossession:'both'}};}
 function state(){return valid(saved)||initial();}
 function active(){
  try{const m=R.master();return !!(m&&m.gmlco_mode&&!m.rbHS&&!Number(m.gmlqb_mode)&&!root.global?.gmlexhibition&&!R.online()&&root.RBC27CoachMode?.saved?.());}catch(_){return false;}
 }
 function set(next){if(!active())return false;const v=valid(next);if(!v)return false;saved=v;return true;}
 function nflOT(playoff){
  if(!active())return null;const s=state();if(s.mode==='native')return null;
  const p=s.mode==='yearly'?timeline(year('nfl')).nfl:s.custom;
  return {minutes:playoff?p.postseasonOT:p.regularOT,possession:playoff?p.postseasonPossession:p.regularPossession};
 }
 if(R?.saveFields)R.saveFields.add(KEY,{fresh(){saved=null;},save(io){io.string(KEY,JSON.stringify(state()));},load(io){try{saved=valid(JSON.parse(io.string(KEY,'')));}catch(_){saved=null;}}});
 // A dedicated option in native Options. Changes take effect at the next
 // overtime start, never in the middle of an existing game.
 if(root.document?.body&&R){
  const doc=root.document;let button=null,panel=null;
  const style=(e,v)=>Object.assign(e.style,v);
  function close(){panel?.remove();panel=null;}
  function open(){
   if(!active()||panel)return;const s=state();
   panel=doc.createElement('div');style(panel,{position:'fixed',inset:'0',zIndex:'100001',display:'grid',placeItems:'center',background:'#080e20dc',color:'#eaf1ff',font:'15px system-ui'});
   const card=doc.createElement('div');style(card,{width:'min(92vw,620px)',maxHeight:'85vh',overflow:'auto',padding:'20px',background:'linear-gradient(145deg,#252d52,#101a31)',border:'2px solid #a9bfe7',borderRadius:'10px'});panel.appendChild(card);doc.body.appendChild(panel);
   const el=(tag,t)=>{const e=doc.createElement(tag);e.textContent=t;card.appendChild(e);return e;};
   el('h2','DYNASTY RULES');const college=timeline(year('college')).college,nfl=timeline(year('nfl')).nfl;
   el('p','College '+year('college')+' • '+college.postseason+' • NIL '+(college.nil?'era':'not yet allowed')+' • '+college.fcsPlayoff+'-team FCS playoff');
   el('p','NFL '+year('nfl')+' • '+nfl.games+' games • '+nfl.playoffs+' playoff teams');
   const select=(label,options,value)=>{const l=el('label',label);style(l,{display:'block',margin:'12px 0'});const e=doc.createElement('select');style(e,{display:'block',width:'100%',padding:'8px',color:'white',background:'#17243d',font:'inherit'});for(const [v,t] of options){const o=doc.createElement('option');o.value=v;o.textContent=t;e.appendChild(o);}e.value=value;l.appendChild(e);return e;};
   const mode=select('Rules mode',[['native','Native game rules'],['yearly','Yearly changes (NFL overtime)'],['custom','Custom rules (NFL overtime)']],s.mode);
   const possession=[['sudden','Sudden death'],['modified','Opening TD wins'],['both','Both teams possess']];
   const minutes=Array.from({length:15},(_,i)=>[String(i+1),String(i+1)+' minutes']);
   const reg=select('Regular-season NFL overtime length',minutes,String(s.custom.regularOT)),post=select('Playoff NFL overtime length',minutes,String(s.custom.postseasonOT)),rp=select('Regular-season possession rules',possession,s.custom.regularPossession),pp=select('Playoff possession rules',possession,s.custom.postseasonPossession);
   function refresh(){for(const e of [reg,post,rp,pp])e.disabled=mode.value!=='custom';}mode.onchange=refresh;refresh();
   el('p','Live: NFL overtime only. College NIL, transfer rules, schedules, playoffs and automatic historical realignment are reference values until their native adapters are implemented. Changes apply to future overtime periods in new games.');
   const apply=el('button','APPLY');apply.onclick=()=>{if(set({version:1,mode:mode.value,custom:{regularOT:Number(reg.value),postseasonOT:Number(post.value),regularPossession:rp.value,postseasonPossession:pp.value}}))close();};
   const cancel=el('button','CANCEL');cancel.onclick=close;style(cancel,{marginLeft:'10px'});style(apply,{padding:'9px 16px'});style(cancel,{padding:'9px 16px'});
   const choices=root.RBC27Realignment?.manualChoices?.();
   if(choices){
    el('h3','CONFERENCE REALIGNMENT');
    el('p','Queue school moves for the next offseason in Custom Rules. The native scheduler validates the new membership and postpones moves if it cannot build a valid schedule.');
    const sorted=choices.teams.slice().sort((a,b)=>a.name.localeCompare(b.name));
    const team=select('School',sorted.map(t=>[String(t.id),t.name]),String(sorted[0]?.id));
    const conf=select('Destination',choices.conferences.map(c=>[String(c.id),c.name]),String(choices.conferences[0]?.id));
    const notice=el('p','');
    function teamInfo(){
     const t=sorted.find(x=>x.id===Number(team.value));const c=choices.conferences.find(x=>x.id===t?.conference);
     const target=choices.conferences.find(x=>x.id===t?.pending?.to);
     notice.textContent=(t?.name||'')+' • '+(c?.name||'Current conference')+(t?.pending?' • queued: '+(target?.name||t.pending.to):'');
     if(t?.pending)conf.value=String(t.pending.to);
    }
    team.onchange=teamInfo;teamInfo();
    const queue=el('button','QUEUE MOVE');queue.onclick=()=>{
     if(state().mode!=='custom'){notice.textContent='Apply Custom Rules before queuing moves.';return;}
     const result=root.RBC27Realignment.manualMove(Number(team.value),Number(conf.value));
     if(result.ok){const t=sorted.find(x=>x.id===Number(team.value));t.pending={to:Number(conf.value),season:result.season,manual:true};teamInfo();notice.textContent+=' • saved for next offseason';}
     else notice.textContent=result.reason;
    };
    const undo=el('button','CANCEL QUEUED MOVE');undo.onclick=()=>{
     if(root.RBC27Realignment.manualCancel(Number(team.value))){const t=sorted.find(x=>x.id===Number(team.value));t.pending=null;teamInfo();}
     else notice.textContent='No custom move to cancel, or Custom Rules is not active.';
    };style(queue,{padding:'8px',marginRight:'8px'});style(undo,{padding:'8px'});
   }

  }
  function update(){let room='';try{room=root.room_get_name(root.g_pBuiltIn.get_current_room());}catch(_){}
   const show=active()&&/^rm_options(?:$|[0-9_])/.test(room);
   if(show&&!button){button=doc.createElement('button');button.textContent='DYNASTY RULES';style(button,{position:'fixed',right:'12px',bottom:'12px',zIndex:'99990',background:'#1b2a47',border:'2px solid #b7cff8',color:'#fff',padding:'9px',borderRadius:'5px',font:'bold 12px system-ui',cursor:'pointer'});button.onclick=open;doc.body.appendChild(button);}
   if(!show&&button){button.remove();button=null;close();}
  }
  const timer=root.setInterval(update,300);root.addEventListener('pagehide',()=>root.clearInterval(timer));
 }
 root.RBUDynastyRules={timeline,year,state,set,active,nflOT};
})(window);
