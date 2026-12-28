// Historical class import contract; no historical player database bundled yet.
export function validateClass(pack){
 if(!pack||!["recruiting","draft"].includes(pack.kind)||!Number.isInteger(pack.year)||pack.year<1998||!["historical","generated","mixed"].includes(pack.coverage)||!Array.isArray(pack.players))throw Error("Invalid class pack");
 const ids=new Set();
 for(const p of pack.players){
 if(!p||typeof p.id!=="string"||!p.id.trim()||ids.has(p.id)||typeof p.name!=="string"||!p.name.trim()||typeof p.position!=="string"||p.classYear!==pack.year||!["historical","generated"].includes(p.origin))throw Error("Invalid player or duplicate ID");
 if(p.origin==="historical"&&(!p.source||typeof p.source!=="string"||!p.source.startsWith("https://")))throw Error("Historical player needs a source");
 if(pack.coverage!=="mixed"&&pack.coverage!==p.origin)throw Error("Coverage mismatch");
 if(pack.kind==="recruiting"&&p.stars!=null&&(!Number.isInteger(p.stars)||p.stars<0||p.stars>5))throw Error("Invalid stars");
 ids.add(p.id);
 }
 return pack;
}

export function classForOffseason(packs,kind,season){
 if(!Number.isInteger(season)||season<1998||!["recruiting","draft"].includes(kind))throw Error("Invalid season or class type");
 const year=season+1;const matches=packs.filter(p=>p.kind===kind&&p.year===year);
 if(matches.length>1)throw Error("Duplicate class packs");
 return matches.length?validateClass(matches[0]):{kind,year,coverage:"generated",players:[],missingHistoricalData:true};
}

export function mergeDraftClass(pack,graduates){
 validateClass(pack);if(pack.kind!=="draft"||!Array.isArray(graduates))throw Error("Invalid draft input");
 const map=new Map(pack.players.map(p=>[p.id,p]));
 for(const p of graduates){
 if(!p||typeof p.id!=="string"||!p.id.trim()||typeof p.name!=="string"||!p.name.trim()||typeof p.position!=="string"||!p.position.trim()||p.classYear!==pack.year)throw Error("Invalid eligible graduate");
 if(map.has(p.id)){const prev=map.get(p.id);map.set(p.id,{...prev,...p,id:prev.id,origin:prev.origin,source:prev.source});}
 else map.set(p.id,{...p,origin:"generated"});
 }
 const players=[...map.values()];const origins=new Set(players.map(p=>p.origin));
 return validateClass({...pack,coverage:origins.size===2?"mixed":origins.size===1?[...origins][0]:pack.coverage,players});
}
