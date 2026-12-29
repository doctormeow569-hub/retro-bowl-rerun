/* Practice settings foundation. Stores practice preferences. */
(function(root){
 'use strict';
 if(root.RBUPracticeSettings)return;
 const KEY='rb_expansion_practice_settings_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_practice_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return {};try{const v=JSON.parse(s.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(_){return {};}}
 function save(data){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(data));return true;}catch(_){return false;}}
 function validateSettings(s){if(!s||typeof s!=='object')return null;return {down:Number(s.down)||1,distance:Number(s.distance)||10,ballPosition:Number(s.ballPosition)||50,hash:String(s.hash||'middle'),quarter:Number(s.quarter)||1,timeouts:Number(s.timeouts)||3,unlimitedStamina:!!s.unlimitedStamina,injuriesEnabled:!!s.injuriesEnabled,penaltiesEnabled:!!s.penaltiesEnabled};}
 function get(){return validateSettings(load())||{down:1,distance:10,ballPosition:50,hash:'middle',quarter:1,timeouts:3,unlimitedStamina:true,injuriesEnabled:false,penaltiesEnabled:false};}
 function set(settings){const v=validateSettings(settings);if(!v)return {ok:false,error:'invalid-settings'};if(!save(v))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function clear(){save({});return {ok:true};}
 root.RBUPracticeSettings={get,set,clear,validateSettings};
})(window);