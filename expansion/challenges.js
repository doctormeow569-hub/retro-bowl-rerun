/* Challenges foundation. Stores challenge records and completions. */
(function(root){
 'use strict';
 if(root.RBUChallenges)return;
 const KEY='rb_expansion_challenges_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_ch_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return [];try{const v=JSON.parse(s.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(_){return [];}}
 function save(list){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(list));return true;}catch(_){return false;}}
 function validateChallenge(c){if(!c||typeof c!=='object')return null;if(!c.id||!c.title)return null;return {id:String(c.id),title:String(c.title),description:String(c.description||''),type:String(c.type||'generic'),difficulty:String(c.difficulty||'normal'),status:String(c.status||'available'),progress:Number(c.progress)||0,completedAt:(c.completedAt==null?null:Number(c.completedAt))};}
 function add(challenge){const v=validateChallenge(challenge);if(!v)return {ok:false,error:'invalid-challenge'};const list=load();const idx=list.findIndex(x=>x.id===v.id);if(idx>=0)list[idx]=v;else list.unshift(v);if(list.length>300)list.length=300;if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function list(){return load().slice();}
 function get(id){return load().find(x=>x.id===String(id))||null;}
 function complete(id){const list=load();const idx=list.findIndex(x=>x.id===String(id));if(idx<0)return {ok:false,error:'not-found'};list[idx].status='completed';list[idx].progress=100;list[idx].completedAt=Date.now();if(!save(list))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function clear(){save([]);return {ok:true};}
 root.RBUChallenges={add,list,get,complete,clear,validateChallenge};
})(window);