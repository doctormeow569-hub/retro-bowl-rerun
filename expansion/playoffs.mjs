// Pure seeded tournament engine; native game integration pending.
export const PLAYOFF_DIVISIONS = Object.freeze(["fbs","fcs","d2","d3","juco"]);
export function createBracket(seeds,size){
 if(![24,32,40,64].includes(size)||!Array.isArray(seeds)||seeds.length!==size||seeds.some(x=>typeof x!=="string"||!x.trim())||new Set(seeds).size!==size) throw new RangeError("Invalid tournament field");
 let slots=2;while(slots<size)slots*=2;
 let order=[1,2];while(order.length<slots){const n=order.length*2+1;order=order.flatMap(x=>[x,n-x]);}
 const entries=order.map(x=>seeds[x-1]??null);
 const games=Array.from({length:slots/2},(_,i)=>({id:i+1,a:entries[2*i],b:entries[2*i+1],winner:entries[2*i]===null?entries[2*i+1]:entries[2*i+1]===null?entries[2*i]:null}));
 return {size,round:1,games,champion:null};
}

export function recordWinner(bracket,id,winner){
 const game=bracket.games.find(g=>g.id===id);
 if(bracket.champion||!game||game.winner!==null||(winner!==game.a&&winner!==game.b)||!winner)throw new Error("Invalid result");
 return {...bracket,games:bracket.games.map(g=>g.id===id?{...g,winner}:g)};
}

export function nextRound(bracket){
 if(bracket.champion||!bracket.games.every(g=>g.winner!==null))throw new Error("Round not ready");
 if(bracket.games.length===1)return {...bracket,champion:bracket.games[0].winner};
 return {...bracket,round:bracket.round+1,games:Array.from({length:bracket.games.length/2},(_,i)=>({id:i+1,a:bracket.games[2*i].winner,b:bracket.games[2*i+1].winner,winner:null}))};
}
