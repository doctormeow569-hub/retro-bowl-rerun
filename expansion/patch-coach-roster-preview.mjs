import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const base=process.argv[2];if(!base)throw Error('Game directory required');
const file=join(base,'js/pe0e54eff250a5d42da8022798f1ddd9adffde582fcc2f844d3fb23cce2d2032d.js');
let s=readFileSync(file,'utf8');
function replace(a,b){if(s.split(a).length!==2)throw Error('Coach roster patch anchor changed: '+a);s=s.replace(a,b);}
replace('    var roster=openingRoster(master,team,year,Number(year)===1);', '    var historic=root.RBUCoachRosterPreview?.rosterFor(master,team,year);\n    var roster=historic?historicalCoachOpening(team,year,historic):openingRoster(master,team,year,Number(year)===1);');
replace('  root.rb_dynasty_generate_roster=function(master,team,year) {',`  function historicalCoachOpening(team,year,players){
    if(players.length!==baseSlots.length||players.some(function(p,i){return p.pos!==baseSlots[i];}))throw Error('Historical coach roster geometry mismatch');
    return players.map(function(source){
      var p=rb_dynasty_make_player(team,source.pos,source.stars,0,year,source.name);
      root.RBUCoachRosterPreview.apply(p,source);
      p.nil=rb_nil_market_value_for_player(p);
      // No invented prior season statistics for historical imports.
      return p;
    });
  }
  root.rb_dynasty_generate_roster=function(master,team,year) {`);
writeFileSync(file,s);
