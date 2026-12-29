/* Asset registry foundation. Tracks asset metadata and verification status. */
(function(root){
 'use strict';
 if(root.RBUAssetRegistry)return;
 const KEY='rb_expansion_asset_registry_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_asset_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return [];try{const v=JSON.parse(s.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(_){return [];}}
 function save(list){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(list));return true;}catch(_){return false;}}
 function validateAsset(a){if(!a||typeof a!=='object')return null;if(!a.id||!a.type)return null;return {id:String(a.id),type:String(a.type),name:String(a.name||a.id),status:String(a.status||'placeholder'),verified:!!a.verified,notes:String(a.notes||'')};}
 function add(asset){const v=validateAsset(asset);if(!v)return {ok:false,error:'invalid-asset'};const list=load();const idx=list.findIndex(x=>x.id===v.id);if(idx>=0)list[idx]=v;else list.unshift(v);if(list.length>500)list.length=500;if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function list(){return load().slice();}
 function get(id){return load().find(x=>x.id===String(id))||null;}
 function clear(){save([]);return {ok:true};}
 root.RBUAssetRegistry={add,list,get,clear,validateAsset};
})(window);