import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const base=process.argv[2];if(!base)throw Error('Game directory required');
const path=join(base,'js/pdc8d152e984f876c2244089c26c62ee91ab90c091928a7b68ec3bf76bda0e9ae.js');
let s=readFileSync(path,'utf8');
const anchor='  var ROWS = [';
if(s.split(anchor).length!==2)throw Error('Settings row anchor changed');
s=s.replace(anchor,anchor+'\n    {slot: "BroadcastPackage", name: "BROADCAST", value: function () { return "SETUP"; }, click: function () { root.RBUBroadcastSettings?.open(); }, x: LEFT_X, y: DAY_Y[4], when: function () { return !!root.RBUBroadcastSettings; }},');
writeFileSync(path,s);
