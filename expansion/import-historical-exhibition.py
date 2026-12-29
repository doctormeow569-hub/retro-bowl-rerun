"""Import real, season-specific college exhibition lineups; no generated names.
These are playable selections, not verified depth charts. Ages/ratings are estimates.
"""
import argparse,csv,io,json,re,unicodedata,urllib.request,time
from collections import defaultdict,Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

CFBD_REV="46a492118e895fa9bd9540cb6233bf85cdfac41f"
NCAA_REV="00548eb1acc3e7d0d459830b05a1e67d8a2c04c4"
CFBD="https://raw.githubusercontent.com/sportsdataverse/cfbfastR-data/"+CFBD_REV+"/rosters/csv/cfb_rosters_"
NCAA="https://raw.githubusercontent.com/Dharit13/NCAA_2025-26-Season-Dataset/"+NCAA_REV+"/by_sport/football/"
SLOTS=["QB","RB","WR","WR","WR","TE","OL","OL","OL","OL","OL","DL","DL","DL","DL","OLB","OLB","MLB","DB","DB","S","S","K","P"]
ALIASES={"QB":["QB"],"RB":["RB","HB","FB","TB"],"WR":["WR"],"TE":["TE"],"OL":["OL","OT","OG","C","G","T","LT","RT","LG","RG","OC"],"DL":["DL","DE","DT","NT","EDGE"],"OLB":["OLB","LB","ILB","MLB"],"MLB":["MLB","ILB","LB","OLB"],"DB":["CB","DB","S","FS","SS"],"S":["S","FS","SS","DB","CB"],"K":["K","PK","K/P"],"P":["P","P/K","K/P"]}
POSITIONS={v for a in ALIASES.values() for v in a}
SCHOOL_ALIASES={"miamioh":"miamiohio","miamiflorida":"miami","brighamyoung":"byu","connecticut":"uconn","massachusetts":"umass","louisianalafayette":"louisiana","louisianamonroe":"ulm","texassanantonio":"utsa","texaselpaso":"utep","floridainternational":"fiu","centralflorida":"ucf","southernmethodist":"smu","texaschristian":"tcu","nevadalasvegas":"unlv","mississippi":"olemiss","southernmississippi":"southernmiss","hawaiiatmanoa":"hawaii","appalachianstate":"appstate","samhoustonstate":"samhouston"}
def norm(s):
    return re.sub(r"[^a-z0-9]","",unicodedata.normalize("NFKD",str(s or "")).lower())
def school_key(s):
    n=norm(s);return SCHOOL_ALIASES.get(n,n)
def fetch(url):
    for i in range(3):
        try:
            req=urllib.request.Request(url,headers={"User-Agent":"RetroBowlExpansion/1.0"})
            with urllib.request.urlopen(req,timeout=120) as r:
                return list(csv.DictReader(io.TextIOWrapper(r,encoding="utf-8-sig")))
        except Exception:
            if i==2:raise
            time.sleep(i+1)
def native_teams(game):
    teams=defaultdict(set)
    for path in [game/"html5game/v2/lookup.csv",game/"html5game/v2/d2/lookup.csv"]:
        if not path.exists():continue
        with path.open(encoding="utf-8-sig",newline="") as f:
            for row in csv.DictReader(f,delimiter="\t"):
                uid=row.get("uid","")
                if uid.isdigit() and row.get("name"):teams[school_key(row["name"])].add((int(uid),row["name"]))
    return {k:next(iter(v)) for k,v in teams.items() if len(v)==1}
def pos(raw,group=""):
    raw=str(raw or "").upper().strip()
    if raw in POSITIONS:return raw
    for t in reversed(re.findall(r"[A-Z]+(?:/[A-Z]+)?",raw)):
        if t in POSITIONS:return t
    if "PUNTER" in raw:return "P"
    if "KICKER" in raw:return "K"
    return group if group in POSITIONS else ""
def age(cl):
    try:n=int(cl)
    except (ValueError,TypeError):
        n={"FR":1,"SO":2,"JR":3,"SR":4,"GR":5}.get(re.sub(r"[^A-Z]","",str(cl).upper()),3)
    return 17+max(1,min(7,n)) if 1<=n<=8 else 20
def extract(rows,year,kind):
    out=defaultdict(dict)
    for r in rows:
        if str(r.get("season",""))!=str(year):continue
        school=r.get("team") if kind=="cfbd" else r.get("school")
        ident=r.get("athlete_id","").strip()
        first=r.get("first_name","").strip();last=r.get("last_name","").strip()
        p=pos(r.get("position") if kind=="cfbd" else r.get("position_raw"),r.get("position_group",""))
        if not school or not ident or ident=="NA" or not first or not last or first=="NA" or last=="NA" or len(first)>40 or len(last)>40 or not p:continue
        cl=age(r.get("year") if kind=="cfbd" else r.get("class_standing"))
        out[school_key(school)].setdefault(ident,[kind+":"+ident,first,last,p,cl])
    return out
def lineup(pool):
    chosen={};used=set()
    # Scarce positions first; choose only genuine, position-compatible names.
    for i in sorted(range(len(SLOTS)),key=lambda i:(len(ALIASES[SLOTS[i]]),i)):
        slot=SLOTS[i];eligible=[r for r in pool.values() if r[0] not in used and r[3] in ALIASES[slot]]
        if not eligible:return None
        eligible.sort(key=lambda r:(ALIASES[slot].index(r[3]),-r[4],r[2].casefold(),r[1].casefold(),r[0]))
        r=eligible[0];used.add(r[0]);chosen[i]=[r[0],r[1],r[2],r[4]]
    return [chosen[i] for i in range(len(SLOTS))]
def main():
    p=argparse.ArgumentParser();p.add_argument("--game",required=True,type=Path);p.add_argument("--output",required=True,type=Path);p.add_argument("--start",type=int,default=2025);p.add_argument("--end",type=int,default=2020);a=p.parse_args()
    if not 2004<=a.end<=a.start<=2025:p.error("Supported source years: 2004–2025")
    teams=native_teams(a.game);index=defaultdict(list);counts=Counter()
    years=list(range(a.start,a.end-1,-1))
    def load(y):return y,extract(fetch(CFBD+str(y)+".csv"),y,"cfbd")
    with ThreadPoolExecutor(max_workers=4) as executor:
        for year,rosters in executor.map(load,years):
            for key,pool in rosters.items():
                if key not in teams:continue
                uid,name=teams[key];players=lineup(pool)
                if players:index[uid].append([year,name,"cfbd",players]);counts[year]+=1
    if 2025 in years:
        for key,pool in extract(fetch(NCAA+"all.csv"),2025,"ncaa").items():
            if key not in teams:continue
            uid,name=teams[key]
            if any(r[0]==2025 for r in index[uid]):continue
            players=lineup(pool)
            if players:index[uid].append([2025,name,"ncaa",players]);counts[2025]+=1
    index={str(uid):sorted(rows,key=lambda r:-r[0]) for uid,rows in index.items() if rows}
    if not index or any(counts[y]==0 for y in years):raise SystemExit("No complete roster coverage for a requested season")
    a.output.parent.mkdir(parents=True,exist_ok=True)
    a.output.write_text("window.RBUImportedRosterIndex="+json.dumps(index,ensure_ascii=True,separators=(",",":"))+";\n",encoding="utf-8")
    print("Historical exhibition import:",sum(counts.values()),"lineups across",len(index),"native teams;",dict(sorted(counts.items())))
if __name__=="__main__":main()
