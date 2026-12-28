/* Choose-year UI for the native exhibition setup. Historical data guard.
 * No historical game can start until the corresponding roster pack integration exists.
 */
(function(root){
 'use strict';
 const R=root.RBC27;
 if(!R||typeof R.hook!=='function'||root.RBUExhibitionYearUI)return;
 const years=[2026,2026];
 let panel=null,notice=null,summary=null,selects=[],wasSetup=false;
 function setup(){
  try{return !R.online()&&!!root.global?.gmlexhibition&&!!root.global?.rbCollegeExhibition&&
    !root.RBC27CareerStart?.practice?.()&&root.room_get_name(root.g_pBuiltIn.get_current_room())==='rm_exhibition';}catch(_){return false;}
 }
 function ready(){return years.every(y=>y===2026);}
 function refresh(){
  if(!panel)return;
  summary.textContent='CHOOSE YEAR • '+years.join(' / ');
  notice.textContent=ready()?'Current rosters.':'Historical roster packs are not installed yet. Choose 2026 on both sides to play.';
  selects.forEach((s,i)=>{s.value=String(years[i]);});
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
   for(let year=2026;year>=1998;year--){const option=root.document.createElement('option');option.value=String(year);option.textContent=String(year);select.appendChild(option);}
   select.addEventListener('change',()=>{years[i]=Number(select.value);refresh();});
   selects.push(select);row.appendChild(select);panel.appendChild(row);
  });
  notice=root.document.createElement('p');notice.setAttribute('role','status');notice.style.lineHeight='1.4';panel.appendChild(notice);
  const reset=root.document.createElement('button');reset.type='button';reset.textContent='RESET TO CURRENT';reset.addEventListener('click',()=>{years[0]=years[1]=2026;refresh();});panel.appendChild(reset);
  root.document.body.appendChild(panel);refresh();
 }
 R.hook('btn_click_Exhibition_Play','expansion/exhibition-year',function(native){return function(){
  if(setup()&&!ready()){if(panel){panel.open=true;refresh();}return;}
  return native.apply(this,arguments);
 };});
 function tick(){
  const active=setup();
  if(active&&!wasSetup){years[0]=years[1]=2026;if(!panel)mount();panel.open=false;refresh();}
  if(panel)panel.style.display=active?'block':'none';
  wasSetup=active;
 }
 root.RBUExhibitionYearUI={years:()=>years.slice(),ready};
 root.setInterval(tick,200);
})(window);
