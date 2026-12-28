/* Era metadata only. A supported rule profile does not certify a historical save.
   NCAA sources: https://www.ncaa.com/news/football/2025-01-01/how-college-football-overtime-works
   https://www.ncaa.com/news/football/article/2023-08-25/fewer-clock-stoppages-first-downs-and-more-2023-college-football-rule-changes
   https://www.ncaa.org/news/media-center-technology-rules-approved-in-football/
   https://s3.amazonaws.com/fs.ncaa.org/Docs/stats/football_records/FBS.pdf
*/
(function(root){
 const valid=y=>Number.isInteger(y)&&y>=1998&&y<=2026;
 function profile(y){
  if(!valid(y))throw RangeError('Unsupported start season');
  return Object.freeze({year:y,postseason:y<2014?'BCS':y<2024?'4-team CFP':'12-team CFP',
    mandatoryTwoPointFrom:y<2021?3:2,alternatingTwoPointFrom:y<2019?null:y<2021?5:3,
    firstDownStopsClock:y<2023?'all':'last-two-minutes',twoMinuteTimeout:y>=2024,
    nilEra:y>=2021,nextRecruitingClass:y+1,nextDraftClass:y+1});
 }
 const requirements=['openingRosters','conferenceAlignment','schedule','postseason','clockRules','overtimeRules','recruitingClass','draftClass','eligibilityAndNIL','saveIntegration'];
 function readiness(y,manifest={}){
  if(!valid(y))throw RangeError('Unsupported start season');
  if(y===2026)return {ready:true,missing:[],native:true};
  const missing=requirements.filter(k=>manifest[k]!==true);
  return {ready:!missing.length,missing,native:false};
 }
 root.RBUCoachEras={profile,readiness,requirements};
})(typeof window!=='undefined'?window:globalThis);
