/* Historical and all-time exhibition packs.
   Uses the native temporary roster loader, not dynasty save tables. */
(function(root){
 'use strict';
 const slots=['QB','RB','WR','WR','WR','TE','OL','OL','OL','OL','OL','DL','DL','DL','DL','OLB','OLB','MLB','DB','DB','S','S','K','P'];
 const selected=[null,null];let serial=0;
 const stats=['speed','strength','skill','stamina'];
 function validate(pack){
  if(!pack||pack.version!==1||(pack.year!=='all-time'&&(!Number.isInteger(pack.year)||pack.year<1998||pack.year>2026))||!Number.isSafeInteger(pack.teamUid)||pack.teamUid<0||typeof pack.teamName!=='string'||!pack.teamName.trim()||!['historical','mixed','fictional'].includes(pack.coverage)||!Array.isArray(pack.players)||pack.players.length!==24)throw Error('Invalid roster pack (24 players required)');
  const ids=new Set();
  const counts=Object.create(null);
  const players=pack.players.map(p=>{
   if(!p||typeof p.id!=='string'||!p.id.trim()||ids.has(p.id)||!slots.includes(p.pos)||typeof p.first!=='string'||!p.first.trim()||typeof p.last!=='string'||!p.last.trim()||p.first.length>40||p.last.length>40||!Number.isInteger(p.age)||p.age<17||p.age>30||!['historical','fictional'].includes(p.origin))throw Error('Invalid or duplicate player');
   if(p.origin==='historical'&&(typeof p.source!=='string'||!p.source.startsWith('https://')))throw Error('Historical player requires a source URL');
   if(pack.coverage!=='mixed'&&p.origin!==pack.coverage)throw Error('Coverage mismatch');
   const out={id:p.id,pos:p.pos,age:p.age,name:p.first+' '+p.last,rb_community_first:p.first,rb_community_last:p.last,skin:Number.isInteger(p.skin)&&p.skin>=0&&p.skin<=2?p.skin:0,face_x:0,face_y:0,rb_community_roster:1,stars:1};
   let sum=0;
   for(const k of stats){const n=p.ratings?.[k];if(!Number.isInteger(n)||n<1||n>10)throw Error('Ratings must be integers 1–10');const suffix=k[0].toUpperCase()+k.slice(1);out['rb'+suffix]=n;out['rbMax'+suffix]=n;sum+=n;}
   out.stars=Math.max(1,Math.min(5,Math.round(sum/8)));ids.add(p.id);counts[p.pos]=(counts[p.pos]||0)+1;return out;
  });
  for(const pos of new Set(slots))if(counts[pos]!==slots.filter(x=>x===pos).length)throw Error('Wrong position count for '+pos);
  return {year:pack.year,teamUid:pack.teamUid,teamName:pack.teamName,coverage:pack.coverage,players};
 }
 function select(side,pack){if(side!==0&&side!==1)throw Error('Invalid side');const entry=validate(pack);selected[side]={...entry,key:++serial};return summary(side);}
 function clear(side){if(side===0||side===1)selected[side]=null;}
 function summary(side){const x=selected[side];return x?{year:x.year,teamUid:x.teamUid,teamName:x.teamName,coverage:x.coverage}:null;}
 function entry(team,list){
  try{
   const g=root.global,R=root.RBC27;
   if(!g?.gmlexhibition||!g.rbCollegeExhibition||!R||R.online()||R.master()?.gmlqb_mode||root.RBC27CareerStart?.practice?.()||root.RBC27CareerStart?.highSchool?.())return null;
   if(Number(root.ds_map_find_value(team,'rb_high_school'))===1)return null;
   const side=list===g.gmlexh_roster_p0?0:list===g.gmlexh_roster_p1?1:-1;
   if(side<0)return null;
   const x=selected[side];if(!x||Number(root.ds_map_find_value(team,'uid'))!==x.teamUid)return null;
   return x;
  }catch(_){return null;}
 }
 // Confirm the native loader actually materialized the selected 24-player
 // roster; a nonempty list alone can be a stale/current-year fallback.
 function verifyLoaded(side,list){
  const expected=selected[side];
  try{
   if(!expected){
    if(!root.ds_exists(list,2)||root.ds_list_size(list)<=0)return {ok:false,reason:'Current roster missing'};
    for(let i=0;i<root.ds_list_size(list);i++)if(Number(root.ds_map_find_value(root.ds_list_find_value(list,i),'rb_expansion_historical_key'))>0)return {ok:false,reason:'Stale historical roster remains'};
    return {ok:true,reason:'current'};
   }
   if(!root.ds_exists(list,2)||root.ds_list_size(list)!==expected.players.length)return {ok:false,reason:'Roster size mismatch'};
   for(let i=0;i<expected.players.length;i++){
    const map=root.ds_list_find_value(list,i),p=expected.players[i];
    const get=k=>root.ds_map_find_value(map,k);
    if(!root.ds_exists(map,1)||Number(get('rb_expansion_historical_key'))!==expected.key||
       Number(get('rb_community_exhibition_uid'))!==expected.teamUid||get('fname')!==p.rb_community_first||
       get('lname')!==p.rb_community_last||get('rb_depth_pos')!==p.pos)
      return {ok:false,reason:'Player '+(i+1)+' did not match the selected roster'};
    for(const stat of stats){
     const key='rb'+stat[0].toUpperCase()+stat.slice(1);
     if(Number(get(stat))!==p[key])return {ok:false,reason:'Player '+(i+1)+' rating mismatch'};
    }
   }
   return {ok:true,reason:'verified',count:expected.players.length};
  }catch(_){return {ok:false,reason:'Could not read native lineup'};}
 }
 function signature(){return selected.map(x=>x?.key||0).join(':');}
 const api={validate,select,clear,summary,entry,verifyLoaded,signature,slots:Object.freeze(slots.slice())};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root)root.RBUHistoricalExhibition=api;
})(typeof window!=='undefined'?window:null);

