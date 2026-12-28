import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const base=process.argv[2];if(!base)throw Error('Game directory required');
function patch(file,edits){const path=join(base,'js',file+'.js');let s=readFileSync(path,'utf8');for(const [a,b] of edits){if(s.split(a).length!==2)throw Error('Historical patch anchor changed: '+a.slice(0,90));s=s.replace(a,b);}writeFileSync(path,s);}
patch('pe0e54eff250a5d42da8022798f1ddd9adffde582fcc2f844d3fb23cce2d2032d',[
 ["    var even=!lineup&&!!(root.RBC27H2HGameplay&&root.RBC27H2HGameplay.evenTeams);","    var historical=!lineup&&root.RBUHistoricalExhibition?.entry(team,list);\n    var historicalKey=historical?.key||0;\n    var even=!lineup&&!!(root.RBC27H2HGameplay&&root.RBC27H2HGameplay.evenTeams);"],
 ["      !!Number(ds_map_find_value(first,'rb_h2h_even_roster'))===even)return;","      !!Number(ds_map_find_value(first,'rb_h2h_even_roster'))===even&&\n      (Number(ds_map_find_value(first,'rb_expansion_historical_key'))||0)===historicalKey)return;"],
 ["    var cached=lineup||exhibitionRoster(master||inst,team);","    var cached=lineup||historical||exhibitionRoster(master||inst,team);"],
 ["      ds_map_set(native,'age',p.age);ds_map_set(native,'skin',clamp(p.skin,0,2));\n      ds_map_set(native,'face_x',Number(p.face_x)||0);ds_map_set(native,'face_y',Number(p.face_y)||0);","      ds_map_set(native,'age',p.age);\n      if(!historical){ds_map_set(native,'skin',clamp(p.skin,0,2));ds_map_set(native,'face_x',Number(p.face_x)||0);ds_map_set(native,'face_y',Number(p.face_y)||0);}"],
 ["      ds_map_set(native,'rb_h2h_even_roster',even?1:0);","      ds_map_set(native,'rb_h2h_even_roster',even?1:0);\n      ds_map_set(native,'rb_expansion_historical_key',historicalKey);"]
]);
patch('p07af9e07400ad52ea81b5c0255052cfc7fc3543e63ecc153c5e2d85898be5d15',[
 ["      var key = uidA + \":\" + uidH;","      var key = uidA + \":\" + uidH + \":\" + (root.RBUHistoricalExhibition?.signature()||'0:0');"]
]);
