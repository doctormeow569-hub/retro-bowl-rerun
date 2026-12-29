/* User preferences. Stores favorite teams and recent selections locally. */
(function(root){
 'use strict';
 if(root.RBUPreferences)return;
 const FAV_KEY='rb_expansion_favorites_v1', REC_KEY='rb_expansion_recents_v1', MAX_RECENT=12;
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_pref_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(key){const s=storage();if(!s)return [];try{const v=JSON.parse(s.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch(_){return [];}}
 function save(key,list){const s=storage();if(!s)return false;try{s.setItem(key,JSON.stringify(list));return true;}catch(_){return false;}}
 function norm(v){return String(v||'').trim();}
 function addFavorite(id){id=norm(id);if(!id)return {ok:false,error:'empty-id'};const list=load(FAV_KEY);if(!list.includes(id)){list.push(id);if(!save(FAV_KEY,list))return {ok:false,error:'storage-unavailable'};}return {ok:true};}
 function removeFavorite(id){id=norm(id);const list=load(FAV_KEY).filter(x=>x!==id);if(!save(FAV_KEY,list))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function listFavorites(){return load(FAV_KEY).slice();}
 function addRecent(id){id=norm(id);if(!id)return {ok:false,error:'empty-id'};let list=load(REC_KEY).filter(x=>x!==id);list.unshift(id);list=list.slice(0,MAX_RECENT);if(!save(REC_KEY,list))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function listRecents(){return load(REC_KEY).slice();}
 function clear(){save(FAV_KEY,[]);save(REC_KEY,[]);return {ok:true};}
 root.RBUPreferences={addFavorite,removeFavorite,listFavorites,addRecent,listRecents,clear};
})(window);