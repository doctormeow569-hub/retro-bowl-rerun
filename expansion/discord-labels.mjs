/* Resolve public Discord invite metadata without signing in or joining servers. */
export const invites=['bRfevfuxy','Yx886jf2B','bPWed2eAg','6ksV93CME'];
export function labelFor(name){
 const s=String(name||'').trim(),n=s.toLowerCase().replace(/[^a-z0-9]/g,'');
 if(!n)return null;
 if(n.includes('ultimaterefugees')||n.includes('drippz'))return "Drippz Server";
 if(n.includes('rbcremake')||n.includes('retro bowl college remake'.replace(/ /g,''))||n.includes('theoklahomaman')||n.includes('oklahomaman'))return "The Oklahoma Man";
 if(n.includes('kale'))return "Kale's Server";
 if(n.includes('rbc27')||n.includes('retrobowlcollege27'))return "RBC27 Maybe";
 return s.slice(0,42);
}
export async function resolveInvites(fetcher=fetch){
 return Promise.all(invites.map(async(code,i)=>{
  let name=null;
  try{
   const response=await fetcher('https://discord.com/api/v10/invites/'+code+'?with_counts=false',{signal:AbortSignal.timeout(6500),headers:{Accept:'application/json','User-Agent':'RetroBowlExpansion/1.0'}});
   if(response.ok){const data=await response.json();if(data.code===code&&typeof data.guild?.name==='string')name=data.guild.name;}
  }catch(e){console.warn('Discord lookup unavailable for invite '+code+': '+e.message);}
  const label=labelFor(name)||'Discord '+(i+1);
  console.log('Discord '+code+': '+(name?name+' -> '+label:'name unverified'));
  return {url:'https://discord.gg/'+code,label};
 }));
}
