import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const site=process.argv[2],version=process.argv[3];
const release=process.env.EXPANSION_RELEASE || '0.1';
if(!/^\d+\.\d+(?:\.\d+)?$/.test(release))throw Error('Invalid expansion release');
if(!site||!version||!/^[a-f0-9]{7,40}$/i.test(version))throw Error('Expected site folder and build SHA');
const game=join(site,'retro-bowl-ultimate/game'),gameIndex=join(game,'index.html'),hostIndex=join(site,'index.html');
let html=readFileSync(gameIndex,'utf8');
// Cache bust only local scripts/styles; preserve relative paths and save origins.
html=html.replace(/(\b(?:src|href)=")((?:js\/[^"?#]+\.js|(?:menu|host|texture-guard)\.js|expansion-menu\.css))(?:\?[^"#]*)?(")/g,(_,prefix,path,end)=>{
 const hash=createHash('sha256').update(readFileSync(join(game,path))).digest('hex').slice(0,12);
 return prefix+path+'?v='+hash+end;
});
for(const file of ['stat-commentary','exhibition-matchup','exhibition-year-ui']){
 if(!html.includes('js/expansion-'+file+'.js?v='))throw Error('Missing expansion script: '+file);
}
const marker='<p class="rbu-by">BY DRIPPZ_11</p>';
if(!html.includes(marker))throw Error('Missing release branding');
html=html.replace(marker,marker+'<p class="rbu-msg">V'+release+' · BUILD '+version.slice(0,8).toUpperCase()+'</p>');
writeFileSync(gameIndex,html);
let host=readFileSync(hostIndex,'utf8');
const target='src="retro-bowl-ultimate/game/index.html"';
if(!host.includes(target))throw Error('Missing game frame');
host=host.replace(target,'src="retro-bowl-ultimate/game/index.html?v='+version.slice(0,12)+'"');
const build='<strong data-build></strong>';
if(!host.includes(build))throw Error('Missing build marker in update notes');
host=host.replace(build,'<strong data-build>'+version.slice(0,8).toUpperCase()+'</strong>');
writeFileSync(hostIndex,host);
writeFileSync(join(site,'release.json'),JSON.stringify({version,game:'Retro Bowl Expansion',release,update:'Exhibition Game'})+'\n');
