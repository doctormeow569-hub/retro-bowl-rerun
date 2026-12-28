"""Import real NFL season rosters, newest first. Python standard library only."""
import csv, json, io, pathlib, urllib.request, argparse
def run(start, end, output):
    output.mkdir(parents=True, exist_ok=True)
    for year in range(start,end-1,-1):
        url=f"https://github.com/nflverse/nflverse-data/releases/download/rosters/roster_{year}.csv"
        with urllib.request.urlopen(url,timeout=90) as response:
            rows=list(csv.DictReader(io.TextIOWrapper(response,encoding="utf-8-sig")))
        teams={}
        for row in rows:
            team=row.get("team")
            name=row.get("full_name") or " ".join(filter(None,[row.get("first_name"),row.get("last_name")]))
            identity=row.get("gsis_id") or row.get("pfr_id") or row.get("espn_id")
            if not team or not name or not identity or not row.get("position"): continue
            players=teams.setdefault(team,{})
            players[identity]={"id":identity,"name":name,"position":row["position"],"status":row.get("status"),"jersey":row.get("jersey_number"),"origin":"historical","source":url}
        expected=32 if year>=2002 else 31 if year>=1999 else 30
        if len(teams)!=expected: raise ValueError(f"{year}: expected {expected} teams, got {len(teams)}")
        result={"season":year,"league":"NFL","source":url,"snapshot":"season-level; not an opening-day depth chart","teams":{k:list(v.values()) for k,v in sorted(teams.items())}}
        target=output/f"{year}.json"
        target.write_text(json.dumps(result,ensure_ascii=False),encoding="utf-8")
        print(year,len(teams),sum(map(len,teams.values())),flush=True)
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--start",type=int,default=2026)
    p.add_argument("--end",type=int,default=1998)
    p.add_argument("--output",type=pathlib.Path,default=pathlib.Path("data/nfl"))
    a=p.parse_args()
    if not 1998<=a.end<=a.start<=2026: p.error("Invalid season range")
    run(a.start,a.end,a.output)
