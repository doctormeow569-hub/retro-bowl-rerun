/* Offline broadcast presentation: independent visual treatments using native match snapshots.
 * No control, clock, player or score mutation. No network logos or music copied.
 */
(function(root){
 'use strict';
 const profiles={
  cw:['CW','#7929a8','#e8aaff','rise'],abc:['ABC','#142c56','#bcd7ff','slide'],espn:['ESPN','#8e1024','#fff','slash'],fox:['FOX','#172d53','#f5d148','split'],cbs:['CBS','#174376','#a9dbff','zoom'],nbc:['NBC','#35234d','#edc9ff','wipe'],tnt:['TNT','#333941','#e9cb8f','slam'],usa:['USA','#672030','#ffb8ad','rise'],flosports:['FLOSPORTS','#0c4e4c','#7cf4c5','slide'],swactv:['SWAC TV','#64203a','#f9c44e','split'],cfp:['PLAYOFF','#262119','#efcb77','zoom'],nflespn:['MONDAY NIGHT','#8f1d13','#e1d4cd','slash'],nflfox:['FOX PRO','#172844','#eed266','slam'],nflnbc:['SUNDAY NIGHT','#211c48','#e2dcff','wipe'],nfltnf:['THURSDAY NIGHT','#124b65','#9ee6ff','slide'],nflnetflix:['HOLIDAY FOOTBALL','#800f19','#ffeded','zoom'],
  'classic-1990s':['90s CLASSIC','#1a1a1a','#edbb55','split'],'classic-2000s':['00s CLASSIC','#30415a','#d8eaff','wipe'],'classic-2010s':['10s CLASSIC','#182031','#f2c84b','slam'],
  'sec-style':['SEC-INSPIRED','#173e70','#ffcf47','rise'],'big-ten-style':['BIG TEN-INSPIRED','#00496e','#87deff','slash'],'acc-style':['ACC-INSPIRED','#1d315a','#d7e4ff','zoom']
 };
 let enabled=true,layer=null,match=null,previous=null,shownUntil=0,seenIntro=false; const keys=Object.keys(profiles);
 const text=t=>String(t??'').slice(0,80);
 const team=t=>text(t?.name||t?.code||'TEAM').toUpperCase();
 function create(){
  const e=root.document.createElement('div');e.hidden=true;e.id='rbu-broadcast-presentation';e.setAttribute('aria-live','off');
  Object.assign(e.style,{position:'fixed',left:'50%',transform:'translateX(-50%)',top:'8%',width:'min(78vw,640px)',zIndex:'2147482999',pointerEvents:'none',fontFamily:'RBUBoot,monospace',color:'white',textAlign:'center',boxSizing:'border-box',border:'2px solid white',boxShadow:'0 6px 18px #000b',padding:'10px',overflow:'hidden'});
  root.document.body.appendChild(e);return e;
 }
 function hide(){if(layer)layer.hidden=true;shownUntil=0;}
 function add(line,size,color){const d=root.document.createElement('div');d.textContent=line;Object.assign(d.style,{fontSize:size,color,letterSpacing:'.04em',margin:'5px 0',overflowWrap:'anywhere'});layer.appendChild(d);}
 const moves={rise:[{opacity:0,translate:'0 35px'},{opacity:1,translate:'0 0'}],slide:[{opacity:0,translate:'-100px 0'},{opacity:1,translate:'0 0'}],slash:[{opacity:0,clipPath:'polygon(0 0,0 0,0 100%,0 100%)'},{opacity:1,clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}],split:[{opacity:0,scale:'.3 1'},{opacity:1,scale:'1 1'}],zoom:[{opacity:0,scale:'.7'},{opacity:1,scale:'1'}],wipe:[{opacity:0,clipPath:'inset(0 0 100% 0)'},{opacity:1,clipPath:'inset(0)'}],slam:[{opacity:0,translate:'0 -45px'},{opacity:1,translate:'0 0'}]};
 function show(kind,g,profile,side){
  if(!layer)layer=create();
  const [label,bg,accent,motion]=profile; const id=keys.find(k=>profiles[k]===profile)||'espn'; const index=keys.indexOf(id);
  layer.replaceChildren();layer.style.top='8%';layer.style.bottom='auto';layer.style.background='linear-gradient(115deg,'+bg+',#111724 70%)';layer.style.borderColor=accent;layer.style.borderRadius=id==='nbc'?'24px':id==='abc'?'0px':(index%3===0?'12px':'3px'); layer.style.width=kind==='intro'?'min(86vw,760px)':'min(78vw,640px)';
  add(label,'clamp(9px,1.3vw,14px)',accent);
  if(kind==='intro'){
   add(id==='abc'?'SATURDAY COLLEGE FOOTBALL':id==='nbc'?'COLLEGE FOOTBALL ON NBC':label+' • GAME DAY','clamp(12px,2.2vw,26px)','#fff');
   const teams=root.document.createElement('div');Object.assign(teams.style,{display:'grid',gridTemplateColumns:id==='nbc'?'1fr':'1fr auto 1fr',gap:'6px',alignItems:'center'});
   [g.away,g.home].forEach((t,i)=>{if(i&&id!=='nbc'){const vs=root.document.createElement('span');vs.textContent='VS';teams.appendChild(vs);}const card=root.document.createElement('div');card.textContent=team(t);Object.assign(card.style,{padding:'12px 6px',fontSize:'clamp(12px,2vw,22px)',background:/^#[0-9a-f]{6}$/i.test(t.color||'')?t.color:bg,border:'1px solid '+accent,textShadow:'1px 2px #000',overflowWrap:'anywhere'});teams.appendChild(card);});
   layer.appendChild(teams);
  }else{
   const scoring=side===0?g.away:g.home;
   layer.style.top='auto';layer.style.bottom='16%';layer.style.background='linear-gradient(110deg,'+(/^#[0-9a-f]{6}$/i.test(scoring.color||'')?scoring.color:bg)+',#111724 85%)';
   if(id==='nbc'||id==='nflnbc'){layer.style.borderRadius='40px';add(team(scoring),'clamp(12px,2vw,20px)',accent);add('TOUCHDOWN','clamp(22px,4vw,42px)','#fff');}else{add('TOUCHDOWN','clamp(22px,4vw,42px)','#fff');add(team(scoring),'clamp(12px,2vw,20px)',accent);}
   add(g.awayScore+' – '+g.homeScore,'clamp(12px,2vw,20px)',accent);
  }
  layer.hidden=false;
  if(!root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){const anim=motion;layer.animate?.(moves[anim],{duration:kind==='intro'?650:400,easing:'ease-out'});}
  shownUntil=Date.now()+(kind==='intro'?2800:3000);
 }
 function tick(){
  try{
   if(!enabled||!root.RBC27||root.RBC27.online()||root.RBC27CareerStart?.practice?.()||root.RBC27H2HGameplay?.suppressScorebug){match=null;previous=null;hide();return;}
   const info=root.RBCScorebug?.inspect?.(),g=info?.game;
   if(!g?.away||!g?.home){if(shownUntil&&Date.now()>shownUntil)hide();return;}
   const key=root.RBC27.controller?.()||String(root.RBCScorebug.matchup||'');
   if(!key){hide();return;}
   const scores=[Number(g.awayScore),Number(g.homeScore)];
   if(scores.some(n=>!Number.isInteger(n)||n<0))return;
   const profile=profiles[activeProfile(g)]||profiles.espn;
   if(key!==match){match=key;previous=scores;seenIntro=false;}
   if(!seenIntro){seenIntro=true;if(!root.RBUPregame&&scores[0]===0&&scores[1]===0&&/^1/.test(g.quarterText))show('intro',g,profile);}
   else if(previous){
    const d=scores.map((v,i)=>v-previous[i]);const side=d[0]===6&&d[1]===0?0:d[1]===6&&d[0]===0?1:-1;
    if(side>=0)show('td',g,profile,side);
   }
   previous=scores;
   if(shownUntil&&Date.now()>shownUntil)hide();
  }catch(_){hide();}
 }
 function activeProfile(g){const style=root.RBUClassicBroadcast?.getStyle?.();return style&&style!=='native'&&profiles[style]?style:profiles[g?.scorebug]?g.scorebug:'espn';}
 root.RBUBroadcastPresentation={profiles:keys,profileFor:activeProfile,theme(id){const p=profiles[id];return p?{label:p[0],bg:p[1],accent:p[2],index:keys.indexOf(id)}:null;},setEnabled(v){enabled=!!v;if(!enabled)hide();}};
 const timer=root.setInterval(tick,150);
 root.addEventListener('pagehide',()=>{root.clearInterval(timer);hide();});
})(window);
