"""Build a compact 2025 football stat index from the CC0 NCAA roster dataset.
Source DOI: https://doi.org/10.57967/hf/9512
Only football identities and published season stats are emitted; no personal bio data.
"""
import argparse, csv, io, json, urllib.request
from pathlib import Path

REV = "00548eb1acc3e7d0d459830b05a1e67d8a2c04c4"
BASE = "https://raw.githubusercontent.com/Dharit13/NCAA_2025-26-Season-Dataset/" + REV + "/by_sport/football/"
FIELDS = {"gp":"GAMES","pass_cmp":"COMPLETIONS","pass_att":"PASS ATT","pass_yds":"PASS YDS","pass_td":"PASS TD","pass_int":"INT","rush_att":"CARRIES","rush_yds":"RUSH YDS","rush_td":"RUSH TD","rec":"CATCHES","rec_yds":"REC YDS","rec_td":"REC TD","tackles_solo":"SOLO TACKLES","tackles_tot":"TACKLES","tfl":"TFL","sacks":"SACKS","def_int":"DEF INT","pbu":"PBU","fgm":"FG MADE","fga":"FG ATT","punts":"PUNTS","punt_avg":"PUNT AVG"}

def read(name, folder=None):
    if folder:
        with (folder / name).open(encoding="utf-8-sig", newline="") as f:
            return list(csv.DictReader(f))
    req = urllib.request.Request(BASE + name, headers={"User-Agent":"RetroBowlExpansionStats/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return list(csv.DictReader(io.TextIOWrapper(r, encoding="utf-8-sig")))

def convert(rosters, stats):
    byid = {}
    for row in rosters:
        if row.get("athlete_id") and row.get("school") and row.get("season") == "2025":
            byid.setdefault(row["athlete_id"], []).append(row)
    out = []
    for row in stats:
        matches = byid.get(row.get("athlete_id"), [])
        if len(matches) != 1:
            continue
        p = matches[0]
        fields = []
        for col, label in FIELDS.items():
            value = row.get(col, "").strip()
            if not value:
                continue
            try:
                n = float(value)
                if not __import__("math").isfinite(n):
                    continue
                fields.append([label, int(n) if n.is_integer() else n])
            except ValueError:
                continue
        name = " ".join(filter(None, [p.get("first_name"), p.get("last_name")])).strip()
        if name and fields:
            out.append([p["school"], name, 2025, p.get("position_group") or "", fields, p.get("source_url") or "", False])
    return out

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--input", type=Path)
    args = parser.parse_args()
    rows = convert(read("all.csv", args.input), read("stats.csv", args.input))
    if not rows or (not args.input and len(rows) < 25000):
        raise SystemExit("Incomplete NCAA data; refusing to silently publish an empty index")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text("window.RBUCollegeSeasonStats="+json.dumps(rows, ensure_ascii=True, separators=(",", ":"))+";\n", encoding="utf-8")
    print("Published", len(rows), "stat rows across", len({r[0] for r in rows}), "schools")

if __name__ == "__main__":
    main()
