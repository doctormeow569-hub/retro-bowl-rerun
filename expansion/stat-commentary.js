/* Additional analyst: observed live plays only, native audio has priority.
 * Browser speech synthesis is optional; the original recorded announcer remains.
 */
(function(root){
 'use strict';
 const crewProfiles={"cw":[1.04,1.06],"abc":[1.08,0.98],"espn":[1.12,0.94],"fox":[1.13,1.08],"cbs":[0.94,0.88],"nbc":[0.91,0.83],"tnt":[1.06,0.91],"usa":[1.02,1.12],"flosports":[1.17,1.16],"swactv":[1.09,1.19],"cfp":[0.98,0.92],"nflespn":[1.11,0.86],"nflfox":[1.15,1.02],"nflnbc":[0.89,0.79],"nfltnf":[1.01,0.97],"nflnetflix":[1.07,1.14],"classic-1990s":[0.92,1.01],"classic-2000s":[1.03,0.84],"classic-2010s":[1.05,0.96],"sec-style":[1.12,1.13],"big-ten-style":[0.97,1.04],"acc-style":[1.02,0.93]};
 let namedPlayer=null, pendingCatch=null;
 let current=null, totals=null, play=null, lastAt=0,lastText='',speaking=null,enabled=true,lastDown='',quarter=0;
 const fresh=()=>({snaps:0,passAttempts:0,completions:0,interceptions:0,explosives:0,thirdAttempts:0,thirdMade:0});
 function reset(c){pendingCatch=null;namedPlayer=null;current=c;totals=[fresh(),fresh()];play=null;lastAt=0;lastText='';lastDown='';quarter=0;}
 function interrupt(){if(speaking){try{root.speechSynthesis.cancel();}catch(_){}speaking=null;}}
 function team(c,side){
  try{const n=root.ds_map_find_value(c.gmlteam[side],'name');if(typeof n==='string'&&n.trim())return n.trim().slice(0,70);}catch(_){}
  return side===0?'The visiting team':'The home team';
 }
 function intensity(c){const score=c?.gmlteam_score||[0,0],margin=Math.abs(Number(score[0])-Number(score[1])),q=Number(c?.gmlquarter),down=Number(c?.gmldown);return margin>=28?.2:q>=4&&margin<=8?1:down===4&&margin<=14?.85:.5;}
 function speak(line,S,now,overrideProfile=null,pregame=false,live=false,priority=false){
  if(!line||(!priority&&(line===lastText||S.cur||speaking||(!pregame&&now-lastAt<(live?900:7500))||now-(S.spokeAt||0)<350)))return false;
  if(!root.speechSynthesis||typeof root.SpeechSynthesisUtterance!=='function')return false;
  try{
   const u=new root.SpeechSynthesisUtterance(line);u.lang='en-US';u.volume=.85;
   const profile=overrideProfile||root.RBUBroadcastPresentation?.profileFor(root.RBCScorebug?.inspect?.()?.game)||'espn';
   const index=Math.max(0,root.RBUBroadcastPresentation?.profiles.indexOf(profile)??0);
   const style=crewProfiles[profile]||crewProfiles.espn;u.rate=style[0];u.pitch=style[1];
   if(live){const energy=intensity(current);u.rate*=.92+energy*.23;u.pitch*=.85+energy*.35;u.volume=.65+energy*.35;}
   const voices=root.speechSynthesis.getVoices().filter(x=>x.lang==='en-US');
   const local=voices.filter(x=>x.localService);const pool=local.length?local:voices;
   const reporter=voices.filter(x=>/female|samantha|zira|aria|jenny|susan|karen|google us english/i.test(x.name));
   const choices=(!live&&reporter.length?reporter:pool).slice().sort((a,b)=>a.name.localeCompare(b.name));
   const v=choices.length?choices[index%choices.length]:null;
   if(!live){u.rate=.95+(style[0]-1)*.45;u.pitch=1.04+(style[1]-1)*.45;}

   if(v)u.voice=v;
   u.onend=u.onerror=()=>{if(speaking===u)speaking=null;};speaking=u;lastText=line;lastAt=now;root.speechSynthesis.speak(u);return true;
  }catch(_){speaking=null;return false;}
 }
 function observe(c,b,S,audioOn){
  if(!enabled||!audioOn||!c||!b||root.document?.hidden||root.RBC27?.online()||root.RBC27CareerStart?.practice?.()){
   interrupt();if(!c||c!==current){reset(null);}return;
  }
  if(c!==current||!totals)reset(c);
  const now=root.performance.now(),state=Number(b.gmlstate),down=Number(c.gmldown),q=Number(c.gmlquarter),side=Number(c.gmlpossession),yards=Number(c.gmlyards);
  if(![0,1].includes(side))return;
  const live=Number(c.gmlstate)===2,ordinary=down>=1&&down<=4&&!Number(c.gmlkicking);
  if(play&&!play.finished&&state===9){interrupt();speak(intensity(c)>=.85?'INTERCEPTED! A huge turnover!':'That pass is intercepted.',S,now,null,false,true,true);finish(play,state,b,c);pendingCatch=null;return;}
  if(!live||!ordinary){
   if(play&&state===6&&play.side===side&&!play.finished){if(S.passed)play.passed=true;if(S.caught)play.caught=true;finish(play,state,b,c);}
   return;
  }
  if(state===0){
   if(play){play=null;pendingCatch=null;}
   const score=c.gmlteam_score||[0,0],t=totals[side],opp=totals[1-side],name=team(c,side);
   const key=[q,side,down,c.gmlx_scrim,yards].join(':');
   if(key===lastDown)return;
   const candidates=[];
   if(down===3&&t.thirdAttempts>=2)candidates.push(name+' has converted '+t.thirdMade+' of '+t.thirdAttempts+' observed third downs.');
   if(t.passAttempts>=3)candidates.push('So far, '+name+' has connected on '+t.completions+' of '+t.passAttempts+' passes.');
   if(t.interceptions>0)candidates.push('Turnovers have been a factor. '+name+' has thrown '+t.interceptions+' interception'+(t.interceptions===1?'':'s')+' so far.');
   if(t.explosives>=2)candidates.push('One thing to watch is the big play. '+name+' already has '+t.explosives+' gains of twenty yards or more.');
   if(q>=4&&Math.abs(score[0]-score[1])<=8)candidates.push('Just '+Math.abs(score[0]-score[1])+' points separate these teams in the fourth.');
   if(q!==quarter&&q>=2)candidates.push('We have seen '+(t.snaps+opp.snaps)+' offensive snaps so far.');
   if(down===3&&Number.isFinite(yards))candidates.push('Third down. They need '+Math.max(1,Math.round(yards))+' yards to move the chains.');
   const line=candidates.find(v=>v!==lastText);
   if(speak(line,S,now)){lastDown=key;quarter=q;}
   return;
  }
  if([1,2,3,5].includes(state)&&!play){
   play={side,down,need:yards,los:Number(c.gmlx_scrim),direction:Number(c.gmldrivedir)||1,passed:false,caught:false,finished:false,start:now};
  }
  if(!play||play.finished)return;
  if(pendingCatch&&now-pendingCatch.at<850&&!S.cur&&!speaking){if(speak(pendingCatch.line,S,now,null,false,true))pendingCatch=null;}
  if(pendingCatch&&now-pendingCatch.at>=850)pendingCatch=null;
  if(S.passed&&!play.passed){play.passed=true;speak(intensity(c)>=.85?'Looking downfield! The pass is away!':'The pass is away.',S,now,null,false,true);}
  if(S.caught&&!play.caught){play.caught=true;interrupt();const receiver=namedPlayer?.controller===c&&now-namedPlayer.at<350&&namedPlayer.player?.gmloffense?namedPlayer.name:null; const line=receiver?(intensity(c)>=.85?'Caught by '+receiver+'!':'Completion to '+receiver+'.'):(intensity(c)>=.85?'Caught! Here we go!':'Makes the catch.');if(!speak(line,S,now,null,false,true))pendingCatch={line,at:now};}
  if([4,6,7,8,9,11,13].includes(state)){pendingCatch=null;if(state===9){interrupt();speak(intensity(c)>=.85?'INTERCEPTED! A huge turnover!':'That pass is intercepted.',S,now,null,false,true);}finish(play,state,b,c);return;}
  if(state===5&&play.caught&&now-play.start>1200){
   const gain=Math.floor((Number(b.x)-play.los)*play.direction/20);
   if(gain>=20&&gain<=100)speak('A big completion, already '+gain+' yards beyond the line of scrimmage!',S,now);
  }
 }
 function finish(p,state,b,c){
  p.finished=true;
  const t=totals[p.side];t.snaps++;
  if(p.passed){t.passAttempts++;if(state===9)t.interceptions++;else if(p.caught)t.completions++;}
  const gain=(Number(b.gmlxdead??b.x)-p.los)*p.direction/20;
  const valid=Number.isFinite(gain)&&Math.abs(gain)<=100;
  const success=![7,9,11,13].includes(state);
  if(success&&valid&&gain>=20)t.explosives++;
  if(p.down===3){t.thirdAttempts++;if(success&&(state===6||(valid&&gain>=p.need-.1)))t.thirdMade++;}
 }
 root.RBUStatCommentary={observe,interrupt,capturePlayer(controller,player,name){if(typeof name==='string'&&name.trim()&&player?.gmloffense)namedPlayer={controller,player,name:name.trim().slice(0,80),at:root.performance.now()};},pregame(line,profile){if(!enabled)return false;interrupt();return speak(line,root.rbuCommentary||{},root.performance.now(),profile,true);},setEnabled(v){enabled=!!v;if(!enabled)interrupt();},crewProfiles,intensity,snapshot(){return totals?totals.map(x=>({...x})):null;}};
 root.addEventListener?.('pagehide',interrupt);
})(window);
