import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const base=process.argv[2];if(!base)throw Error('Game directory required');
const path=join(base,'js/commentary.js');let s=readFileSync(path,'utf8');
function replace(a,b){if(s.split(a).length!==2)throw Error('Commentary anchor changed: '+a.slice(0,100));s=s.replace(a,b);}
replace('var QUIET={heresthrow:.35,letsfly:.35,fires:.35,handsoff:.3,upmiddle:.3,givesback:.3,brought:.2,hit:.2,down:.2,wrapped:.2,dragged:.2,herekick:.2};','var QUIET={heresthrow:.04,letsfly:.04,fires:.04,handsoff:.04,upmiddle:.05,givesback:.05,brought:.08,hit:.08,down:.08,wrapped:.08,dragged:.08,herekick:.03};');
replace('S.snapAt>800','S.snapAt>450');replace('Math.random()<0.7) say(pick(\'backtothrow\',\'deep\'),1)','Math.random()<0.95) say(pick(\'backtothrow\',\'deep\'),1)');
replace('if(dn===2&&Math.random()<0.55)','if(dn===2&&Math.random()<0.90)');replace('if(dn===3&&Math.random()<0.7)','if(dn===3&&Math.random()<0.95)');
replace('now-S.lineupAt<2500||now-(S.spokeAt||0)<2500||now-(S.filledAt||-1e9)<22000||S.fillRoll>0.6','now-S.lineupAt<1600||now-(S.spokeAt||0)<1600||now-(S.filledAt||-1e9)<11000||S.fillRoll>0.85');
replace('var loud=hype(keys);','root.RBUStatCommentary?.interrupt();\n  var loud=hype(keys);');
replace('function stop(){\n  var c=S.cur;','function stop(){\n  root.RBUStatCommentary?.interrupt();\n  var c=S.cur;');
replace('setInterval(function(){ try{ watch(); }catch(e){ S.err=\'watch \'+(e&&e.stack||e); } },60);','setInterval(function(){ try{ watch(); root.RBUStatCommentary?.observe(match(),ball(),S,enabled()); }catch(e){ S.err=\'watch \'+(e&&e.stack||e); } },60);');
replace("var chance=0.12, m=match();","var chance=0.12, m=match(); if(m&&m.gmlteam_score&&Math.abs(num(m.gmlteam_score[0])-num(m.gmlteam_score[1]))>=28)return false;");
// Capture independently of commentary sound settings, for presentation as well.
replace('  if(!enabled()){ if(S.cur) stop();',"  var observedBall=ball(); if(observedBall) root.RBUStatCommentary?.nativeEvent?.(m,observedBall,num(observedBall.gmlstate),S.state,carrier(observedBall),S);\n  if(!enabled()){ if(S.cur) stop();");
replace("if(!enabled()) return;\n  var a=ctx();","var __rbeCommentaryAudioOn=enabled();\n  if(root.RBUStatCommentary?.nativeCall?.(keys,match(),ball(),carrier(ball()),S,stop,pri,__rbeCommentaryAudioOn)&&__rbeCommentaryAudioOn)return;\n  if(!enabled())return;\n  var a=ctx();");
// Avoid legacy prerecorded introductions that assume a Friday kickoff.
replace("say(['welcome','setkick'],2);","say('setkick',2);");
replace("function has(k){ return CLIPS.has(k); }","function has(k){ return k!=='fridaynight' && k!=='welcome' && CLIPS.has(k); }");
writeFileSync(path,s);

