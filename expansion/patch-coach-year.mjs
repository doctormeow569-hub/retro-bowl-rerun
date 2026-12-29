import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const base=process.argv[2];if(!base)throw Error('Game directory required');
const path=join(base,'js/p9a0289798ef882515d346a1879af006db8bb28842b11994b0e8d2028eeef5aef.js');
let s=readFileSync(path,'utf8');
function replace(old,value){if(s.split(old).length!==2)throw Error('Coach year patch anchor changed: '+old.slice(0,100));s=s.replace(old,value);}
replace("role: '', club: Math.floor(Math.random() * 32), go: go","role: '', year: 2026, club: Math.floor(Math.random() * 32), go: go");
replace("    h += lines(pick.side === 'nfl' ? 'COLLEGE KEEPS PLAYING BEHIND YOU AND FEEDS YOUR DRAFT.|JOBS ON BOTH SIDES OPEN UP EVERY OFFSEASON.' :\n      'THE NFL KEEPS PLAYING BEHIND YOU AND DRAFTS YOUR PLAYERS.|JOBS ON BOTH SIDES OPEN UP EVERY OFFSEASON.', 28, 184, 424, true);",`    h += '<label style="' + at(28, 180, 150, 15) + ';font-size:' + gp(8) + '">CHOOSE YEAR</label>';
    h += '<select aria-label="Choose coaching start year" data-rbu-year style="' + at(180, 177, 110, 22) + ';box-sizing:border-box;font:inherit;background:#182638;color:white;border:1px solid #ddd">' +
      [2026,...(pick.side==='college'?(root.RBUCoachRosterPreview?.years()||[]):(root.RBUNFLHistory?.years()||[]))].map(function(y){return '<option value="'+y+'"'+(pick.year===y?' selected':'')+'>'+y+(y===2026?' CURRENT':' ROSTER PREVIEW')+'</option>';}).join('')+'</select>';
    var coverage=pick.side==='nfl'?32:(root.RBUCoachRosterPreview?.count(pick.year)||0);
    h += lines(pick.year===2026?'CURRENT ROSTERS AVAILABLE':coverage+' IMPORTED TEAMS / MODERN RULES / MISSING TEAMS USE DEFAULT ROSTERS', 28, 205, 424, true);`);
replace("available(pick.side, pick.role) ? '' : 'rbc-ui-off');","available(pick.side, pick.role) && (pick.year===2026 || ((pick.side==='college'?root.RBUCoachRosterPreview?.years():root.RBUNFLHistory?.years())?.includes(pick.year))) ? '' : 'rbc-ui-off');");
replace("      page.addEventListener('click', function (e) {","      page.addEventListener('change', function(e){if(pick && e.target.matches('[data-rbu-year]')){pick.year=Number(e.target.value);render();page.querySelector('[data-rbu-year]')?.focus();}});\n      page.addEventListener('click', function (e) {");
replace("        if (act === 'go') {","        if (act === 'go') {\n          if(pick.year!==2026 && (!(pick.side==='college'?root.RBUCoachRosterPreview?.years():root.RBUNFLHistory?.years())?.includes(pick.year)))return;");
replace("if (act === 'side') { pick.side = v; if (!available(v, pick.role)) pick.role = ''; }","if (act === 'side') { pick.side = v; if(pick.year!==2026&&!(v==='college'?root.RBUCoachRosterPreview?.years():root.RBUNFLHistory?.years())?.includes(pick.year))pick.year=2026; if (!available(v, pick.role)) pick.role = ''; }");
replace("keep({slot: p.slot, side: p.side, role: p.role, club: p.club});","keep({slot: p.slot, side: p.side, role: p.role, club: p.club, year:p.year});");
replace("saved = {side: p.side, role: p.role};","saved = {side: p.side, role: p.role, year:(p.side==='college'?root.RBUCoachRosterPreview?.years():root.RBUNFLHistory?.years())?.includes(p.year)?p.year:2026};");
replace("if (v && SIDES[v.side]) saved = {side: v.side, role: ROLES[v.role] ? v.role : ''};","if (v && SIDES[v.side]) saved = {side: v.side, role: ROLES[v.role] ? v.role : '', year:Number.isInteger(v.year)&&v.year>=1998&&v.year<=2026?v.year:2026};");
replace("saved: function () { return saved ? {side: saved.side, role: saved.role} : null; }","historicalYear: function () { var p=pending();return p?(p.year||2026):saved?(saved.year||2026):2026; },\n    saved: function () { return saved ? {side: saved.side, role: saved.role,year:saved.year||2026} : null; }");
writeFileSync(path,s);
