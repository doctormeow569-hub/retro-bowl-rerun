"""Import FBS season rosters from CollegeFootballData. Requires CFBD_API_KEY."""
import argparse, json, os, pathlib, urllib.parse, urllib.request, time
def get(path, **params):
    url="https://api.collegefootballdata.com/"+path+"?"+urllib.parse.urlencode(params)
    req=urllib.request.Request(url,headers={"Authorization":"Bearer "+os.environ["CFBD_API_KEY"],"Accept":"application/json"})
    with urllib.request.urlopen(req,timeout=90) as r: return json.load(r)
def run(start,end,out):
    out.mkdir(parents=True,exist_ok=True)
    for year in range(start,end-1,-1):
        teams=get("teams/fbs",year=year)
        if not teams: raise ValueError(f"No FBS teams for {year}")
        result={}
        for team in teams:
            name=team["school"]
            rows=get("roster",team=name,year=year)
            players={}
            for p in rows:
                if p.get("id") is None or not p.get("position"): continue
                identity=str(p["id"])
                players[identity]={"id":identity,"name":" ".join(filter(None,[p.get("firstName"),p.get("lastName")])),"position":p["position"],"jersey":p.get("jersey"),"classYear":p.get("year"),"origin":"historical","source":"https://collegefootballdata.com/"}
            if len(players)<22: raise ValueError(f"Incomplete roster: {year} {name}: {len(players)}")
            result[str(team["id"])]={"name":name,"players":list(players.values())}
            time.sleep(.15)
        target=out/f"{year}.json"
        target.write_text(json.dumps({"season":year,"league":"FBS","source":"CollegeFootballData","teams":result},ensure_ascii=False),encoding="utf-8")
        print(year,len(result),flush=True)
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--start",type=int,default=2026)
    p.add_argument("--end",type=int,default=2004)
    p.add_argument("--output",type=pathlib.Path,default=pathlib.Path("data/fbs"))
    a=p.parse_args()
    if not 2004<=a.end<=a.start<=2026: p.error("Invalid supported year range")
    run(a.start,a.end,a.output)
