/* Save management foundation. Stores named save slots locally and validates
   imported save data. No engine state required. */
(function(root){
 'use strict';
 if(root.RBUSaveManagement)return;
 const KEY='rb_expansion_saves_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_save_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return [];try{const v=JSON.parse(s.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(_){return [];}}
 function save(list){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(list));return true;}catch(_){return false;}}
 function clone(x){return JSON.parse(JSON.stringify(x));}
 function validateSlot(slot){
  if(!slot||typeof slot!=='object'||Array.isArray(slot))return null;
  const id=String(slot.id||'').trim();
  const name=String(slot.name||'').trim();
  if(!id||!name)return null;
  const out={id,name,createdAt:Number(slot.createdAt)||Date.now(),data:slot.data&&typeof slot.data==='object'?clone(slot.data):{}};
  if(slot.updatedAt!=null)out.updatedAt=Number(slot.updatedAt);
  return out;
 }
 function validateImport(text){
  try{const v=JSON.parse(text);if(!v||typeof v!=='object'||Array.isArray(v))return null;return v;}catch(_){return null;}
 }
 function list(){return load().map(clone);}
 function create(slot){const v=validateSlot(slot);if(!v)return {ok:false,error:'invalid-slot'};const list=load();if(list.some(x=>x.id===v.id))return {ok:false,error:'duplicate-id'};list.push(v);if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true,slot:clone(v)};}
 function rename(id,name){const list=load();const i=list.findIndex(x=>x.id===String(id));if(i<0)return {ok:false,error:'not-found'};const v=validateSlot({...list[i],name});if(!v)return {ok:false,error:'invalid-name'};list[i]=v;if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true,slot:clone(v)};}
 function remove(id){const list=load();const next=list.filter(x=>x.id!==String(id));if(next.length===list.length)return {ok:false,error:'not-found'};if(!save(next))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function exportSlot(id){const slot=load().find(x=>x.id===String(id));if(!slot)return {ok:false,error:'not-found'};return {ok:true,text:JSON.stringify(slot)};}
 function importSlot(text){const data=validateImport(text);if(!data)return {ok:false,error:'invalid-json'};const slot=validateSlot(data);if(!slot)return {ok:false,error:'invalid-slot'};const list=load();const i=list.findIndex(x=>x.id===slot.id);if(i>=0)list[i]=slot;else list.push(slot);if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true,slot:clone(slot)};}
 function clear(){save([]);return {ok:true};}
 root.RBUSaveManagement={validateSlot,validateImport,create,rename,remove,list,export:exportSlot,import:importSlot,clear};
})(window);