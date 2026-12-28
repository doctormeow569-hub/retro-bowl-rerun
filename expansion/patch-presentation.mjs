import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
function patchSplash(s){
 const replace=(old,value)=>{if(!s.includes(old))throw Error("Splash anchor missing: "+old);s=s.replace(old,value)};
 replace('href="taz-network.png"','href="icons/expansion-mark.svg"');
 replace('aria-label="Taz Network presents Retro Bowl Ultimate by Jaxson Bunch. Original mod by TFM"','aria-label="Retro Bowl Expansion loading"');
 replace('src="taz-network.png"','src="icons/expansion-mark.svg"');
 replace('<h2>TAZ NETWORK</h2>','');
 replace('<p class="rbu-sub">PRESENTS</p>','<p class="rbu-sub">EVERY LEVEL. EVERY ERA.</p>');
 replace('<p class="rbu-by">BY JAXSON BUNCH</p>','<p class="rbu-by">BY DRIPPZ 11</p>');
 replace('<p class="rbu-by">ORIGINAL MOD BY TFM</p>','');
 replace('<h1>RETRO BOWL ULTIMATE</h1>','<h1>RETRO BOWL EXPANSION</h1>');
 replace('<title>Retro Bowl Ultimate</title>','<title>Retro Bowl Expansion</title>');
 replace('content="RB ULTIMATE"','content="RB EXPANSION"');
 s=s.replaceAll('icons/menu-logo.png','icons/expansion-mark.svg');
 replace('</head>','<link rel="stylesheet" href="expansion-menu.css?v=galaxy2">\n</head>');
 return s;
}
function patchMenu(s){
 const replace=(old,value)=>{if(!s.includes(old))throw Error("Menu anchor missing: "+old);s=s.replace(old,value)};
 replace('>RETRO BOWL ULTIMATE</h1>','>RETRO BOWL EXPANSION</h1>');
 replace('>BY JAXSON BUNCH</p>','>BY DRIPPZ 11</p>');
 replace('>TAZ NETWORK</span>','>THE GRIDIRON</span>');
 replace('icons/menu-logo.png','icons/expansion-mark.svg');
 replace('ORIGINAL MOD<br>BY TFM','INSPIRED BY TFM<br>&amp; THEOKLAHOMAMAN');
 replace('inApp ? 214 : 191','191');
 replace('(inApp ? "" : UI.button("<b>GET THE APP</b>", { cls: "rbm-small", attrs: { "data-app": "open", style: place([22, 218, 124, 28]) } }))','UI.button("<b>DISCORD</b>", { cls: "rbm-small", attrs: { "data-app": "community", style: place([22, 218, 124, 28]) } })');
 replace("function appScreen(view) {","function appScreen(view) {\n    if (view === \"community\") {\n      const invites = [\"https://discord.gg/bRfevfuxy\",\"https://discord.gg/Yx886jf2B\",\"https://discord.gg/bPWed2eAg\",\"https://discord.gg/6ksV93CME\"];\n      return '<h1 style=\"' + UI.at(0, 10, 480) + '\">OFFICIAL EXPANSION DISCORDS</h1>' +\n        '<p style=\"' + UI.at(0, 34, 480) + '\">CHOOSE A COMMUNITY</p>' +\n        invites.map((url, i) => '<a class=\"rbc-ui-btn rbm-big\" href=\"' + url + '\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"' + UI.at(22 + (i % 2) * 224, 62 + Math.floor(i / 2) * 70, 212, 58) + '\"><b>DISCORD ' + (i + 1) + '</b><small>JOIN SERVER</small></a>').join(\"\") +\n        btn(\"BACK\", [22, 220, 90, 30], { \"data-app\": \"close\" });\n    }");
 return s;
}
function patchNotice(s,links){
 const replace=(old,value)=>{if(!s.includes(old))throw Error("Notice anchor missing: "+old);s=s.replace(old,value)};
 replace('new URL("taz-network.png"','new URL("icons/expansion-mark.svg"');
 replace('var OFFICIAL_URL = "https://rbmod.tech/retro-bowl-ultimate/";','var RELATED_SITES = '+JSON.stringify(links)+';');
 replace('UNOFFICIAL SITE. PLAY THE OFFICIAL ONE:','UNOFFICIAL SITE. OTHER FOOTBALL SITES:');
 const begin=s.indexOf('    var link = document.createElement("a");');
 const end=s.indexOf('    var close = document.createElement("button");',begin);
 if(begin<0||end<0)throw Error('Notice links anchor missing');
 s=s.slice(0,begin)+`    text.appendChild(line);
    RELATED_SITES.forEach(function(site) {
      var link = document.createElement("a");
      link.href = site.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = site.label;
      link.style.display = "block";
      text.appendChild(link);
    });
`+s.slice(end);
 return s;
}
const preferredSites=[{"label":"VITRILX","url":"https://vitrilx.github.io/"},{"label":"RBC REMAKE","url":"https://rbcremake.pages.dev/"}];
const officialFallback={"label":"OFFICIAL RETRO BOWL COLLEGE","url":"https://www.newstargames.com/retro-bowl-college"};
async function checkSite(site){
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch(site.url,{redirect:'follow',signal:AbortSignal.timeout(8000),headers:{'User-Agent':'RetroBowlExpansion-LinkCheck/1.0'}});
   const status=response.status;
   if(response.body)await response.body.cancel().catch(()=>{});
   if(response.ok||status===401||status===403||status===429)return true;
  }catch(e){console.warn('Link check:',site.label,e.message);}
 }
 return false;
}
const linkResults=await Promise.all(preferredSites.map(checkSite));
const availableSites=preferredSites.filter((site,i)=>linkResults[i]);
const noticeSites=availableSites.length?availableSites:[officialFallback];
console.log('Notice links:',noticeSites.map(site=>site.url).join(', '));
const base=process.argv[2];if(!base)throw Error('Game folder required');
for(const [path,patch] of [['index.html',patchSplash],['js/menu.js',patchMenu],['host.js',s=>patchNotice(s,noticeSites)]]){const full=join(base,path),out=patch(readFileSync(full,'utf8'));if(/\btaz\b/i.test(out)||/\btfm\b/i.test(out.replace('INSPIRED BY TFM<br>&amp; THEOKLAHOMAMAN','')))throw Error('Remaining promotional branding: '+path);writeFileSync(full,out);}
mkdirSync(join(base,'icons'),{recursive:true});writeFileSync(join(base,'icons/expansion-mark.svg'),"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\"><path fill=\"#0a1726\" stroke=\"#d8edff\" stroke-width=\"3\" d=\"M10 8H110V74L60 113 10 74Z\"/><path fill=\"#173a46\" d=\"M17 15H103V70L60 104 17 70Z\"/><path fill=\"none\" stroke=\"#8be0bd\" stroke-width=\"2\" d=\"M22 26H98M22 49H98M22 72H98M35 19V79M85 19V79\"/><path fill=\"#f6d67c\" stroke=\"#081521\" stroke-width=\"4\" d=\"M36 78C22 63 37 34 83 28 98 45 82 75 36 78Z\"/><path fill=\"none\" stroke=\"#081521\" stroke-width=\"3\" d=\"M43 70L76 36M49 51L59 61M55 45L65 55M61 39L71 49\"/><path fill=\"#d8edff\" d=\"M54 86H66V96H54Z\"/></svg>");writeFileSync(join(base,'expansion-menu.css'),"/* Original menu presentation retained; custom logo only. */\n#rbu-boot img{object-fit:contain!important;border-radius:0!important}\n#rbm .rbc-ui-btn:focus-visible{outline:2px solid #e8c86a;outline-offset:2px}\n");

