import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
function patchSplash(s){
 const replace=(old,value)=>{if(!s.includes(old))throw Error("Splash anchor missing: "+old);s=s.replace(old,value)};
 replace('href="taz-network.png"','href="icons/expansion-mark.svg"');
 replace('aria-label="Taz Network presents Retro Bowl Ultimate by Jaxson Bunch. Original mod by TFM"','aria-label="Retro Bowl Ultimate Expansion loading"');
 replace('src="taz-network.png"','src="icons/expansion-mark.svg"');
 replace('<h2>TAZ NETWORK</h2>','<h2>FOOTBALL UNIVERSE</h2>');
 replace('<p class="rbu-sub">PRESENTS</p>','<p class="rbu-sub">EVERY LEVEL. EVERY ERA.</p>');
 replace('<p class="rbu-by">BY JAXSON BUNCH</p>','<p class="rbu-by">EXPANSION BY DRIPPZ 11</p>');
 replace('<p class="rbu-by">ORIGINAL MOD BY TFM</p>','');
 s=s.replaceAll('icons/menu-logo.png','icons/expansion-mark.svg');
 replace('</head>','<link rel="stylesheet" href="expansion-menu.css">\n</head>');
 return s;
}
function patchMenu(s){
 const replace=(old,value)=>{if(!s.includes(old))throw Error("Menu anchor missing: "+old);s=s.replace(old,value)};
 replace('>BY JAXSON BUNCH</p>','>EXPANSION BY DRIPPZ 11</p>');
 replace('>TAZ NETWORK</span>','>THE GRIDIRON</span>');
 replace('icons/menu-logo.png','icons/expansion-mark.svg');
 replace('ORIGINAL MOD<br>BY TFM','EVERY LEVEL.<br>EVERY ERA.');
 replace('inApp ? 214 : 191','191');
 replace('(inApp ? "" : UI.button("<b>GET THE APP</b>", { cls: "rbm-small", attrs: { "data-app": "open", style: place([22, 218, 124, 28]) } }))','UI.button("<b>DISCORD</b>", { cls: "rbm-small", attrs: { "data-app": "community", style: place([22, 218, 124, 28]) } })');
 replace("function appScreen(view) {","function appScreen(view) {\n    if (view === \"community\") {\n      const invites = [\"https://discord.gg/bRfevfuxy\",\"https://discord.gg/Yx886jf2B\",\"https://discord.gg/bPWed2eAg\",\"https://discord.gg/6ksV93CME\"];\n      return '<h1 style=\"' + UI.at(0, 10, 480) + '\">OFFICIAL EXPANSION DISCORDS</h1>' +\n        '<p style=\"' + UI.at(0, 34, 480) + '\">CHOOSE A COMMUNITY</p>' +\n        invites.map((url, i) => '<a class=\"rbc-ui-btn rbm-big\" href=\"' + url + '\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"' + UI.at(22 + (i % 2) * 224, 62 + Math.floor(i / 2) * 70, 212, 58) + '\"><b>DISCORD ' + (i + 1) + '</b><small>JOIN SERVER</small></a>').join(\"\") +\n        btn(\"BACK\", [22, 220, 90, 30], { \"data-app\": \"close\" });\n    }");
 return s;
}
function patchNotice(s){if(!s.includes('new URL("taz-network.png"'))throw Error('Notice anchor missing');return s.replace('new URL("taz-network.png"','new URL("icons/expansion-mark.svg"');}
const base=process.argv[2];if(!base)throw Error('Game folder required');
for(const [path,patch] of [['index.html',patchSplash],['js/menu.js',patchMenu],['host.js',patchNotice]]){const full=join(base,path),out=patch(readFileSync(full,'utf8'));if(/\b(?:taz|tfm)\b/i.test(out))throw Error('Remaining promotional branding: '+path);writeFileSync(full,out);}
mkdirSync(join(base,'icons'),{recursive:true});writeFileSync(join(base,'icons/expansion-mark.svg'),"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\"><path fill=\"#0a1726\" stroke=\"#d8edff\" stroke-width=\"3\" d=\"M10 8H110V74L60 113 10 74Z\"/><path fill=\"#173a46\" d=\"M17 15H103V70L60 104 17 70Z\"/><path fill=\"none\" stroke=\"#8be0bd\" stroke-width=\"2\" d=\"M22 26H98M22 49H98M22 72H98M35 19V79M85 19V79\"/><path fill=\"#f6d67c\" stroke=\"#081521\" stroke-width=\"4\" d=\"M36 78C22 63 37 34 83 28 98 45 82 75 36 78Z\"/><path fill=\"none\" stroke=\"#081521\" stroke-width=\"3\" d=\"M43 70L76 36M49 51L59 61M55 45L65 55M61 39L71 49\"/><path fill=\"#d8edff\" d=\"M54 86H66V96H54Z\"/></svg>");writeFileSync(join(base,'expansion-menu.css'),"/* Expansion presentation only: preserve original UI coordinates and click handlers. */\n#rbu-boot{background:radial-gradient(ellipse at 50% 30%,#214b50 0%,#102535 48%,#08111e 100%)!important}\n#rbu-boot img{object-fit:contain!important;border-radius:0!important}\n#rbu-boot .rbu-by,#rbu-boot .rbu-sub{color:#91d9c4!important}\n#rbu-boot .rbu-bar i{background:#91d9c4!important}\n#rbc-home #rbm{background:radial-gradient(ellipse at 12% 10%,#21464d,#111f2e 48%,#0a1422 100%);color:#eef6ff}\n#rbc-home.rbh-show-slots #rbm{background:transparent}\n#rbm h1{color:#eef6ff;text-shadow:0 2px 0 #02070d;letter-spacing:.045em}\n#rbm p{color:#9bd9c9!important}\n#rbm .rbc-ui-frame{border-color:#355766!important;background:linear-gradient(155deg,#203e48,#102333)!important;box-shadow:inset 0 0 0 1px #42606c!important;border-radius:5px}\n#rbm .rbc-ui-ft span{color:#b8e9da!important;background:#162f3c!important}\n#rbm .rbc-ui-btn{border:1px solid #4b6478!important;border-radius:5px;background:linear-gradient(160deg,#273f55,#16283c)!important;color:#eef6ff!important;box-shadow:0 3px 0 #070f1b!important;transition:filter .12s,border-color .12s}\n#rbm .rbc-ui-btn[data-row=\"1\"]{background:linear-gradient(145deg,#265c50,#143c3c)!important;border-color:#72b6a3!important}\n#rbm .rbc-ui-btn[data-row=\"2\"]{background:linear-gradient(145deg,#344e74,#1e2e4b)!important;border-color:#7d98c2!important}\n#rbm .rbc-ui-btn small{color:#bbd5e1!important}\n#rbm .rbc-ui-btn:not(.rbc-ui-off):hover{filter:brightness(1.23);border-color:#c3eadf!important}\n#rbm .rbc-ui-btn:focus-visible{outline:2px solid #f6d67c;outline-offset:2px}\n#rbm-logo{filter:drop-shadow(0 3px 5px #0009)}\n@media(prefers-reduced-motion:reduce){#rbm .rbc-ui-btn{transition:none}}\n");

