/* Living Trophy Room. Reads real scenario completion records from
   RBUHistoricalMoments and a local championship log. No engine state required. */
(function(root){
 'use strict';
 if(root.RBUTrophyRoom)return;
 const doc=root.document;
 let panel=null;
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_trophy_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 const KEY='rb_expansion_trophy_room_v1';
 function load(){const s=storage();if(!s)return [];try{const v=JSON.parse(s.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(_){return [];}}
 function save(list){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(list));return true;}catch(_){return false;}}
 function css(){if(doc.getElementById('rbe-trophy-css'))return;const st=doc.createElement('style');st.id='rbe-trophy-css';st.textContent=`
dialog.rbe-trophy{position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;background:radial-gradient(ellipse at 12% 5%,#3a2a1a,transparent 50%),linear-gradient(140deg,#1a1408,#0f0a04);color:#f4f1e5;border:0;overflow:auto;font:15px system-ui,sans-serif;text-align:left}
.rbe-trophy [hidden]{display:none!important}.rbe-trophy *{box-sizing:border-box}.rbe-trophy h1,.rbe-trophy h2,.rbe-trophy button{font-family:RBUBoot,monospace}
.rbe-trophy .shell{max-width:860px;margin:auto;padding:clamp(15px,3vw,40px);min-height:100%;display:flex;flex-direction:column;gap:14px}
.rbe-trophy header{border-bottom:2px solid #a9b6ca;padding-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.rbe-trophy h1{font-size:clamp(18px,3vw,28px);margin:6px 0 0;color:#fff}
.rbe-trophy p{margin:6px 0;color:#cfd8e6;line-height:1.5}
.rbe-trophy button{background:#253b5b;border:2px solid #c7d1e0;box-shadow:inset 2px 2px #5a708b,0 3px #0b1424;color:#fff;padding:10px 14px;min-height:40px;cursor:pointer;font-size:11px}
.rbe-trophy button:hover,.rbe-trophy button:focus-visible{outline:2px solid #f4d28d;outline-offset:2px}
.rbe-trophy .primary{background:#f0cc82;border-color:#fff3cc;color:#142033}
.rbe-trophy .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}
.rbe-trophy .card{padding:14px;background:#1a2033;border:1px solid #8393ac;box-shadow:3px 3px 0 #0c1426}
.rbe-trophy .card h2{font-size:13px;margin:0 0 6px;color:#f4d28d}
.rbe-trophy .card p{font-size:12px;margin:4px 0;color:#cfd8e6}
.rbe-trophy input,.rbe-trophy select{width:100%;padding:8px;background:#0d1b2d;color:#fff;border:1px solid #a9b6ca;font:inherit;min-height:36px}
.rbe-trophy .note{border-left:4px solid #ffb45e;background:#3b2518;padding:8px 10px;color:#ffe2b7;font-size:12px}
`;doc.head.appendChild(st);}
 function close(){if(!panel)return;const old=panel;panel=null;try{if(old.open)old.close();}catch(_){}old.remove?.();}
 function scenarioTrophies(){
  const api=root.RBUHistoricalMoments;if(!api)return [];
  const list=api.listCatalog?api.listCatalog():[];
  const out=[];
  for(const sc of list){
   const progress=api.progressFor?api.progressFor(sc.id):{};
   const best=api.bestMedal?api.bestMedal(sc.id):null;
   if(best)out.push({name:sc.title+' ('+best+')',detail:sc.teams?.away?.name+' vs '+sc.teams?.home?.name+' • '+sc.year,type:'Scenario'});
  }
  return out;
 }
 function render(){
  if(!panel)return;const shell=panel.querySelector('.shell');if(!shell)return;
  // rebuild body after header
  const keep=shell.querySelector('header');shell.replaceChildren(keep);
  const trophies=[...scenarioTrophies(),...load().map(t=>({name:t.name,detail:t.detail,type:t.type||'Championship'}))];
  if(!trophies.length){const n=doc.createElement('p');n.textContent='No trophies yet. Complete a Historic Moment or record a championship below.';shell.appendChild(n);}
  else{const g=doc.createElement('div');g.className='grid';shell.appendChild(g);for(const t of trophies){const c=doc.createElement('div');c.className='card';const h=doc.createElement('h2');h.textContent=t.name;c.appendChild(h);const p=doc.createElement('p');p.textContent=t.detail;c.appendChild(p);const tag=doc.createElement('p');tag.textContent=t.type;tag.style.color='#a9b6ca';c.appendChild(tag);g.appendChild(c);}}
  const form=doc.createElement('div');form.className='card';form.style.marginTop='12px';
  const fh=doc.createElement('h2');fh.textContent='RECORD A CHAMPIONSHIP';form.appendChild(fh);
  const name=doc.createElement('input');name.placeholder='Championship name';form.appendChild(name);
  const detail=doc.createElement('input');detail.placeholder='Season / opponent / score';form.appendChild(detail);
  const btn=doc.createElement('button');btn.className='primary';btn.textContent='RECORD';btn.onclick=()=>{const n=name.value.trim();if(!n)return;const list=load();list.push({name:n,detail:detail.value.trim(),type:'Championship',recordedAt:Date.now()});save(list);name.value='';detail.value='';render();};form.appendChild(btn);
  shell.appendChild(form);
  const back=doc.createElement('button');back.textContent='BACK';back.onclick=close;shell.appendChild(back);
 }
 function open(){
  if(panel||!doc?.body)return false;css();
  const d=panel=doc.createElement('dialog');d.className='rbe-trophy';d.setAttribute('aria-label','Trophy Room');
  const shell=doc.createElement('div');shell.className='shell';d.appendChild(shell);
  const head=doc.createElement('header');shell.appendChild(head);
  const t=doc.createElement('div');head.appendChild(t);
  const k=doc.createElement('div');k.textContent='TROPHY ROOM';k.style.cssText='color:#f1cb78;font-size:11px;letter-spacing:1px;font-family:RBUBoot,monospace';t.appendChild(k);
  const h=doc.createElement('h1');h.textContent='TROPHIES';t.appendChild(h);
  const closeBtn=doc.createElement('button');closeBtn.textContent='BACK';closeBtn.onclick=close;head.appendChild(closeBtn);
  d.addEventListener('cancel',e=>{e.preventDefault();close();});
  d.addEventListener('close',()=>{if(panel===d)close();});
  for(const ev of ['keydown','keyup','keypress','pointerdown','pointerup','mousedown','mouseup'])d.addEventListener(ev,e=>e.stopPropagation());
  doc.body.appendChild(d);try{d.showModal();}catch(_){close();return false;}
  render();
  return true;
 }
 root.RBUTrophyRoom={open,close,canOpen:()=>!!doc?.body,list:load};
})(window);