writeFileSync(join(base,'expansion-menu.css'),readFileSync(join(base,'expansion-menu.css'),'utf8')+"\n/* Galaxy backdrop on home and splash only; native controls unchanged. */\n#rbc-home #rbm,#rbu-boot{background-color:#0c1029;background-image:radial-gradient(ellipse at 22% 18%,#59357670,transparent 50%),radial-gradient(ellipse at 83% 70%,#20568b70,transparent 55%),radial-gradient(circle at 12% 15%,#fff 0 1px,transparent 1.6px),radial-gradient(circle at 72% 65%,#c5d4ff 0 1px,transparent 1.8px),radial-gradient(circle at 38% 82%,#e2dbff 0 .7px,transparent 1.4px),linear-gradient(140deg,#10132e,#241a40 54%,#091930)!important;background-size:auto,auto,91px 83px,137px 119px,53px 73px,auto!important}\n#rbc-home.rbh-show-slots #rbm{background:transparent!important}\n");

const host=readFileSync(new URL('./host.html',import.meta.url),'utf8');
const art=host.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/);
if(!art)throw Error('Player artwork missing from host favicon');
const bytes=Buffer.from(art[1],'base64');
if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Invalid PNG artwork');
writeFileSync(join(base,'icons/expansion-players.png'),bytes);
for(const path of ['index.html','js/menu.js']){
 const p=join(base,path);
 let html=readFileSync(p,'utf8');
 if(path==='index.html'){
  html=html.replace('src="icons/expansion-mark.svg"','src="icons/expansion-players.png"').replace('href="icons/expansion-mark.svg"','href="icons/expansion-players.png"').replace('menuLogo.src = "icons/expansion-mark.svg"','menuLogo.src = "icons/expansion-players.png"');
 }else html=html.replace('src="icons/expansion-mark.svg"','src="icons/expansion-players.png"');
 writeFileSync(p,html);
}
const galaxyCSS="#rbc-home:not(.rbh-show-slots),#rbc-home:not(.rbh-show-slots) #rbm,#rbu-boot{background:radial-gradient(ellipse at 22% 15%,#8b42bb77,transparent 53%),radial-gradient(ellipse at 80% 75%,#2466b98c,transparent 52%),radial-gradient(circle at 19% 31%,#fff 0 1px,transparent 1.8px),radial-gradient(circle at 72% 61%,#deebff 0 1px,transparent 1.7px),radial-gradient(circle at 39% 82%,#d9bfff 0 .8px,transparent 1.5px),linear-gradient(145deg,#050817,#24113d 54%,#060d23)!important;background-size:auto,auto,73px 67px,113px 97px,47px 59px,auto!important}\n#rbm-logo,#rbu-boot img{image-rendering:pixelated!important;object-fit:contain!important}\n#rbm .rbm-note{font-size:calc(var(--rbc-ui-gp,1px)*5.8)!important;line-height:1.45!important}\n";
writeFileSync(join(base,'expansion-menu.css'),readFileSync(join(base,'expansion-menu.css'),'utf8')+'\n'+galaxyCSS);
