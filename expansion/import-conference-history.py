"""Retain sourced yearly conference membership for the future native historical
alignment adapter. This source is not an independently complete NCAA inventory.
Do not guess native IDs for obsolete conferences or map teams across divisions.
"""
import csv,hashlib,io,json,urllib.request,argparse
from pathlib import Path
BASE="https://github.com/sportsdataverse/sportsdataverse-data/releases/download/cfb_groups/"
FILES={"cfb_group_seasons.csv":"2a7d7fb530633427a580c9f1b0cf3338747e30ef9f77e946ffb78433bee7e21a","cfb_team_group_seasons.csv":"46b3d1aec0807ed8c0bfcb3059d8544a6846d5982560643967436bbc111f335f"}
def load(name):
    with urllib.request.urlopen(urllib.request.Request(BASE+name,headers={"User-Agent":"RetroBowlExpansion/1.0"}),timeout=60) as r:b=r.read()
    if hashlib.sha256(b).hexdigest()!=FILES[name]:raise ValueError("Historical source checksum changed")
    reader=csv.DictReader(io.StringIO(b.decode("utf-8-sig")))
    rows=[r for r in reader if str(r.get("season","")).isdigit() and 1998<=int(r["season"])<=2026]
    return reader.fieldnames,rows
def main():
    p=argparse.ArgumentParser();p.add_argument("--output",type=Path,required=True);a=p.parse_args()
    sources={};data={}
    for name in FILES:
        fields,rows=load(name);data[name]=rows;sources[name]={"url":BASE+name,"sha256":FILES[name],"fields":fields,"rows":len(rows)}
    if not all(x["rows"] for x in sources.values()):raise ValueError("Historical membership archive empty")
    out={"sources":sources,"data":data,"verifiedComplete":False,"nativeAdapterImplemented":False}
    a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(out,separators=(",",":"),ensure_ascii=True))
    print("Historical alignment archive:",json.dumps(sources,sort_keys=True))
if __name__=="__main__":main()
