/* Native-match pregame story cards. Never modify scores, saves or game clock.
 * Portraits use the native pixel sprite atlas and saved appearance fields.
 */
(function(root){
 'use strict';
 const R=root.RBC27;if(!R||root.RBUPregame)return;
 let seen=null,layer=null,started=0,frames=[],frameIndex=-1,enabled=true;
 const read=(map,key)=>{try{return root.ds_map_exists(map,key)?root.ds_map_find_value(map,key):null;}catch(_){return null;}};
 const num=(map,key)=>{const v=read(map,key);return v!==null&&v!==undefined&&Number.isFinite(Number(v))?Math.max(0,Number(v)):null;};
 const name=p=>[read(p,'fname'),read(p,'lname')].filter(x=>typeof x==='string'&&x.trim()).join(' ');
 const teamName=t=>String(read(t,'name')||'Team');
 const records=t=>{const w=num(t,'wins'),l=num(t,'losses'),ties=num(t,'ties')||0;return w!==null&&l!==null? w+'-'+l+(ties?'-'+ties:''):null;};
 function fixtures(master,team){
  const uid=num(team,'uid'),out={wins:0,losses:0,ties:0,played:0,pointsFor:0,pointsAgainst:0};
  if(uid===null)return null;
  const aliases=new Map();
  try{
   if(root.ds_exists(master.gmlteamlist,2))for(let i=0;i<root.ds_list_size(master.gmlteamlist);i++){const t=root.ds_list_find_value(master.gmlteamlist,i),id=num(t,'uid');if(id!==null)aliases.set(i,id);}
   const known=new Set(aliases.values());const resolve=v=>known.has(v)?v:aliases.get(v);
   if(!root.ds_exists(master.gmlschedule,2))return null;
   for(let i=0;i<root.ds_list_size(master.gmlschedule);i++){
    const f=root.ds_list_find_value(master.gmlschedule,i);
    const a=resolve(num(f,'away_team')),h=resolve(num(f,'home_team'));
    const x=read(f,'away_score'),y=read(f,'home_score');
    if(a==null||h==null||a===h||x==null||y==null||!Number.isFinite(Number(x))||!Number.isFinite(Number(y))||Number(x)<0||Number(y)<0||!(a===uid||h===uid))continue;
    const us=Number(a===uid?x:y),them=Number(a===uid?y:x);
    out.played++;out.pointsFor+=us;out.pointsAgainst+=them;
    if(us>them)out.wins++;else if(us<them)out.losses++;else out.ties++;
   }
  }catch(_){return null;}
  return out.played?out:null;
 }
 function recordText(f){return f?f.wins+'-'+f.losses+(f.ties?'-'+f.ties:''):null;}
 function roster(list){const a=[];try{if(root.ds_exists(list,2))for(let i=0;i<Math.min(60,root.ds_list_size(list));i++){const p=root.ds_list_find_value(list,i);if(root.ds_exists(p,1))a.push(p);}}catch(_){}return a;}
 function metric(p,k){return num(p,'season_'+k);}
 function appearance(p){return {skin:num(p,'skin')??0,face:num(p,'face_x')??0,row:num(p,'face_y')??0,set:num(p,'face_set')??0};}
 function leader(players){
  return players.map(p=>{
   const pos=Number(read(p,'position')),n=name(p);if(!n)return null;
   let fields=[],speech='',weight=0;
   if(pos===2){
    const y=metric(p,'rush_yards'),a=metric(p,'rush_attempts'),td=metric(p,'rush_touchdowns');
    if(y===null||a===null||td===null||a<=0)return null;
    const avg=(y/a).toFixed(1);fields=[['RUSH YDS',y],['YDS/CARRY',avg],['RUSH TD',td]];speech=n+' is averaging '+avg+' yards a carry, with '+y+' rushing yards and '+td+' rushing touchdowns this season.';weight=y+td*30;
   }else if(pos===1){
    const y=metric(p,'yards'),td=metric(p,'touchdowns'),a=metric(p,'attempts'),cmp=metric(p,'complete');
    if(y===null||td===null||!a||cmp===null)return null;
    fields=[['PASS YDS',y],['COMP %',Math.round(cmp/a*100)+'%'],['PASS TD',td]];speech=n+' has thrown for '+y+' yards and '+td+' touchdowns this season, completing '+Math.round(cmp/a*100)+' percent of his passes.';weight=y*.45+td*22;
   }else if(pos===3||pos===4){
    const y=metric(p,'yards'),td=metric(p,'touchdowns'),c=metric(p,'complete');
    if(y===null||td===null||!c)return null;
    fields=[['REC YDS',y],['CATCHES',c],['REC TD',td]];speech=n+' has '+c+' receptions for '+y+' yards and '+td+' touchdowns this season.';weight=y+td*30;
   }else return null;
   return {n,fields,speech,weight,appearance:appearance(p)};
  }).filter(x=>x&&x.weight>0).sort((a,b)=>b.weight-a.weight)[0]||null;
 }
 function defense(players){
  const d=players.filter(p=>[6,7,8,9].includes(Number(read(p,'position'))));
  const ranked=d.map(p=>{const tk=metric(p,'tackles'),sk=metric(p,'sacks'),it=metric(p,'int');return {n:name(p),tk,sk,it,appearance:appearance(p),weight:(tk||0)+(sk||0)*8+(it||0)*12};}).filter(p=>p.n&&p.weight>0).sort((a,b)=>b.weight-a.weight);
  if(!ranked.length)return null;
  const p=ranked[0],fields=[['TACKLES',p.tk],['SACKS',p.sk],['INT',p.it]].filter(x=>x[1]!==null);
  return {n:p.n,appearance:p.appearance,fields,speech:'On defense, '+p.n+' has recorded '+fields.map(([k,v])=>v+' '+({TACKLES:'tackles',SACKS:'sacks',INT:'interceptions'}[k])).join(', ')+ ' this season.'};
 }
 function getProfile(c){const selected=root.RBUClassicBroadcast?.getStyle?.();return selected&&selected!=='native'?selected:String(c.gmlscorebug||root.RBCScorebug?.inspect?.()?.game?.scorebug||'espn').toLowerCase();}
 function teamColor(v){if(typeof v==='string'&&/^\$[a-f0-9]{6}$/i.test(v))return '#'+v.slice(1);if(typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v))return v;if(typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=16777215)return '#'+[v&255,(v>>8)&255,(v>>16)&255].map(n=>n.toString(16).padStart(2,'0')).join('');return '#243652';}
 function eraLabel(t){return t.era==='all-time'?'ALL-TIME':t.era?String(t.era):'';}
 function info(c){
  const id=getProfile(c),theme=root.RBUBroadcastPresentation?.theme?.(id)||{label:'GAME DAY',bg:'#243652',accent:'#d9e5ff'};
  return {id,...theme};
 }
 function el(tag,txt,css){const e=root.document.createElement(tag);if(txt!==null)e.textContent=txt;if(css)Object.assign(e.style,css);return e;}
 function close(){const active=!!layer;if(layer)layer.remove();layer=null;frames=[];frameIndex=-1;if(active)root.RBUStatCommentary?.interrupt?.();}
 function speech(line,profile){
  try{
   const m=R.master();if(!R.on('commentary')||!num(m?.gmlmap_options,'op_soundfx'))return;
   // Avoid overlapping the native play-by-play; analyst owns its speech.
   root.RBUStatCommentary?.pregame?.(line,profile);
  }catch(_){}
 }
 function create(){
  const e=el('section',null,{position:'fixed',top:'8%',left:'50%',transform:'translateX(-50%)',width:'min(85vw,740px)',zIndex:'2147482998',background:'#111c30',color:'#fff',boxSizing:'border-box',padding:'clamp(9px,1.8vw,20px)',border:'2px solid white',fontFamily:'RBUBoot,monospace',textAlign:'center',boxShadow:'0 8px 28px #000c',pointerEvents:'none'});
  e.setAttribute('aria-label','Pregame broadcast');root.document.body.appendChild(e);return e;
 }
 // Original low-resolution tunnel illustration, painted at runtime.
 // No borrowed entrance art or team logos; all uniforms use the match palette.
 function entranceArt(panel,teams,p){
  const canvas=el('canvas',null,{width:'100%',height:'auto',maxHeight:'32vh',display:'block',objectFit:'contain',imageRendering:'pixelated',background:'#080f1a'});
  canvas.width=320;canvas.height=112;canvas.setAttribute('aria-label','Animated football players emerging from the stadium tunnel');canvas.setAttribute('role','img');panel.appendChild(canvas);
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const reduce=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,start=root.performance.now();
  function paint(now){
   if(!canvas.isConnected)return;
   const time=reduce?1.3:Math.min(2.8,(now-start)/1000);
   function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
   rect(0,0,320,112,'#080f19');
   // Perspective tunnel openings and stadium seating.
   for(let i=0;i<5;i++){rect(0,8+i*8,320,5,i%2?'#172334':'#111c2c');for(let x=2;x<320;x+=7)rect(x+(i%2)*2,10+i*8,2,2,(x+i)%3?'#344258':'#657184');}
   rect(0,52,320,60,'#203f39');
   for(let i=0;i<9;i++)rect(0,53+i*6,320,2,'#294d43');
   ctx.strokeStyle='#668177';ctx.strokeWidth=1;for(let x=-140;x<470;x+=48){ctx.beginPath();ctx.moveTo(160+(x-160)*.17,52);ctx.lineTo(x,112);ctx.stroke();}
   for(const [i,team] of teams.entries()){
    const side=i?224:96,clr=team.color,helmet=team.colors?.helmet||clr,pants=team.colors?.pants||'#e1e8ef';
    rect(side-35,4,70,45,'#101726');rect(side-34,4,68,3,clr);rect(side-32,8,64,43,'#080d16');
    for(let light=0;light<4;light++){rect(side-27+light*17,9,5,4,p.accent);}
    ctx.globalAlpha=.15;
    ctx.fillStyle=p.accent;ctx.beginPath();ctx.moveTo(side-25,12);ctx.lineTo(side-54+Math.sin(time*2+i)*12,110);ctx.lineTo(side+34,110);ctx.fill();ctx.globalAlpha=1;
    for(let j=0;j<4;j++){
     const progress=Math.max(0,Math.min(1,(time-j*.25)/1.6)),z=.55+progress*.72;
     const x=side+(j-1.5)*(12+progress*13),y=30+progress*54+(j%2)*5;
     const step=reduce?0:Math.sin(time*16+j*2)*3, px=(a,b,w,h,c)=>rect(x+a*z,y+b*z,w*z,h*z,c);
     px(-9,22,19,3,'#122a25');px(-6,0,12,9,helmet);px(-4,-2,8,2,helmet);px(-4,4,8,4,'#111b27');px(-3,5,6,1,'#c1cbd5');
     px(-9,9,18,10,clr);px(-6,10,12,12,clr);px(-2,11,4,6,'#f3f5f8');
     px(-11,10+step,4,8,clr);px(8,10-step,4,8,clr);px(-10,17+step,3,4,'#c38b62');px(8,17-step,3,4,'#ad7956');
     px(-6,21,5,7+step,pants);px(1,21,5,7-step,pants);px(-6,28+step,6,3,'#e5edf1');px(1,28-step,6,3,'#e5edf1');
    }
   }
   if(!reduce&&time<2.8)root.requestAnimationFrame(paint);
  }
  paint(start);
 }
 function render(f,p){
  if(!layer)layer=create();
  layer.replaceChildren();layer.style.borderColor=p.accent;layer.style.background='linear-gradient(130deg,'+p.bg+',#0c1325 80%)';layer.style.borderRadius=p.id==='nbc'?'20px':'2px';
  layer.appendChild(el('div',p.label+'  /  '+f.label,{color:p.accent,fontSize:'clamp(10px,1.4vw,16px)',letterSpacing:'.12em',marginBottom:'10px'}));
  if(f.match){
   if(f.entrance)entranceArt(layer,f.match,p);
   const row=el('div',null,{display:'grid',gridTemplateColumns:'minmax(0,1fr) auto minmax(0,1fr)',gap:'8px',alignItems:'center'});
   f.match.forEach((t,i)=>{if(i)row.appendChild(el('span','VS',{color:p.accent}));const card=el('div',null,{background:t.color,border:'1px solid '+p.accent,padding:'12px 6px',minWidth:'0',textShadow:'1px 2px #000'});card.appendChild(el('div',t.name,{fontSize:'clamp(13px,2.6vw,28px)',overflowWrap:'anywhere'}));if(t.era)card.appendChild(el('div',eraLabel(t),{fontSize:'clamp(10px,1.4vw,16px)',color:'#fff',marginTop:'6px'}));if(t.record)card.appendChild(el('div',t.record,{fontSize:'clamp(11px,1.6vw,18px)',marginTop:'6px'}));if(!f.entrance&&t.stats?.played){card.appendChild(el('div',(t.stats.pointsFor/t.stats.played).toFixed(1)+' PPG  /  '+(t.stats.pointsAgainst/t.stats.played).toFixed(1)+' ALLOWED',{fontSize:'clamp(9px,1.1vw,13px)',marginTop:'8px'}));}row.appendChild(card);});
   layer.appendChild(row);
  }else{
   const row=el('div',null,{display:'flex',gap:'12px',alignItems:'center',justifyContent:'center'});
   const look=f.player.appearance,renderer=root.RBC27CareerLook?.render;
   if(look&&renderer){
    const canvas=el('canvas',null,{width:'clamp(64px,15vw,140px)',height:'auto',flexShrink:'0',imageRendering:'pixelated'});
    canvas.width=32;canvas.height=36;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',f.player.n+' native Retro Bowl portrait');
    row.appendChild(canvas);
    const colors=f.colors||{};
    // A detached appearance copy: no edits to the original player or save.
    root.requestAnimationFrame(()=>{try{renderer({s:{skin:look.skin,faceX:look.face,faceY:look.row,journey:{build:{look:{...look}}}},teamColors:colors},null,canvas);}catch(e){canvas.remove();}});
   }
   const details=el('div',null,{flex:'1',minWidth:'0'});
   details.appendChild(el('div',f.player.n.toUpperCase(),{fontSize:'clamp(15px,2.8vw,30px)',overflowWrap:'anywhere',marginBottom:'10px'}));
   const stats=el('div',null,{display:'grid',gridTemplateColumns:'repeat('+f.player.fields.length+',minmax(0,1fr))',gap:'5px'});
   f.player.fields.forEach(([k,v])=>{const cell=el('div',null,{background:'#080e20a8',padding:'8px 4px'});cell.appendChild(el('div',String(v),{fontSize:'clamp(16px,3vw,32px)',color:p.accent}));cell.appendChild(el('div',k,{fontSize:'clamp(9px,1vw,12px)'}));stats.appendChild(cell);});details.appendChild(stats);row.appendChild(details);layer.appendChild(row);
  }
  if(f.speech)layer.appendChild(el('div',f.speech,{fontSize:'clamp(10px,1.3vw,15px)',lineHeight:'1.5',marginTop:'10px',color:'#eef3ff'}));
  const skip=el('button','SKIP INTRO',{pointerEvents:'auto',marginTop:'8px',background:'#111827',border:'1px solid '+p.accent,color:'white',padding:'5px 10px',font:'inherit'});skip.addEventListener('click',close);layer.appendChild(skip);
  if(!root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)layer.animate?.(p.id==='nbc'?[{opacity:0,scale:'.93'},{opacity:1,scale:'1'}]:[{opacity:0,translate:'-35px 0'},{opacity:1,translate:'0 0'}],{duration:420,easing:'ease-out'});
  if(f.speech)speech(f.speech,p.id);
 }
 function opening(id,matchup){
  const networks={abc:'ABC',espn:'ESPN',fox:'FOX',cbs:'CBS',nbc:'NBC',tnt:'TNT',cw:'The CW',usa:'USA Network',nflespn:'ESPN',nflfox:'FOX',nflnbc:'NBC',nfltnf:'Prime Video',nflnetflix:'Netflix','sec-style':'SEC Network','big-ten-style':'Big Ten Network','acc-style':'ACC Network',flosports:'FloSports',swactv:'SWAC TV'};
  const n=networks[id],prefix=n?' on '+n:'';
  const lines=['Welcome to football'+prefix+'. Today we have '+matchup+'.','Glad you could join us'+prefix+' for '+matchup+'.','Two teams ready to go. '+matchup+'. Welcome to our coverage'+prefix+'.'];
  return lines[Math.floor(Math.random()*lines.length)];
 }
 function start(c,m){
  const exhibit=!!(root.global?.gmlexhibition||root.global?.rbCollegeExhibition);
  const teams=c.gmlteam.map((t,i)=>{
   const color=read(t,'colshirt'),stats=exhibit?null:fixtures(m,t),uid=num(t,'uid');
   const selection=exhibit?root.RBUHistoricalExhibition?.summary?.(i):null;
   const era=selection&&selection.teamUid===uid?selection.year:null;
   return {name:teamName(t),era,stats,record:exhibit?null:recordText(stats)||records(t),color:teamColor(color),colors:{primary:teamColor(color),helmet:teamColor(read(t,'colhelmet')),pants:teamColor(read(t,'colpants')),secondary:teamColor(read(t,'coltertiary'))}};
  });
  const matchup=teams.map(t=>(t.era==='all-time'?'the all-time ':t.era?t.era+' ':'')+t.name+(t.record?' ('+t.record+')':'')).join(' versus ');
  frames=[{label:'UNDER THE LIGHTS',match:teams,entrance:true,duration:3000,speech:opening(getProfile(c),matchup)},{label:'MATCHUP',match:teams,duration:3500,speech:teams.map(t=>t.stats?.played?t.name+' is averaging '+(t.stats.pointsFor/t.stats.played).toFixed(1)+' points per game.':'').filter(Boolean).join(' ')}];
  if(!exhibit){
   const human=Number(c.gmlhuman_team);
   for(let side=0;side<2;side++){
    if(!teams[side].stats?.played)continue;
    const own=roster(c.gmlteam_roster?.[side]);const players=own.length?own:side===human?roster(m.gmlroster):[];
    const l=leader(players)||defense(players);
    if(l)frames.push({label:teams[side].name.toUpperCase()+' • PLAYER TO WATCH',player:l,colors:teams[side].colors,duration:4400,speech:l.speech});
   }
  }
  started=root.performance.now();frameIndex=-1;
 }
 function tick(){
  try{
   const c=R.controller?.(),m=R.master?.();
   if(!enabled||R.online()||!c||!m||m.gmlgamepractice||root.RBC27CareerStart?.practice?.()){close();seen=null;return;}
   if(!Array.isArray(c.gmlteam)||!c.gmlteam[0]||!c.gmlteam[1]||!c.gmlteam_score)return;
   if(c!==seen){seen=c;close();if(Number(c.gmlquarter)===1&&Number(c.gmlteam_score[0])===0&&Number(c.gmlteam_score[1])===0)start(c,m);}
   if(!frames.length)return;
   // Never cover live play; the intro is skippable and does not freeze the engine.
   const ball=root.RBDefense?.ball?.(); const ballState=Number(ball?.gmlstate); const inPlay=Number(c.gmlstate)===2&&ball&&![0,1,18].includes(ballState);
   if(inPlay||Number(c.gmlquarter)!==1||Number(c.gmlteam_score[0])+Number(c.gmlteam_score[1])>0){close();return;}
   let elapsed=root.performance.now()-started,index=0;while(index<frames.length&&elapsed>=frames[index].duration){elapsed-=frames[index].duration;index++;}
   if(index>=frames.length){close();return;}
   if(index!==frameIndex){frameIndex=index;render(frames[index],info(c));}
  }catch(e){close();}
 }
 const timer=root.setInterval(tick,100);
 root.RBUPregame={setEnabled(v){enabled=!!v;if(!enabled)close();},active:()=>!!layer,leader,defense,records,fixtures,recordText,teamColor,eraLabel};
 root.addEventListener('pagehide',()=>{root.clearInterval(timer);close();});
})(window);