const fieldTheme="/* RBC Remake-inspired football presentation; independently styled. */\n#rbu-boot .rbu-sub{box-sizing:border-box;width:100vw;padding:1.8vmin 2vw;background:repeating-linear-gradient(90deg,transparent 0,transparent calc(8% - 1px),#d8f4d47d calc(8% - 1px),#d8f4d47d 8%),linear-gradient(180deg,#2a7b44,#215c38);border-block:2px solid #a7d8a4;color:#f2fff5!important;text-shadow:0 2px #123b24}\n#rbc-home #rbm .rbc-ui-btn[data-row=\"1\"]{background:repeating-linear-gradient(90deg,transparent 0,transparent calc(20% - 1px),#a4e1c023 calc(20% - 1px),#a4e1c023 20%),linear-gradient(145deg,#2c6b49,#174338)!important}\n#rbm .rbm-big b{letter-spacing:.025em;text-shadow:0 2px #081723}\n#rbm .rbm-big small{max-width:95%;white-space:normal;text-align:center;line-height:1.4}\n#rbm .rbc-ui-btn[data-app=\"community\"]{background:linear-gradient(135deg,#4d58a5,#303b75)!important;border-color:#9ba8e8!important}\n";
writeFileSync(join(base,'expansion-menu.css'),readFileSync(join(base,'expansion-menu.css'),'utf8')+'\n'+fieldTheme);
