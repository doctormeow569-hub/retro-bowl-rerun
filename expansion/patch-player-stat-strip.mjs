import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const base=process.argv[2];if(!base)throw Error('Game directory required');
const p=join(base,'js/p797e7dd6b3258113143cb5c05b855c3a5586fbffad568d4c4b0789d99ab3fc98.js');
let s=readFileSync(p,'utf8');
const a="  var stats=RBDefense.formatHudStats(player.gmlpmap);";
if(s.split(a).length!==2)throw Error('Native stat HUD anchor changed');
s=s.replace(a,a+"\n  if(typeof window!=='undefined' && window.RBUPlayerStats?.capture(controller,player,name,stats,!!cpuSide))return;");
writeFileSync(p,s);
