import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const release=process.env.EXPANSION_RELEASE || '0.1';
if(!/^\d+\.\d+(?:\.\d+)?$/.test(release))throw Error('Invalid expansion release');
const base=process.argv[2];if(!base)throw Error('Game folder required');
const p=join(base,'js/p329993fb1ce421f00434744ed2381676a36778cd404391f3b210a54ed88d538b.js');
let s=readFileSync(p,'utf8');
function replace(a,b){if(s.split(a).length!==2)throw Error('Credits anchor missing: '+a);s=s.replace(a,b);}
replace('["CREATOR", ["JAXSON BUNCH"]],','["RERUN", ["DOCTOR MEOW"]],\n    ["BASED ON EXPANSION BY", ["DRIPPZ_11"]],\n    ["INSPIRED BY", ["TFM", "THEOKLAHOMAMAN"]],');
replace('const tickerCredits = "Retro Bowl Ultimate by Jaxson Bunch - Original Ultimate by TFM";','const tickerCredits = "DOCTOR MEOW RETRO BOWL RERUN";');
replace('window.RBC27Ultimate?.enabled("brand") ? esc(window.RBC27Ultimate.title.toUpperCase()) : "RBC 27"',JSON.stringify('DOCTOR MEOW RETRO BOWL RERUN V'+release));
replace('const GITHUB_URL = "https://github.com/jaxsonbunch/retro-bowl-modded";','const GITHUB_URL = "https://github.com/drippz11/retro-bowl-expansion";');
replace('const DISCORD_URL = "https://discord.gg/yh7SQ77Snf";','const DISCORD_URL = "https://discord.gg/bRfevfuxy";');
replace('return preview?.enabled("brand") ? text.replace(/^Retro Bowl College 27\\b/, preview.title) : text;', 'return text;');
writeFileSync(p,s);
// Preserve upstream attribution separately from expansion credit.
writeFileSync(join(base,'upstream-credits.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Original game and upstream credits</title><body><h1>Original game and upstream credits</h1><p>Retro Bowl College is by New Star Games. The upstream Retro Bowl Ultimate mod is maintained by Jaxson Bunch, based on the original mod by TFM. Retro Bowl Rerun by Doctor Meow is based on Retro Bowl Expansion by Drippz 11, an unofficial modification, not the original game.</p><p>For the complete upstream contributor list, see the <a href="https://github.com/jaxsonbunch/retro-bowl-modded">original source repository</a> and its Credits page.</p></body></html>`);
