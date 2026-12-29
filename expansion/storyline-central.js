/* Storyline Central. Stores interconnected storyline records that can be
   created from actual save events. Data only; no engine state required. */
(function(root){
 'use strict';
 if(root.RBUStorylineCentral)return;
 const TYPES=['underdog-run','heisman-campaign','qb-controversy','revenge-game','rivalry-streak','recruiting-battle','freshman-breakout','retirement','championship-drought','draft-bust','cinderella','record-performance','dynasty-collapse'];
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_story_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 const KEY='rb_expansion_storyline_central_v1';
 function load(){const s=storage();if(!s)return [];try{const v=JSON.parse(s.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(_){return [];}}
 function save(list){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(list));return true;}catch(_){return false;}}
 function clone(x){return JSON.parse(JSON.stringify(x));}
 function validate(story){
  if(!story||typeof story!=='object'||Array.isArray(story))return null;
  const id=String(story.id||'').trim();
  const type=String(story.type||'').trim();
  const title=String(story.title||'').trim();
  const description=String(story.description||'').trim();
  if(!id||!title||!description)return null;
  if(!TYPES.includes(type))return null;
  const out={id,type,title,description,createdAt:Number(story.createdAt)||Date.now(),status:String(story.status||'active')};
  if(story.saveId!=null)out.saveId=String(story.saveId);
  if(story.relatedIds&&Array.isArray(story.relatedIds))out.relatedIds=story.relatedIds.map(String);
  return out;
 }
 function list(){return load().map(clone);}
 function add(story){const v=validate(story);if(!v)return {ok:false,error:'invalid-storyline'};const list=load();if(list.some(x=>x.id===v.id))return {ok:false,error:'duplicate-id'};list.push(v);if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true,story:clone(v)};}
 function remove(id){const list=load();const next=list.filter(x=>x.id!==String(id));if(next.length===list.length)return {ok:false,error:'not-found'};if(!save(next))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function clear(){save([]);return {ok:true};}
 root.RBUStorylineCentral={types:()=>TYPES.slice(),validate,add,remove,list,clear};
})(window);