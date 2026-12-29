/* Multiplayer settings foundation. Stores local multiplayer preferences. */
(function(root){
 'use strict';
 if(root.RBUMultiplayerSettings)return;
 const KEY='rb_expansion_multiplayer_settings_v1';
 function storage(){try{const s=root.localStorage;if(s){const k='__rbe_mp_probe';s.setItem(k,'1');s.removeItem(k);return s;}}catch(_){}return null;}
 function load(){const s=storage();if(!s)return {};try{const v=JSON.parse(s.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(_){return {};}}
 function save(data){const s=storage();if(!s)return false;try{s.setItem(KEY,JSON.stringify(data));return true;}catch(_){return false;}}
 function validateSettings(s){if(!s||typeof s!=='object')return null;return {player1Control:String(s.player1Control||'keyboard'),player2Control:String(s.player2Control||'keyboard'),quarterLength:Number(s.quarterLength)||5,difficulty:String(s.difficulty||'normal'),soundEnabled:!!s.soundEnabled};}
 function get(){return validateSettings(load())||{player1Control:'keyboard',player2Control:'keyboard',quarterLength:5,difficulty:'normal',soundEnabled:true};}
 function set(settings){const v=validateSettings(settings);if(!v)return {ok:false,error:'invalid-settings'};if(!save(v))return {ok:false,error:'storage-unavailable'};return {ok:true};}
 function clear(){save({});return {ok:true};}
 root.RBUMultiplayerSettings={get,set,clear,validateSettings};
})(window);