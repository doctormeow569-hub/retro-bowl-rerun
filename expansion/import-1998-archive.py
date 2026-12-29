"""1998 full-roster archive intake and coverage audit.

The membership source supplies historical school classifications, not player names.
Roster pages are explicitly reviewed sources. A successful parse is a published
list, not proof of the complete roster or an authoritative depth chart.
"""
import argparse,csv,hashlib,html.parser,io,json,re,urllib.request,urllib.robotparser
from collections import Counter
from pathlib import Path
import importlib.util
SPEC=importlib.util.spec_from_file_location("historical",Path(__file__).with_name("import-historical-exhibition.py"))
H=importlib.util.module_from_spec(SPEC);SPEC.loader.exec_module(H)
MEMBERSHIP="https://github.com/sportsdataverse/sportsdataverse-data/releases/download/cfb_groups/cfb_team_group_seasons_1998.csv"
DIGEST="1d7f2c062d9772afba5699d47cbc2d1124fc331c9428fa2c085589a976fd8b40"
AGENT="RetroBowlExpansionArchive/1.0"
DIVS={"cfb:fbs":"FBS","cfb:fcs":"FCS","cfb:d2":"D2"}
class Tables(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.tables=[];self.table=None;self.row=None;self.cell=None;self.title=[];self.in_title=False
    def handle_starttag(self,tag,attrs):
        if tag in ("h1","title"):self.in_title=True
        if tag=="table":self.table=[]
        elif tag=="tr" and self.table is not None:self.row=[]
        elif tag in ("th","td") and self.row is not None:self.cell=[]
    def handle_endtag(self,tag):
        if tag in ("h1","title"):self.in_title=False
        if tag in ("th","td") and self.cell is not None and self.row is not None:
            self.row.append(" ".join(" ".join(self.cell).split()));self.cell=None
        elif tag=="tr" and self.row is not None and self.table is not None:
            if self.row:self.table.append(self.row)
            self.row=None
        elif tag=="table" and self.table is not None:
            self.tables.append(self.table);self.table=None;self.row=None;self.cell=None
    def handle_data(self,data):
        if self.cell is not None:self.cell.append(data)
        if self.in_title:self.title.append(data)
def get(url,limit=8_000_000):
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":AGENT}),timeout=20) as r:
        b=r.read(limit+1)
        if len(b)>limit:raise ValueError("response too large")
        return b
def parse(html):
    parser=Tables();parser.feed(html)
    if not re.search(r"\b1998\b", " ".join(parser.title)) or not re.search(r"football roster", " ".join(parser.title),re.I):
        raise ValueError("No verified 1998 football roster heading")
    options=[]
    for table in parser.tables:
        for i,row in enumerate(table[:5]):
            header=[H.norm(x) for x in row]
            def col(keys):
                return next((j for j,x in enumerate(header) if x in keys),None)
            name=col({"name","fullname","player","studentathlete"})
            pos=col({"pos","position"})
            yr=col({"yr","year","class","academic year".replace(" ",""),"eligibility"})
            num=col({"no","number","jerseynumber","jersey"}) 
            if name is None or pos is None:continue
            records={}
            for r in table[i+1:]:
                if len(r)<=max(name,pos):continue
                n=r[name].strip();position=r[pos].strip()
                if len(n.split())<2 or len(n)>80 or not position or len(position)>32:continue
                # Roster names are not silently split on arbitrary punctuation.
                if "," in n:
                    last,first=(v.strip() for v in n.split(",",1))
                else:
                    first,last=n.split(" ",1)
                if not first or not last or len(first)>40 or len(last)>40:continue
                key=H.norm(first+" "+last)
                rec={"first":first,"last":last,"position":position,"class":r[yr] if yr is not None and yr<len(r) else None,"jersey":r[num] if num is not None and num<len(r) else None}
                if key in records and records[key]!=rec:raise ValueError("Ambiguous duplicate player name")
                records[key]=rec
            options.append(list(records.values()))
    result=max(options,key=len,default=[])
    if len(result)<24:raise ValueError("No sufficiently populated roster table")
    return result
def audit(registry,game,out):
    teams=H.native_teams(game)
    membership=[];membership_error=None
    try:
        raw=get(MEMBERSHIP)
        if hashlib.sha256(raw).hexdigest()!=DIGEST:raise ValueError("Membership archive checksum changed; re-review required")
        for r in csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))):
            if r.get("season")!="1998" or r.get("subdivision_id") not in DIVS:continue
            name=r.get("team_name","");uid=teams.get(H.school_key(name))
            membership.append({"school":name,"division":DIVS[r["subdivision_id"]],"sourceId":r.get("team_id"),"conference":r.get("conference_id"),"nativeUid":uid[0] if uid else None})
    except Exception as e:membership_error=str(e)
    records=[];packs=[];issues=[]
    for s in registry:
        try:
            # Honor published robots policies and access denials; no bypass.
            from urllib.parse import urlsplit
            u=urlsplit(s["url"]);robot=urllib.robotparser.RobotFileParser()
            robot.set_url(u.scheme+"://"+u.netloc+"/robots.txt")
            robot.read()
            if not robot.can_fetch(AGENT,s["url"]):raise ValueError("Source disallows automated access")
            roster=parse(get(s["url"]).decode("utf-8",errors="replace"))
            native=teams.get(H.school_key(s["school"]))
            records.append({**s,"nativeUid":native[0] if native else None,"status":"published-list-parsed","fullRosterVerified":False,"players":roster})
            if not native:continue
            uid,name=native;pool={}
            for p in roster:
                pos=H.pos(p["position"].upper().rstrip("&"))
                if pos=="NG":pos="NT"
                if not pos:continue
                pid="archive:"+str(uid)+":"+H.norm(p["first"]+" "+p["last"])
                pool[pid]=[pid,p["first"],p["last"],pos,H.age(p["class"] or "")]
            lineup=H.lineup(pool)
            if lineup:
                packs.append([uid,1998,name,s["url"],lineup])
        except Exception as e:issues.append({**s,"status":"unavailable","reason":str(e)})
    counts=Counter(r["division"] for r in membership)
    parsed=Counter(r["division"] for r in records)
    # The archive itself can omit lower-division historical schools.
    # Never use the number of source rows as a certified national denominator.
    manifest={"year":1998,"membershipSource":MEMBERSHIP,"membershipSourceCounts":dict(counts),"membershipError":membership_error,"membershipComplete":False,"fullRosterVerified":False,"coachModeReady":False,"parsedRosterCounts":dict(parsed),"schools":membership,"rosters":records,"unavailable":issues}
    out.mkdir(parents=True,exist_ok=True)
    (out/"historical-1998-rosters.json").write_text(json.dumps(manifest,ensure_ascii=True,separators=(",",":")),encoding="utf-8")
    (out/"expansion-archive-1998.js").write_text("window.RBUArchive1998="+json.dumps(packs,ensure_ascii=True,separators=(",",":"))+";\n",encoding="utf-8")
    print("1998 archive audit: historical membership source counts",dict(counts),"published roster pages parsed",dict(parsed),"new playable selections",len(packs),"unavailable",len(issues))
    if membership_error:print("Membership error:",membership_error)
    for issue in issues:print("Roster issue:",issue["school"],issue["reason"])
def main():
    p=argparse.ArgumentParser();p.add_argument("--game",type=Path,required=True);p.add_argument("--output",type=Path,required=True);a=p.parse_args()
    registry=json.loads(Path(__file__).with_name("historical-1998-sources.json").read_text())
    audit(registry,a.game,a.output)
if __name__=="__main__":main()
