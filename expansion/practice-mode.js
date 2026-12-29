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
  const p=doc.createElement('p');p.textContent='Practice uses the existing Retro Bowl exhibition engine. Exhibition games do not change franchise records, stats or schedules, so you can experiment freely.';shell.appendChild(p);
  const note=doc.createElement('div');note.className='note';note.textContent='Practice sessions so far: '+sessions+'. Practice runs in the existing game engine; crowd and stadium visuals come from the engine. Down, distance, field position, score and time injection is not yet wired.';shell.appendChild(note);
  const row=doc.createElement('div');row.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:8px';shell.appendChild(row);
  const free=doc.createElement('button');free.className='primary';free.textContent='FREE PRACTICE (EXHIBITION)';free.onclick=()=>{const ok=native(3);if(ok){sessions+=1;try{storage()?.setItem('rbe_practice_sessions',String(sessions));}catch(_){}}else{note.textContent='Exhibition is not available right now.';}};
  row.appendChild(free);
  const sandbox=doc.createElement('button');sandbox.textContent='FREE PLAY SANDBOX (INDOOR)';sandbox.onclick=()=>{
   let ok=false;
   try{
    const m=root.RBC27?.master?.();
    if(!m)throw Error('No master instance');
    if(!root.global)throw Error('No global');
    if(typeof root.gml_Script_s_set_up_uniforms_training!=='function')throw Error('No training setup');
    root.global.gmlgamepractice=4;
    root.gml_Script_s_set_up_uniforms_training(m,m);
    root.room_goto(root.YYASSET_REF(0x03000011));
    ok=true;
   }catch(e){ok=false;note.textContent='Practice room failed: '+String(e&&e.message?e.message:e);}
   if(!ok){note.textContent='Practice room is not available right now.'+(note.textContent?' '+note.textContent:'');return;}
   sessions+=1;try{storage()?.setItem('rbe_practice_sessions',String(sessions));}catch(_){}try{root.sessionStorage?.setItem?.('rbe_practice_sandbox','1');}catch(_){}
  };row.appendChild(sandbox);
  const dismiss=doc.createElement('button');dismiss.textContent='CLOSE';dismiss.onclick=close;row.appendChild(dismiss);
  const scenarios=root.RBUHistoricalMoments?.listCatalog?.()||[];
  if(scenarios.length){
    const h2=doc.createElement('h2');h2.textContent='PRACTICE A HISTORIC MOMENT';shell.appendChild(h2);
    const p2=doc.createElement('p');p2.textContent='Pick a moment to open exhibition with its teams and season where roster data exists. Exact score, clock, down, distance and field position are not injected yet.';shell.appendChild(p2);
    const list=doc.createElement('div');list.style.cssText='display:grid;gap:8px';shell.appendChild(list);
    scenarios.forEach(sc=>{
      const b=doc.createElement('button');b.textContent=sc.title+' ('+sc.year+')';
      b.onclick=()=>{try{root.sessionStorage?.setItem?.('rbe_pending_moment',JSON.stringify(sc));}catch(_){}const ok=native(3);if(ok){sessions+=1;try{storage()?.setItem('rbe_practice_sessions',String(sessions));}catch(_){}}else{note.textContent='Exhibition is not available right now.';}};
      list.appendChild(b);
    });
  }
  d.addEventListener('cancel',e=>{e.preventDefault();close();});
  d.addEventListener('close',()=>{if(panel===d)close();});
  for(const ev of ['keydown','keyup','keypress','pointerdown','pointerup','mousedown','mouseup'])d.addEventListener(ev,e=>e.stopPropagation());
  doc.body.appendChild(d);try{d.showModal();}catch(_){close();return false;}
  return true;
 }
 root.RBEPracticeMode={open,close,canOpen:()=>!!doc?.body,sessions:()=>sessions};
})(window);
