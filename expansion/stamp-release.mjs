import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const site=process.argv[2],version=process.argv[3];
if(!site||!version||!/^[a-f0-9]{7,40}$/i.test(version))throw Error('Expected site folder and build SHA');
const game=join(site,'retro-bowl-ultimate/game'),gameIndex=join(game,'index.html'),hostIndex=join(site,'index.html');
let html=readFileSync(gameIndex,'utf8');
// Cache bust only local scripts/styles; preserve relative paths and save origins.
html=html.replace(/(\b(?:src|href)=")((?:js\/[^"?#]+\.js|(?:menu|host|texture-guard)\.js|expansion-menu\.css))(?:\?[^"#]*)?(")/g,(_,prefix,path,end)=>{
 const hash=createHash('sha256').update(readFileSync(join(game,path))).digest('hex').slice(0,12);
 return prefix+path+'?v='+hash+end;
});
if(!html.includes('expansion-stat-commentary.js?v='))throw Error('Expansion scripts absent');
const marker='<p class="rbu-by">BY DRIPPZ_11</p>';
if(!html.includes(marker))throw Error('Missing release branding');
html=html.replace(marker,marker+'<p class="rbu-msg">BUILD '+version.slice(0,8).toUpperCase()+'</p>');
writeFileSync(gameIndex,html);
let host=readFileSync(hostIndex,'utf8');
const target='src="retro-bowl-ultimate/game/index.html"';
if(!host.includes(target))throw Error('Missing game frame');
host=host.replace(target,'src="retro-bowl-ultimate/game/index.html?v='+version.slice(0,12)+'"');
writeFileSync(hostIndex,host);
writeFileSync(join(site,'release.json'),JSON.stringify({version,game:'Drippz’s Retro Bowl Ultimate'})+'\n');
