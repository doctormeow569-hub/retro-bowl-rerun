/* Show archive foundation. Stores completed television shows. */
(function(root){
 'use strict';
 if(root.RBUShowArchive)return;
 const KEY='rb_expansion_show_archive_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_show_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return [];try{const v=JSON.parse(s.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(_){return [];}}
 function save(list){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(list));return true;}catch(_){return false;}}
 function validateShow(s){if(!s||typeof s!=='object')return null;if(!s.id||!s.type)return null;return {id:String(s.id),type:String(s.type),title:String(s.title||s.type),season:Number(s.season)||0,week:Number(s.week)||0,summary:String(s.summary||''),createdAt:Number(s.createdAt)||Date.now()};}
 function add(show){const v=validateShow(show);if(!v)return {ok:false,error:'invalid-show'};const list=load();const idx=list.findIndex(x=>x.id===v.id);if(idx>=0)list[idx]=v;else list.unshift(v);if(list.length>200)list.length=200;if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function list(){return load().slice();}
 function get(id){return load().find(x=>x.id===String(id))||null;}
 function clear(){save([]);return {ok:true};}
 root.RBUShowArchive={add,list,get,clear,validateShow};
})(window);