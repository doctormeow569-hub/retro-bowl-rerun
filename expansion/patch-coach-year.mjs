import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const base=process.argv[2];if(!base)throw Error('Game directory required');
const path=join(base,'js/p9a0289798ef882515d346a1879af006db8bb28842b11994b0e8d2028eeef5aef.js');
let s=readFileSync(path,'utf8');
function replace(old,value){if(s.split(old).length!==2)throw Error('Coach year patch anchor changed: '+old.slice(0,100));s=s.replace(old,value);}
replace("role: '', club: Math.floor(Math.random() * 32), go: go","role: '', year: 2026, club: Math.floor(Math.random() * 32), go: go");
replace("    h += lines(pick.side === 'nfl' ? 'COLLEGE KEEPS PLAYING BEHIND YOU AND FEEDS YOUR DRAFT.|JOBS ON BOTH SIDES OPEN UP EVERY OFFSEASON.' :\n      'THE NFL KEEPS PLAYING BEHIND YOU AND DRAFTS YOUR PLAYERS.|JOBS ON BOTH SIDES OPEN UP EVERY OFFSEASON.', 28, 184, 424, true);",`    h += '<label style="' + at(28, 180, 150, 15) + ';font-size:' + gp(8) + '">CHOOSE YEAR</label>';
    h += '<select aria-label="Choose coaching start year" data-rbu-year style="' + at(180, 177, 110, 22) + ';box-sizing:border-box;font:inherit;background:#182638;color:white;border:1px solid #ddd">' +
      Array.from({length:29},function(_,i){var y=2026-i;return '<option value="'+y+'"'+(pick.year===y?' selected':'')+'>'+y+'</option>';}).join('')+'</select>';
    var era=root.RBUCoachEras?.profile(pick.year);
    h += lines(pick.year===2026?'CURRENT ROSTERS AVAILABLE':pick.side==='nfl'?'HISTORICAL NFL DATA NOT READY':(era?.postseason||'HISTORICAL')+' / '+(era?.nilEra?'NIL ERA':'PRE-NIL')+' / DATA NOT READY', 28, 205, 424, true);`);
replace("available(pick.side, pick.role) ? '' : 'rbc-ui-off');","available(pick.side, pick.role) && pick.year===2026 ? '' : 'rbc-ui-off');");
replace("      page.addEventListener('click', function (e) {","      page.addEventListener('change', function(e){if(pick && e.target.matches('[data-rbu-year]')){pick.year=Number(e.target.value);render();page.querySelector('[data-rbu-year]')?.focus();}});\n      page.addEventListener('click', function (e) {");
replace("        if (act === 'go') {","        if (act === 'go') {\n          if(pick.year!==2026)return;");
writeFileSync(path,s);
