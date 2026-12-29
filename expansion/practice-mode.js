/* Practice Mode. Uses the existing Retro Bowl exhibition engine, which does not
   affect franchise records, stats or schedules. Custom down/distance injection
   is not wired to the engine yet; this is documented as a limitation. */
(function(root){
 'use strict';
 if(root.RBEPracticeMode)return;
 const doc=root.document;
 let panel=null,sessions=0;
 try{sessions=Number(root.localStorage?.getItem('rbe_practice_sessions')||0)||0;}catch(_){sessions=0;}
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_practice_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function css(){if(doc.getElementById('rbe-practice-css'))return;const st=doc.createElement('style');st.id='rbe-practice-css';st.textContent=`
dialog.rbe-practice{position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 2px,transparent 2px 120px),linear-gradient(180deg,#16311f,#0b1f14);color:#f4f1e5;border:0;overflow:auto;font:15px system-ui,sans-serif;text-align:left}
.rbe-practice [hidden]{display:none!important}.rbe-practice *{box-sizing:border-box}.rbe-practice h1,.rbe-practice h2,.rbe-practice button{font-family:RBUBoot,monospace}
.rbe-practice .shell{max-width:760px;margin:auto;padding:clamp(15px,3vw,40px);min-height:100%;display:flex;flex-direction:column;gap:14px}
.rbe-practice header{border-bottom:2px solid #a9b6ca;padding-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.rbe-practice h1{font-size:clamp(18px,3vw,28px);margin:6px 0 0;color:#fff}
.rbe-practice p{margin:6px 0;color:#cfd8e6;line-height:1.5}
.rbe-practice button{background:#253b5b;border:2px solid #c7d1e0;box-shadow:inset 2px 2px #5a708b,0 3px #0b1424;color:#fff;padding:10px 14px;min-height:40px;cursor:pointer;font-size:11px}
.rbe-practice button:hover,.rbe-practice button:focus-visible{outline:2px solid #f4d28d;outline-offset:2px}
.rbe-practice .primary{background:#f0cc82;border-color:#fff3cc;color:#142033}
.rbe-practice .note{border-left:4px solid #ffb45e;background:#3b2518;padding:8px 10px;color:#ffe2b7;font-size:12px}
`;doc.head.appendChild(st);}
 function close(){if(!panel)return;const old=panel;panel=null;try{if(old.open)old.close();}catch(_){}old.remove?.();}
 function native(row){const menu=doc.getElementById('rbm');const target=menu?.querySelector('[data-row=\"'+row+'\"]');if(!target)return false;close();target.click();return true;}
 // Use the native temporary exhibition fixture for the two practice squads,
 // then start at a scrimmage snap and draw the existing indoor training hall.
 // Never set global practice mode or write a dynasty save.
 let sandboxJob=null;
 function fixture(){const g=root.global;return g?.gmlexhibition&&g.rbCollegeExhibition?(g.rbCollegeExhibitionSnapshot||g.gmlexh_fix):null;}
 function active(){try{return !!fixture()&&!root.RBC27?.online?.()&&!!root.RBC27?.controller?.()?.rbExpansionSandbox;}catch(_){return false;}}
 function venueActive(){return active()||!!(sandboxJob?.phase==='launching'&&sandboxJob.fixture===fixture());}
 function launchSandbox(){
  if(fixture()||root.RBC27?.online?.())return false;
  root.RBUExhibitionYearUI?.cancelMoment?.();
  sandboxJob={phase:'setup',deadline:Date.now()+15000};
  if(!native(3)){sandboxJob=null;return false;}
  return true;
 }
 function notify(message){try{root.RBC27Home?.toast?.(message);}catch(_){}}
 function tickSandbox(){
  const job=sandboxJob;if(!job)return;
  if(Date.now()>job.deadline){sandboxJob=null;notify('Training facility launch timed out.');return;}
  if(job.phase!=='setup'){if(job.fixture!==fixture())sandboxJob=null;return;}
  try{
   const R=root.RBC27,g=root.global,m=R?.master?.(),fix=fixture();
   if(!fix||!m||R.online()||root.room_get_name(root.g_pBuiltIn.get_current_room())!=='rm_exhibition')return;
   const ids=['away_team','home_team'].map(k=>Number(root.ds_map_find_value(g.gmlexh_fix,k)));
   if(ids.some(id=>!Number.isSafeInteger(id)||id<0)||ids[0]===ids[1])return;
   if(typeof root.gml_Script_btn_click_Exhibition_Play!=='function'||typeof root.gml_Script_s_set_up_uniforms_exhibition!=='function')throw Error('Native Play unavailable');
   root.gml_Script_s_set_up_uniforms_exhibition(m,m);
   if(!m.gmlteam||ids.some((id,i)=>Number(root.ds_map_find_value(m.gmlteam[i],'uid'))!==id))return;
   const roster=root.RBUExhibitionYearUI?.loadSelected?.();
   if(!roster?.ok)return;
   m.gmlplayerteamindex=0;
   job.fixture=fix;job.ids=ids;job.phase='launching';
   root.gml_Script_btn_click_Exhibition_Play(m,m);
  }catch(e){sandboxJob=null;notify('Training facility unavailable: '+String(e.message||e));}
 }
 function beginSandbox(c){
  const job=sandboxJob;
  if(job?.phase!=='launching'||job.fixture!==fixture()||root.RBC27?.online?.())return false;
  if(!c?.gmlteam||!job.ids.every((id,i)=>Number(root.ds_map_find_value(c.gmlteam[i],'uid'))===id)){sandboxJob=null;return false;}
  sandboxJob=null;
  c.rbExpansionSandbox=true;
  c.gmlpossession=0;c.gmldown=1;c.gmlyards=10;c.gmlscrimmage=-25;
  c.gmlbtn_kickoff=-1;c.gmlcomm_txt='';c.gmlstate=2;
  sessions++;try{storage()?.setItem('rbe_practice_sessions',String(sessions));}catch(_){}
  return true;
 }
 root.setInterval(tickSandbox,200);
 function open(){
  if(panel||!doc?.body)return false;
  css();
  const d=panel=doc.createElement('dialog');d.className='rbe-practice';d.setAttribute('aria-label','Practice Mode');
  const shell=doc.createElement('div');shell.className='shell';d.appendChild(shell);
  const head=doc.createElement('header');shell.appendChild(head);
  const t=doc.createElement('div');head.appendChild(t);
  const k=doc.createElement('div');k.textContent='PRACTICE MODE';k.style.cssText='color:#f1cb78;font-size:11px;letter-spacing:1px;font-family:RBUBoot,monospace';t.appendChild(k);
  const h=doc.createElement('h1');h.textContent='PRACTICE';t.appendChild(h);
  const back=doc.createElement('button');back.textContent='BACK';back.onclick=close;head.appendChild(back);
  const p=doc.createElement('p');p.textContent='Indoor Sandbox uses the native training hall and temporary practice squads. No franchise records, stats or schedules are changed.';shell.appendChild(p);
  const note=doc.createElement('div');note.className='note';note.textContent='Practice sessions so far: '+sessions+'. Sandbox opens at your own 25-yard line. Custom drills, unlimited repetitions and field controls are still under development.';shell.appendChild(note);
  const row=doc.createElement('div');row.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:8px';shell.appendChild(row);
  const free=doc.createElement('button');free.className='primary';free.textContent='FREE PRACTICE (EXHIBITION)';free.onclick=()=>{const ok=native(3);if(ok){sessions+=1;try{storage()?.setItem('rbe_practice_sessions',String(sessions));}catch(_){}}else{note.textContent='Exhibition is not available right now.';}};
  row.appendChild(free);
  const sandbox=doc.createElement('button');sandbox.textContent='INDOOR SANDBOX';
  sandbox.onclick=()=>{if(!launchSandbox())note.textContent='Could not open the training facility. Return to the main menu and retry.';};
  row.appendChild(sandbox);
  const dismiss=doc.createElement('button');dismiss.textContent='CLOSE';dismiss.onclick=close;row.appendChild(dismiss);
  const scenarios=root.RBUHistoricalMoments?.listCatalog?.()||[];
  if(scenarios.length){
    const h2=doc.createElement('h2');h2.textContent='PRACTICE A HISTORIC MOMENT';shell.appendChild(h2);
    const p2=doc.createElement('p');p2.textContent='Pick a moment to open its historical matchup and supported starting conditions.';shell.appendChild(p2);
    const list=doc.createElement('div');list.style.cssText='display:grid;gap:8px';shell.appendChild(list);
    scenarios.forEach(sc=>{
      const b=doc.createElement('button');b.textContent=sc.title+' ('+sc.year+')';
      b.onclick=()=>{if(!root.RBUExhibitionYearUI?.queueMoment?.(sc)){note.textContent='Historical scenario unavailable.';return;}const ok=native(3);if(!ok)root.RBUExhibitionYearUI?.cancelMoment?.();if(ok){sessions+=1;try{storage()?.setItem('rbe_practice_sessions',String(sessions));}catch(_){}}else{note.textContent='Exhibition is not available right now.';}};
      list.appendChild(b);
    });
  }
  d.addEventListener('cancel',e=>{e.preventDefault();close();});
  d.addEventListener('close',()=>{if(panel===d)close();});
  for(const ev of ['keydown','keyup','keypress','pointerdown','pointerup','mousedown','mouseup'])d.addEventListener(ev,e=>e.stopPropagation());
  doc.body.appendChild(d);try{d.showModal();}catch(_){close();return false;}
  return true;
 }
 root.RBEPracticeMode={open,close,launchSandbox,beginSandbox,venueActive,active,canOpen:()=>!!doc?.body,sessions:()=>sessions};
})(window);
