/* Program prestige foundation. Stores and adjusts team prestige values. */
(function(root){
 'use strict';
 if(root.RBUProgramPrestige)return;
 const KEY='rb_expansion_program_prestige_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_prestige_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return {};try{const v=JSON.parse(s.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(_){return {};}}
 function save(data){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(data));return true;}catch(_){return false;}}
 function clamp(v){const n=Number(v);if(!Number.isFinite(n))return 50;return Math.max(0,Math.min(100,Math.round(n)));}
 function get(id){const d=load();const v=d[String(id)];return Number.isFinite(v)?v:50;}
 function set(id,value){const d=load();d[String(id)]=clamp(value);return save(d)?{ok:true,value:d[String(id)]}:{ok:false,error:'storage-unavailable'};}
 function adjust(id,delta){const d=load();const cur=Number.isFinite(d[String(id)])?d[String(id)]:50;d[String(id)]=clamp(cur+Number(delta||0));return save(d)?{ok:true,value:d[String(id)]}:{ok:false,error:'storage-unavailable'};}
 function list(){const d=load();return Object.keys(d).map(k=>({id:k,value:d[k]}));}
 function clear(){save({});return {ok:true};}
 root.RBUProgramPrestige={get,set,adjust,list,clear};
})(window);