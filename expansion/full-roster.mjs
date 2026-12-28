// Full roster model; standalone until connected to the game engine.
export const YEARS=Object.freeze(Array.from({length:29},(_,i)=>2026-i));
export const OFFENSE=Object.freeze(['QB','RB','WR','WR','WR','TE','LT','LG','C','RG','RT']);
export const DEFENSE=Object.freeze(['DE','DT','DT','DE','LB','LB','LB','CB','CB','S','S']);
export function buildDepthChart(players){
 if(!Array.isArray(players))throw Error('Expected roster');
 const ids=new Set();
 for(const p of players){if(!p.id||ids.has(p.id)||!p.position)throw Error('Missing or duplicate player identity');ids.add(p.id);}
 const used=new Set();
 const aliases={LT:['LT','OT','T','OL'],RT:['RT','OT','T','OL'],LG:['LG','OG','G','OL'],RG:['RG','OG','G','OL'],C:['C','OL'],DE:['DE','EDGE','DL'],DT:['DT','NT','DL'],LB:['LB','ILB','OLB','MLB'],CB:['CB','DB'],S:['S','FS','SS','DB'],RB:['RB','HB','FB']};
 const pick=slot=>{
 const eligible=players.filter(p=>!used.has(p.id)&&p.available!==false&&(aliases[slot]||[slot]).includes(p.position));
 eligible.sort((a,b)=>(a.depthRank??999)-(b.depthRank??999)||(b.rating??0)-(a.rating??0));
 const p=eligible[0];if(p)used.add(p.id);
 return {slot,playerId:p?.id??null};
 };
 const offense=OFFENSE.map(pick),defense=DEFENSE.map(pick),specialTeams=['K','P','LS'].map(pick);
 return {offense,defense,specialTeams,bench:players.filter(p=>!used.has(p.id)).map(p=>({...p,displayState:'bench',muted:true})),complete:[...offense,...defense].every(s=>s.playerId!==null)};
}
