/* Creation metadata foundation for community creations. */
(function(root){
 'use strict';
 if(root.RBUCreationMetadata)return;
 const KEY='rb_expansion_creation_metadata_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_create_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return [];try{const v=JSON.parse(s.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(_){return [];}}
 function save(list){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(list));return true;}catch(_){return false;}}
 function validateCreation(c){if(!c||typeof c!=='object')return null;if(!c.id||!c.type||!c.name)return null;return {id:String(c.id),type:String(c.type),name:String(c.name),creator:String(c.creator||'Unknown'),description:String(c.description||''),version:String(c.version||'1.0'),createdAt:Number(c.createdAt)||Date.now(),updatedAt:Number(c.updatedAt)||Date.now()};}
 function add(creation){const v=validateCreation(creation);if(!v)return {ok:false,error:'invalid-creation'};const list=load();const idx=list.findIndex(x=>x.id===v.id);if(idx>=0)list[idx]=v;else list.unshift(v);if(list.length>500)list.length=500;if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function list(){return load().slice();}
 function get(id){return load().find(x=>x.id===String(id))||null;}
 function remove(id){const list=load().filter(x=>x.id!==String(id));if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function clear(){save([]);return {ok:true};}
 root.RBUCreationMetadata={add,list,get,remove,clear,validateCreation};
})(window);