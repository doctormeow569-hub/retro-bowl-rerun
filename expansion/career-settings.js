/* Career Settings presets over the native Career Mode tuning values.
 * Device-local settings only. It changes real Career Mode knobs through
 * RBC27Tuning and never edits saves, rosters or online matches.
 */
(function(root){
 'use strict';
 if(root.RBUCareerSettings)return;
 const KEY='rbu-career-settings-v1';
 const BASE={
  crInjuryBase:.02,crInjuryTired:.06,crPracticeForm:3,crFilmPlaybook:6,crPracticeEnergy:8,crFilmEnergy:4,crStudyEnergy:5,crNilEnergy:6,
  crGoalCoach:4,crGoalMiss:2,crCoachTrustReset:40,
  crSrOfferAt:60,crSrPerGrade:2.5,crSrReachAt:92,crSrVisitBase:10,crPortalCommitAt:50,crPortalVisitInterest:20,crPortalVisitNil:.2,crPortalDecay:12,
  crNilOfferClout:35,crNilPayScale:1,crSrNil:250,crPortalNil:400,crPressSkip:.35,crEventChance:.85
 };
 const PRESETS={
  classic:{label:'CLASSIC',note:'Simple Retro Bowl career',development:1,injuryFrequency:.7,coachTrust:.9,recruitingDifficulty:.9,activityCost:.8,media:false,nil:false,events:.5},
  'road-to-glory':{label:'ROAD TO GLORY',note:'College-focused career',development:1.2,injuryFrequency:.7,coachTrust:.9,recruitingDifficulty:.9,activityCost:1,media:true,nil:true,events:.8},
  superstar:{label:'SUPERSTAR',note:'Professional career focus',development:1.2,injuryFrequency:.6,coachTrust:.85,recruitingDifficulty:.8,activityCost:1,media:true,nil:true,events:.8},
  realistic:{label:'REALISTIC',note:'Balanced authentic career',development:1,injuryFrequency:1,coachTrust:1,recruitingDifficulty:1,activityCost:1,media:true,nil:true,events:1},
  hardcore:{label:'HARDCORE',note:'Hard competition and slower growth',development:.8,injuryFrequency:1.3,coachTrust:1.25,recruitingDifficulty:1.25,activityCost:1.25,media:true,nil:true,events:1},
  sandbox:{label:'SANDBOX',note:'Maximum freedom',development:1.5,injuryFrequency:0,coachTrust:.5,recruitingDifficulty:.5,activityCost:.5,media:true,nil:true,events:1}
 };
 const SCHEMA={
  development:{label:'DEVELOPMENT SPEED',min:.5,max:1.5,step:.05,format:v=>Math.round(v*100)+'%'},
  injuryFrequency:{label:'INJURY FREQUENCY',min:0,max:2,step:.05,format:v=>Math.round(v*100)+'%'},
  coachTrust:{label:'COACH TRUST DIFFICULTY',min:.5,max:1.5,step:.05,format:v=>Math.round(v*100)+'%'},
  recruitingDifficulty:{label:'RECRUITING DIFFICULTY',min:.5,max:1.5,step:.05,format:v=>Math.round(v*100)+'%'},
  activityCost:{label:'WEEKLY ACTIVITY COST',min:.5,max:1.5,step:.05,format:v=>Math.round(v*100)+'%'}
 };
 const TOGGLES=[['media','MEDIA & PRESS CONFERENCES'],['nil','NIL & ENDORSEMENTS'],['events','CAREER EVENTS']];
 const defaults={preset:'realistic',...PRESETS.realistic};
 delete defaults.label;delete defaults.note;
 function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
 function number(v,fallback){const n=Number(v);return Number.isFinite(n)?n:fallback;}
 function normalizePreset(id){return PRESETS[id]?id:'realistic';}
 function validate(v){
  v=v&&typeof v==='object'?v:{};
  const preset=PRESETS[v.preset]?v.preset:(v.preset==='custom'?'custom':'realistic');
  const out={preset};
  for(const key of Object.keys(SCHEMA)){
   const spec=SCHEMA[key],fallback=defaults[key];
   const n=number(v[key],fallback);
   out[key]=Math.round(clamp(n,spec.min,spec.max)/spec.step)*spec.step;
   out[key]=Number(out[key].toFixed(2));
  }
  out.media=typeof v.media==='boolean'?v.media:defaults.media;
  out.nil=typeof v.nil==='boolean'?v.nil:defaults.nil;
  const ev=number(v.events,defaults.events);
  out.events=ev>1?clamp(ev/100,0,1):clamp(ev,0,1);
  if(preset!=='custom'&&!v._fromPreset)out.preset=preset;
  return out;
 }
 let state=validate({});
 try{const saved=JSON.parse(root.localStorage?.getItem(KEY));if(saved)state=validate(saved);}catch(_){}
 function save(){try{root.localStorage?.setItem(KEY,JSON.stringify(state));}catch(_){}}
 function base(key){
  const shipped=root.RBC27Career?.SHIPPED?.[key];
  return Number.isFinite(Number(shipped))?Number(shipped):BASE[key];
 }
 function effective(s){
  s=validate(s||state);
  const dev=s.development, inj=s.injuryFrequency, trust=s.coachTrust, rec=s.recruitingDifficulty, cost=s.activityCost;
  const values={
   crInjuryBase:base('crInjuryBase')*inj,
   crInjuryTired:base('crInjuryTired')*inj,
   crPracticeForm:base('crPracticeForm')*dev,
   crFilmPlaybook:base('crFilmPlaybook')*dev,
   crPracticeEnergy:base('crPracticeEnergy')*cost,
   crFilmEnergy:base('crFilmEnergy')*cost,
   crStudyEnergy:base('crStudyEnergy')*cost,
   crNilEnergy:base('crNilEnergy')*cost,
   crGoalCoach:base('crGoalCoach')/trust,
   crGoalMiss:base('crGoalMiss')*trust,
   crCoachTrustReset:clamp(base('crCoachTrustReset')*trust,0,100),
   crSrOfferAt:clamp(base('crSrOfferAt')*rec,20,95),
   crSrPerGrade:base('crSrPerGrade')/rec,
   crSrReachAt:clamp(100-(100-base('crSrReachAt'))/rec,50,100),
   crSrVisitBase:base('crSrVisitBase')/rec,
   crPortalCommitAt:clamp(base('crPortalCommitAt')*rec,20,90),
   crPortalVisitInterest:base('crPortalVisitInterest')/rec,
   crPortalVisitNil:base('crPortalVisitNil')/rec,
   crPortalDecay:base('crPortalDecay')*rec,
   crNilOfferClout:s.nil?base('crNilOfferClout'):999,
   crNilPayScale:s.nil?base('crNilPayScale'):0,
   crSrNil:s.nil?base('crSrNil'):0,
   crPortalNil:s.nil?base('crPortalNil'):0,
   crPressSkip:s.media?base('crPressSkip'):1,
   crEventChance:base('crEventChance')*s.events
  };
  Object.keys(values).forEach(k=>{values[k]=Number(Number(values[k]).toFixed(4));});
  return values;
 }
 function apply(s){
  if(root.RBC27?.online?.())return {applied:false,online:true,values:{}};
  const vals=effective(s||state);
  try{
   root.RBC27Tuning=root.RBC27Tuning||{};
   Object.keys(vals).forEach(k=>{root.RBC27Tuning[k]=vals[k];});
  }catch(_){return {applied:false,values:vals};}
  return {applied:true,values:vals};
 }
 function change(patch,redraw){
  const next={...state,...patch};
  if(!('preset' in patch))next.preset='custom';
  state=validate(next);
  save();
  const result=apply();
  if(redraw)draw();
  return result;
 }
 function setPreset(id){
  const key=normalizePreset(id),p=PRESETS[key];
  state=validate({preset:key,development:p.development,injuryFrequency:p.injuryFrequency,coachTrust:p.coachTrust,recruitingDifficulty:p.recruitingDifficulty,activityCost:p.activityCost,media:p.media,nil:p.nil,events:p.events,_fromPreset:true});
  state.preset=key;delete state._fromPreset;
  save();
  const result=apply();
  if(dialog)draw();
  return result;
 }
 function reset(){return setPreset('realistic');}
 function exportSettings(){return JSON.stringify({...state},null,2);}
 function importSettings(text){
  if(typeof text!=='string'&&typeof text!=='object')return false;
  let obj=text;
  try{if(typeof text==='string')obj=JSON.parse(text);}catch(_){return false;}
  if(!obj||typeof obj!=='object'||Array.isArray(obj))return false;
  state=validate(obj,true);save();apply();if(dialog)draw();
  return true;
 }
 let dialog=null;
 function node(tag,text,cls){const e=root.document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
 function installCSS(doc){
  if(doc.getElementById('rbu-career-settings-css'))return;
  const style=node('style');style.id='rbu-career-settings-css';style.textContent=`
dialog.rbu-career-settings{position:fixed;inset:0;margin:auto;width:min(760px,94vw);max-width:94vw;max-height:92vh;box-sizing:border-box;overflow:auto;padding:0;background:#16182e;color:#fff;border:3px solid #edf1fa;box-shadow:6px 6px 0 #080915,0 0 45px #080915aa;font:14px RBUBoot,monospace!important;text-align:left}
dialog.rbu-career-settings::backdrop{background:#080a18c9}
.rbu-career-settings *{box-sizing:border-box;font-family:RBUBoot,monospace!important}
.rbu-career-settings .cs-shell{padding:clamp(12px,2.4vw,26px);background:radial-gradient(ellipse at 10% 0%,#42285f,transparent 65%),linear-gradient(145deg,#1a1936,#12213a)}
.rbu-career-settings h2{color:#fff6dd;font-size:clamp(18px,3vw,26px);line-height:1.4;margin:0;text-shadow:2px 2px #080915;letter-spacing:1px}
.rbu-career-settings .cs-sub{font-size:11px;color:#c7cfeb;line-height:1.6;margin:8px 0 16px}
.rbu-career-settings .cs-section{font-size:11px;color:#ffdc8a;letter-spacing:1px;margin:17px 0 8px}
.rbu-career-settings .cs-presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.rbu-career-settings button{font-size:11px!important;line-height:1.4;min-height:44px;padding:8px;color:#fff;border:2px solid #e9edf6;border-radius:0!important;background:#30264b;box-shadow:inset 2px 2px #766389,inset -2px -2px #100c25,0 3px #080915;cursor:pointer;white-space:normal}
.rbu-career-settings button:hover{filter:brightness(1.15)}
.rbu-career-settings button[aria-pressed=true],.rbu-career-settings .cs-primary{background:#f1cb79;color:#20172e;border-color:#fff0bc;box-shadow:inset 2px 2px #fff0bc,inset -2px -2px #a67735,0 3px #080915}
.rbu-career-settings .cs-note{color:#ffdc8a;font-size:11px;min-height:1.4em;line-height:1.6;margin:12px 0}
.rbu-career-settings .cs-list{border:2px solid #7380a9;background:#10182c}
.rbu-career-settings .cs-value-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(90px,42%) 60px;gap:8px;align-items:center;min-height:46px;padding:8px 12px;border-bottom:1px solid #414c6b;font-size:11px;line-height:1.4}
.rbu-career-settings .cs-value-row:last-child{border-bottom:0}
.rbu-career-settings output{text-align:right;color:#ffdc8a;font-size:12px}
.rbu-career-settings input[type=range]{width:100%;min-width:0;accent-color:#f1cb79;cursor:pointer}
.rbu-career-settings .cs-toggle{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 12px;min-height:46px;border-bottom:1px solid #414c6b;font-size:11px;text-align:left;line-height:1.4}
.rbu-career-settings .cs-toggle:last-child{border-bottom:0}
.rbu-career-settings .cs-toggle button{min-width:82px;min-height:34px}
.rbu-career-settings .cs-actions{display:flex;gap:9px;flex-wrap:wrap;justify-content:space-between;margin-top:18px}
.rbu-career-settings .cs-actions button{flex:1 1 100px}
.rbu-career-settings .cs-status{color:#ffdc8a;min-height:1em;font-size:10px;margin-top:10px}
.rbu-career-settings button:focus-visible,.rbu-career-settings input:focus-visible{outline:3px solid #ffdc8a;outline-offset:2px}
@media(max-width:520px){.rbu-career-settings .cs-presets{grid-template-columns:repeat(2,minmax(0,1fr))}.rbu-career-settings .cs-value-row{grid-template-columns:1fr 60px}.rbu-career-settings .cs-value-row input{grid-column:1/-1;grid-row:2}.rbu-career-settings output{grid-column:2;grid-row:1}}
`;doc.head.appendChild(style);
 }
 function close(){const old=dialog;dialog=null;if(old){if(old.open)old.close();old.remove();}}
 function draw(){
  if(!dialog)return;
  const w=node('div',null,'cs-shell');
  const title=node('h2','CAREER SETTINGS');w.append(title,node('p','Tune your offline career. Changes are saved on this device.','cs-sub'));
  w.appendChild(node('h3','CAREER PRESET','cs-section'));
  const presetWrap=node('div',null,'cs-presets');
  const presetButtons=new Map();
  for(const [id,p] of Object.entries(PRESETS)){
   const b=node('button',p.label);b.type='button';b.title=p.note;b.setAttribute('aria-pressed',String(state.preset===id));b.addEventListener('click',()=>setPreset(id));presetWrap.appendChild(b);presetButtons.set(id,b);
  }
  w.appendChild(presetWrap);
  const note=node('p','','cs-note');note.setAttribute('data-rbu-preset-note','true');w.appendChild(note);
  function updatePreset(){note.textContent=state.preset==='custom'?'CUSTOM SETTINGS':PRESETS[state.preset].label+' — '+PRESETS[state.preset].note;for(const [id,b] of presetButtons)b.setAttribute('aria-pressed',String(state.preset===id));}
  updatePreset();
  w.appendChild(node('h3','DIFFICULTY & PROGRESSION','cs-section'));
  const list=node('div',null,'cs-list');w.appendChild(list);
  for(const [key,spec] of Object.entries(SCHEMA)){
   const label=node('label',null,'cs-value-row');const input=node('input');input.type='range';input.min=String(spec.min);input.max=String(spec.max);input.step=String(spec.step);input.value=String(state[key]);input.setAttribute('aria-label',spec.label);
   const value=node('output',spec.format(state[key]));
   input.addEventListener('input',()=>{change({[key]:Number(input.value)});value.textContent=spec.format(state[key]);updatePreset();});
   label.append(node('span',spec.label),input,value);list.appendChild(label);
  }
  w.appendChild(node('h3','CAREER FEATURES','cs-section'));
  const toggles=node('div',null,'cs-list');w.appendChild(toggles);
  for(const [key,label] of TOGGLES){
   const row=node('div',null,'cs-toggle'),b=node('button',state[key]?'ON':'OFF');b.type='button';b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(!!state[key]));
   b.addEventListener('click',()=>{change({[key]:!state[key]});b.textContent=state[key]?'ON':'OFF';b.setAttribute('aria-pressed',String(!!state[key]));updatePreset();});row.append(node('span',label),b);toggles.appendChild(row);
  }
  const actions=node('div',null,'cs-actions'),status=node('div','','cs-status');status.setAttribute('role','status');
  const resetBtn=node('button','RESET');resetBtn.type='button';resetBtn.addEventListener('click',reset);
  const copyBtn=node('button','COPY EXPORT');copyBtn.type='button';copyBtn.addEventListener('click',async()=>{try{await root.navigator.clipboard.writeText(exportSettings());status.textContent='SETTINGS COPIED';}catch(_){status.textContent='COPY UNAVAILABLE';}});
  const back=node('button','BACK','cs-primary');back.type='button';back.addEventListener('click',close);
  actions.append(resetBtn,copyBtn,back);w.append(actions,status);
  dialog.replaceChildren(w);
 }
 function open(){
  if(dialog)return;
  const doc=root.document;if(!doc||!doc.body)return;
  installCSS(doc);
  const d=node('dialog',null,'rbu-career-settings');d.setAttribute('aria-label','Career settings');
  d.addEventListener('cancel',e=>{e.preventDefault();close();});d.addEventListener('close',()=>{if(dialog===d)close();});
  for(const type of ['keydown','keyup','keypress'])d.addEventListener(type,e=>e.stopPropagation());
  dialog=d;try{draw();doc.body.appendChild(d);d.showModal();}catch(e){close();console.error('[RBE] Career settings could not open',e);}
 }
 root.RBUCareerSettings={open,close,get:()=>({...state}),set:change,setPreset,reset,apply,effective,exportSettings,importSettings,PRESETS,SCHEMA,BASE};
 apply();
})(window);
