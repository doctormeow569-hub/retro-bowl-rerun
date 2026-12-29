"""NFL historical opening roster selections, using week-one nflverse data.
Published season rosters are not necessarily opening-day rosters. Only
weekly regular-season week 1 is used. Ratings/portraits are game estimates.
"""
import argparse,csv,datetime,gzip,io,json,urllib.request,time,re
from collections import Counter,defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import importlib.util
S=importlib.util.spec_from_file_location("cfb",Path(__file__).with_name("import-historical-exhibition.py"))
H=importlib.util.module_from_spec(S);S.loader.exec_module(H)
BASE="https://github.com/nflverse/nflverse-data/releases/download/weekly_rosters/roster_weekly_"
CLUBS="BUF MIA NE NYJ DEN KC LAC LV BAL CIN CLE PIT HOU IND JAX TEN DAL NYG PHI WAS ARI LA SF SEA CHI DET GB MIN ATL CAR NO TB".split()
ALIASES={"SD":"LAC","OAK":"LV","STL":"LA","LAR":"LA","JAC":"JAX","WSH":"WAS","ARZ":"ARI"}
# Keep the native role vocabulary; normalize the actual football positions.
POSITIONS={"FB":"RB","HB":"RB","LT":"OL","RT":"OL","LG":"OL","RG":"OL","C":"OL","G":"OL","T":"OL","OT":"OL","OG":"OL","NT":"DL","DT":"DL","DE":"DL","EDGE":"DL","LB":"OLB","ILB":"MLB","CB":"DB","FS":"S","SS":"S","SAF":"S","PK":"K"}
def clean(x):
    x=str(x or "").strip()
    return None if x in ("","NA","NaN","nan") else x
def age_on(row,year):
    try:
        birthday=datetime.date.fromisoformat(row["birth_date"])
        return year-birthday.year-(datetime.date(year,9,1)<datetime.date(year,birthday.month,min(birthday.day,28 if birthday.month==2 else birthday.day)))
    except (ValueError,TypeError,KeyError):return None
def download(year):
    url=BASE+str(year)+".csv.gz"
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"RetroBowlExpansion/1.0"}),timeout=60) as r:
                return list(csv.DictReader(io.TextIOWrapper(gzip.GzipFile(fileobj=r),encoding="utf-8-sig")))
        except Exception:
            if i==2:raise
            time.sleep(i+1)
def convert(rows,year):
    records=defaultdict(dict);identity_teams=defaultdict(set)
    for row in rows:
        if str(row.get("season"))!=str(year) or str(row.get("week"))!="1" or row.get("game_type")!="REG":continue
        club=ALIASES.get(row.get("team"),row.get("team"))
        if club not in CLUBS:continue
        status=clean(row.get("status"))
        if status in ("UFA","FA","CUT","RET","SUS","RES"):continue
        ident=clean(row.get("gsis_id")) or clean(row.get("pfr_id"))
        name=clean(row.get("full_name"))
        if not ident or not name or len(name.split())<2:continue
        first=clean(row.get("first_name")) or name.split(" ",1)[0];last=clean(row.get("last_name")) or name.split(" ",1)[1]
        raw=clean(row.get("depth_chart_position")) or clean(row.get("position")) or ""
        pos=POSITIONS.get(raw,raw)
        if pos not in H.POSITIONS:
            raw=clean(row.get("position")) or "";pos=POSITIONS.get(raw,raw)
        player={"id":ident,"name":name,"first":first,"last":last,"position":raw,"role":pos,"age":age_on(row,year),"jersey":clean(row.get("jersey_number")),"height":clean(row.get("height")),"weight":clean(row.get("weight")),"college":clean(row.get("college")),"status":status}
        identity_teams[ident].add(club)
        records[club][ident]=player
    # A player cannot open the season on two teams. Leave conflicting records
    # in the archive but exclude them from the playable starting selection.
    output={};opening=[]
    for club in CLUBS:
        rows=list(records[club].values());output[club]=rows
        pool={}
        for p in rows:
            if len(identity_teams[p["id"]])!=1 or p["role"] not in H.POSITIONS:continue
            # Prefer active week-one players. No fabricated starting status.
            active=int(p["status"]=="ACT")
            pool[p["id"]]=[p["id"],p["first"],p["last"],p["role"],p["age"] or 25,active,0]
        chosen=H.lineup(pool)
        if chosen is None:opening.append(None);continue
        opening.append([[id,records[club][id]["name"],records[club][id]["last"],age] for id,first,last,age in chosen])
    return output,opening
def main():
    p=argparse.ArgumentParser();p.add_argument("--output",type=Path,required=True);p.add_argument("--start",type=int,default=2009);p.add_argument("--end",type=int,default=2025);a=p.parse_args()
    a.output.mkdir(parents=True,exist_ok=True);index={};coverage={};errors={}
    def load(y):
        try:return y,convert(download(y),y),None
        except Exception as e:return y,None,str(e)
    with ThreadPoolExecutor(max_workers=4) as ex:
        for y,data,error in ex.map(load,range(a.start,a.end+1)):
            if error:errors[str(y)]=error;continue
            all_players,opening=data
            covered=sum(x is not None for x in opening)
            coverage[str(y)]={"teamsWithPlayers":sum(bool(v) for v in all_players.values()),"playerRecords":sum(map(len,all_players.values())),"playableTeams":covered}
            (a.output/("nfl-rosters-"+str(y)+".json")).write_text(json.dumps({"season":y,"source":BASE+str(y)+".csv.gz","clubs":all_players},ensure_ascii=True,separators=(",",":")),encoding="utf-8")
            if covered==32:index[str(y)]=opening
    if not coverage:raise SystemExit("No NFL roster source was accessible")
    (a.output/"expansion-nfl-roster-index.js").write_text("window.RBUNFLRosterIndex="+json.dumps(index,ensure_ascii=True,separators=(",",":"))+";\n",encoding="utf-8")
    (a.output/"nfl-historical-coverage.json").write_text(json.dumps({"source":"nflverse weekly rosters, week 1","coverage":coverage,"errors":errors,"selectableYears":list(index)},indent=2),encoding="utf-8")
    print("NFL historical roster coverage:",json.dumps(coverage,sort_keys=True),"selectable years:",list(index),"errors:",errors)
if __name__=="__main__":main()
