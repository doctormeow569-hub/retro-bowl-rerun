/* Television schedule foundation. Stores scheduled shows per season/week. */
(function(root){
 'use strict';
 if(root.RBUTelevisionSchedule)return;
 const KEY='rb_expansion_tv_schedule_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_tv_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return {};try{const v=JSON.parse(s.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(_){return {};}}
 function save(data){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(data));return true;}catch(_){return false;}}
 function key(season,week){return String(season)+'_'+String(week);}
 function validateShow(s){if(!s||typeof s!=='object')return null;if(!s.id||!s.type)return null;return {id:String(s.id),type:String(s.type),title:String(s.title||s.type),day:String(s.day||''),status:String(s.status||'scheduled')};}
 function setShows(season,week,shows){const d=load();const k=key(season,week);const list=[];for(const s of (shows||[])){const v=validateShow(s);if(v)list.push(v);}d[k]=list;return save(d)?{ok:true,count:list.length}:{ok:false,error:'storage-unavailable'};}
 function getShows(season,week){const d=load();return (d[key(season,week)]||[]).slice();}
 function clear(){save({});return {ok:true};}
 root.RBUTelevisionSchedule={setShows,getShows,clear,validateShow};
})(window);