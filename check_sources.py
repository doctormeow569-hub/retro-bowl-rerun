import re, urllib.request
from concurrent.futures import ThreadPoolExecutor
cands={
 'Ferris State':'https://ferrisstatebulldogs.com/sports/football/roster/%d',
 'West Florida':'https://goargos.com/sports/football/roster/%d',
 'CSU Pueblo':'https://gothunderwolves.com/sports/football/roster/%d',
 'Minnesota Duluth':'https://umdbulldogs.com/sports/football/roster/%d',
 'Augustana':'https://goaugie.com/sports/football/roster/%d',
 'Emporia State':'https://esuhornets.com/sports/football/roster/%d',
 'Washburn':'https://wusports.com/sports/football/roster/%d',
 'Central Washington':'https://wildcatsports.com/sports/football/roster/%d',
 'Ashland':'https://goashlandeagles.com/sports/football/roster/%d',
 'Wayne State':'https://wsuathletics.com/sports/football/roster/%d',
 'Saginaw Valley':'https://svsuathletics.com/sports/football/roster/%d',
 'Indianapolis':'https://uindyathletics.com/sports/football/roster/%d',
 'Bemidji State':'https://bemidjistatebeavers.com/sports/football/roster/%d',
 'Missouri Western':'https://gogriffons.com/sports/football/roster/%d',
 'Nebraska-Kearney':'https://lopers.com/sports/football/roster/%d',
}
def check(item):
 name,t=item; out=[]
 for y in (2024,2019):
  url=t%y
  try:
   req=urllib.request.Request(url,headers={'User-Agent':'RetroBowlExpansion/1.0 (historical roster archive import)'})
   with urllib.request.urlopen(req,timeout=25) as r:
    page=r.read().decode('utf-8','replace')
   title=re.search(r'<title[^>]*>(.*?)</title>',page,re.S)
   ok=bool(re.search(r'\b%d\s+Football\s+Roster\b'%y,page,re.I))
   n=len(re.findall(r'<li class="sidearm-roster-player"',page))
   out.append(f'{y}:{"OK" if ok else "NO"} {n} {(title.group(1).strip()[:55] if title else "")}')
  except Exception as e:
   out.append(f'{y}:ERR {str(e)[:40]}')
 return name,out
with ThreadPoolExecutor(4) as ex:
 for n,o in ex.map(check,cands.items()):
  print(n,'|',' | '.join(o))
