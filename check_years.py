import re, urllib.request
from concurrent.futures import ThreadPoolExecutor
cands={
 'West Florida':'https://goargos.com/sports/football/roster/%d',
 'CSU Pueblo':'https://gothunderwolves.com/sports/football/roster/%d',
 'Minnesota Duluth':'https://umdbulldogs.com/sports/football/roster/%d',
 'Augustana':'https://goaugie.com/sports/football/roster/%d',
 'Emporia State':'https://esuhornets.com/sports/football/roster/%d',
 'Washburn':'https://wusports.com/sports/football/roster/%d',
 'Central Washington':'https://wildcatsports.com/sports/football/roster/%d',
 'Ashland':'https://goashlandeagles.com/sports/football/roster/%d',
 'Wayne State':'https://wsuathletics.com/sports/football/roster/%d',
 'Missouri Western':'https://gogriffons.com/sports/football/roster/%d',
 'Nebraska-Kearney':'https://lopers.com/sports/football/roster/%d',
}
def check(job):
 name,t,y=job
 try:
  req=urllib.request.Request(t%y,headers={'User-Agent':'RetroBowlExpansion/1.0 (historical roster archive import)'})
  with urllib.request.urlopen(req,timeout=25) as r: page=r.read().decode('utf-8','replace')
  ok=bool(re.search(r'\b%d\s+Football\s+Roster\b'%y,page,re.I))
  n=len(re.findall(r'<li class="sidearm-roster-player"',page))
  return name,y,ok,n
 except Exception as e:
  return name,y,False,0
jobs=[(n,t,y) for n,t in cands.items() for y in range(2008,2026)]
res={n:[] for n in cands}
with ThreadPoolExecutor(6) as ex:
 for n,y,ok,count in ex.map(check,jobs):
  if ok and count>0: res[n].append(y)
for n in cands: print(n, res[n])
