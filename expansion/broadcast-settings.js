/* Device-local broadcast settings. Opened from native Settings > Game Day. */
(function(root){
 'use strict';
 if(root.RBUBroadcastSettings)return;
 const KEY='rbu-broadcast-settings-v1';
 const choices=[['native','Automatic / native network'],['abc','ABC College'],['nbc','NBC College'],['espn','ESPN College'],['fox','FOX College'],['cbs','CBS College'],['cw','CW'],['tnt','TNT'],['usa','USA'],['flosports','FloSports'],['swactv','SWAC TV'],['cfp','College Playoff'],['nflespn','NFL Monday Night'],['nflfox','NFL FOX'],['nflnbc','NFL Sunday Night'],['nfltnf','NFL Thursday Night'],['nflnetflix','NFL Holiday Football'],['classic-1990s','1990s-inspired'],['classic-2000s','2000s-inspired'],['classic-2010s','2010s-inspired'],['sec-style','SEC-inspired'],['big-ten-style','Big Ten-inspired'],['acc-style','ACC-inspired']];
 const defaults={style:'native',presentation:true,analyst:true};
 function validate(v){return {style:choices.some(c=>c[0]===v?.style)?v.style:defaults.style,presentation:typeof v?.presentation==='boolean'?v.presentation:true,analyst:typeof v?.analyst==='boolean'?v.analyst:true};}
 let state=defaults,dialog=null;
 try{state=validate(JSON.parse(root.localStorage.getItem(KEY)));}catch(_){}
 function apply(){root.RBUClassicBroadcast?.setStyle(state.style);root.RBUBroadcastPresentation?.setEnabled(state.presentation);root.RBUPregame?.setEnabled(state.presentation);root.RBUStatCommentary?.setEnabled(state.analyst);}
 function change(patch){state=validate({...state,...patch});try{root.localStorage.setItem(KEY,JSON.stringify(state));}catch(_){}apply();}
 function node(tag,text,style){const e=root.document.createElement(tag);if(text!==null)e.textContent=text;if(style)Object.assign(e.style,style);return e;}
 function close(){if(dialog){dialog.close();dialog.remove();dialog=null;}}
 function open(){
  if(dialog)return;
  const d=dialog=node('dialog',null,{width:'min(440px,86vw)',maxHeight:'90vh',overflow:'auto',boxSizing:'border-box',padding:'20px',background:'#24183f',color:'white',border:'3px solid #eee',fontFamily:'RBUBoot,monospace',boxShadow:'0 8px 30px #000a'});
  d.setAttribute('aria-label','Broadcast settings');
  const title=node('h2','BROADCAST SETTINGS',{fontSize:'18px',margin:'0 0 20px'});d.appendChild(title);
  const label=node('label','BROADCAST PACKAGE',{display:'block',fontSize:'12px',marginBottom:'14px'});
  const picker=node('select',null,{display:'block',width:'100%',marginTop:'8px',padding:'8px',background:'#141e38',color:'white',border:'1px solid #ddd',font:'inherit'});
  picker.setAttribute('aria-label','Broadcast package');
  choices.forEach(([value,text])=>{const option=node('option',text);option.value=value;picker.appendChild(option);});picker.value=state.style;
  picker.addEventListener('change',()=>change({style:picker.value}));label.appendChild(picker);d.appendChild(label);
  for(const [key,text] of [['presentation','Pregame intros & touchdown graphics'],['analyst','Stat analyst']]){
   const row=node('label',null,{display:'flex',gap:'10px',alignItems:'center',padding:'10px 0',fontSize:'12px'});
   const input=node('input',null,{width:'18px',height:'18px',accentColor:'#a8d5ae'});input.type='checkbox';input.checked=state[key];input.addEventListener('change',()=>change({[key]:input.checked}));row.append(input,node('span',text));d.appendChild(row);
  }
  d.appendChild(node('p','Offline broadcast options. Original gameplay and sound settings are unchanged.',{fontSize:'11px',lineHeight:'1.6',color:'#ddd'}));
  const actions=node('div',null,{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'8px',marginTop:'14px'});
  const credit=node('a','Upstream credits',{color:'#ddd',fontSize:'11px'});credit.href='upstream-credits.html';credit.target='_blank';credit.rel='noopener noreferrer';
  const source=node('a','Original source',{color:'#ddd',fontSize:'11px'});source.href='https://github.com/jaxsonbunch/retro-bowl-modded';source.target='_blank';source.rel='noopener noreferrer';
  const back=node('button','BACK',{background:'#42305c',border:'2px solid #eee',color:'white',padding:'8px 14px',font:'inherit'});back.type='button';back.addEventListener('click',close);
  actions.append(credit,source,back);d.appendChild(actions);
  d.addEventListener('cancel',e=>{e.preventDefault();close();});
  for(const type of ['keydown','keyup','keypress'])d.addEventListener(type,e=>e.stopPropagation());
  root.document.body.appendChild(d);d.showModal();
 }
 root.RBUBroadcastSettings={open,close,get:()=>({...state}),apply};
 apply();
})(window);
