/* Stadium game-preview panel (Phase D2). Shows a dismissible preview card when
   the exhibition room loads. Uses data already available to expansion modules;
   missing data is shown as "Not available" rather than fabricated. */
(function(root){
 'use strict';
 if(root.RBEStadiumPreview)return;
 const doc=root.document;
 let card=null,shownFor=null;
 function css(){if(doc.getElementById('rbe-stadium-preview-css'))return;const st=doc.createElement('style');st.id='rbe-stadium-preview-css';st.textContent=`
#rbe-stadium-preview{position:fixed;z-index:34;left:50%;top:8px;transform:translateX(-50%);max-width:min(92vw,520px);background:#132842;color:#fff;border:2px solid #f1cb78;font:11px RBUBoot,monospace;padding:8px 10px;line-height:1.45;box-shadow:3px 3px 0 #0c1426}
#rbe-stadium-preview h3{margin:0 0 4px;font-size:12px;color:#f4d28d}
#rbe-stadium-preview .row{display:flex;justify-content:space-between;gap:8px;margin:2px 0}
#rbe-stadium-preview .label{color:#a9b6ca}
#rbe-stadium-preview button{background:#253b5b;color:#fff;border:1px solid #ccc;padding:3px 6px;cursor:pointer;font:10px RBUBoot,monospace}
`;doc.head.appendChild(st);}
 function text(v){return (v==null||v==='')?'Not available':String(v);}
 function broadcast(){try{return root.RBUBroadcastSettings?.get?.()?.network||root.RBUBroadcastSettings?.get?.()?.package;}catch(_){return null;}}
 function readState(){
  const g=root.global||{};
  const inst=root.RBUExhibitionMatchup?.board?.inst||null;
  let stadium=null;
  try{if(inst?.rbeStadiumName)stadium=inst.rbeStadiumName;}catch(_){}
  let weather=null;
  try{weather=g.gmlweather||g.weather||null;}catch(_){}
  let away=null,home=null;
  try{away=inst?.gmlteam0?root.ds_map_find_value(inst.gmlteam0,'name'):null;}catch(_){}
  try{home=inst?.gmlteam1?root.ds_map_find_value(inst.gmlteam1,'name'):null;}catch(_){}
  return {stadium,weather,away,home,broadcast:broadcast()};
 }
 function remove(){if(card){card.remove();card=null;}shownFor=null;}
 function show(){
  css();
  const room=(()=>{try{return root.room_get_name(root.g_pBuiltIn.get_current_room());}catch(_){return '';}})();
  if(room!=='rm_exhibition'){remove();return;}
  const g=root.global||{};
  if(root.RBUExhibitionYearUI?.momentStatus?.()){remove();return;}
  if(!g.gmlexhibition){remove();return;}
  const key=room+':'+(g.gmlexhibition?1:0);
  if(shownFor===key)return;
  remove();
  const st=readState();
  if(!st.home&&!st.away&&!st.weather&&!st.broadcast&&!st.stadium)return;
  card=doc.createElement('div');card.id='rbe-stadium-preview';
  const h=doc.createElement('h3');h.textContent='GAME PREVIEW';card.appendChild(h);
  const rows=[['Stadium',text(st.stadium)],['Away',text(st.away)],['Home',text(st.home)],['Weather',text(st.weather)],['Broadcast',text(st.broadcast)]];
  for(const [l,v] of rows){const r=doc.createElement('div');r.className='row';const a=doc.createElement('span');a.className='label';a.textContent=l+':';const b=doc.createElement('span');b.textContent=v;r.appendChild(a);r.appendChild(b);card.appendChild(r);}
  const btn=doc.createElement('button');btn.textContent='DISMISS';btn.onclick=()=>{remove();shownFor=key;};card.appendChild(btn);
  doc.body.appendChild(card);shownFor=key;
 }
 function update(){try{show();}catch(_){}}
 root.RBEStadiumPreview={show,remove,readState};
 if(doc?.body&&root.setInterval){update();const timer=root.setInterval(update,1000);root.addEventListener?.('pagehide',()=>{root.clearInterval?.(timer);remove();});}
})(window);
