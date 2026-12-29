/* CFP rankings foundation. Stores ranking entries per season and week. */
(function(root){
 'use strict';
 if(root.RBUCFPRankings)return;
 const KEY='rb_expansion_cfp_rankings_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_cfp_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return {};try{const v=JSON.parse(s.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(_){return {};}}
 function save(data){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(data));return true;}catch(_){return false;}}
 function seasonKey(season,week){return String(season)+'_'+String(week);}
 function validateEntry(e){if(!e||typeof e!=='object')return null;if(!e.teamId)return null;const rank=Number(e.rank);if(!Number.isInteger(rank)||rank<1)return null;return {teamId:String(e.teamId),rank:rank,record:String(e.record||''),prevRank:(e.prevRank==null?null:Number(e.prevRank)),movement:String(e.movement||'same')};}
 function set(season,week,entries){const d=load();const key=seasonKey(season,week);const list=[];for(const e of (entries||[])){const v=validateEntry(e);if(v)list.push(v);}d[key]=list;return save(d)?{ok:true,count:list.length}:{ok:false,error:'storage-unavailable'};}
 function get(season,week){const d=load();return (d[seasonKey(season,week)]||[]).slice();}
 function clear(){save({});return {ok:true};}
 root.RBUCFPRankings={set,get,clear,validateEntry};
})(window);