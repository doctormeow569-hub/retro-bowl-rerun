/* Append only valid source-backed 1998 exhibition selections.
 * Full published lists are separately retained for future dynasty integration. */
(function(root){
 const slots=root.RBUHistoricalExhibition?.slots,api=root.RBUHistoricalExhibition;
 if(!slots||!api)return;
 const list=root.RBUHistoricalPacks||[],keys=new Set(list.map(p=>p.teamUid+':'+p.year));
 const ratings={QB:[6,5,7,7],RB:[7,6,7,7],WR:[7,5,7,7],TE:[6,7,6,7],OL:[4,8,6,7],DL:[5,8,6,7],OLB:[6,7,6,7],MLB:[6,7,6,7],DB:[7,5,7,7],S:[7,6,7,7],K:[4,6,6,6],P:[4,6,6,6]};
 for(const [uid,year,name,source,rows] of root.RBUArchive1998||[]){
  const key=uid+':'+year;if(keys.has(key))continue;
  const pack={version:1,year,teamUid:uid,teamName:name,source,coverage:'historical',imported:true,ratingsMethod:'Published roster selection; approximate ratings and ages; starters not guaranteed',players:rows.map(([id,first,last,age],i)=>{const pos=slots[i],[speed,strength,skill,stamina]=ratings[pos];return {id,first,last,age,pos,source,origin:'historical',ratings:{speed,strength,skill,stamina}};})};
  try{api.validate(pack);list.push(pack);keys.add(key);}catch(err){console.warn('Invalid archive lineup',name,err);}
 }
 root.RBUHistoricalPacks=list;
})(window);
