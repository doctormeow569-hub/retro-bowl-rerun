import importlib.util,unittest,json
from pathlib import Path
S=importlib.util.spec_from_file_location("archive",Path(__file__).with_name("import-1998-archive.py"))
A=importlib.util.module_from_spec(S);S.loader.exec_module(A)
class ArchiveTests(unittest.TestCase):
    def test_table(self):
        html="<title>1998 Football Roster</title><table><tr><th>No.</th><th>Name</th><th>Pos.</th><th>Yr.</th></tr>"+ "".join(f"<tr><td>{i}</td><td>Player Name{i}</td><td>QB</td><td>Sr.</td></tr>" for i in range(30))+"</table>"
        self.assertEqual(len(A.parse(html)),30)
        self.assertEqual(A.parse(html)[0]["position"],"QB")
        self.assertEqual(A.parse(html)[0]["jersey"],"0")
        self.assertIsNone(A.parse(html)[0]["height"])
        self.assertEqual(len(A.parse(html.replace("<td>QB</td>","<td></td>"))),30)
        self.assertIsNone(A.parse(html.replace("<td>QB</td>","<td></td>"))[0]["position"])
        with self.assertRaises(ValueError):A.parse(html.replace("1998","2025"))
        with self.assertRaises(ValueError):A.parse("<title>1998 Football Roster</title>")
    def test_division_two_leads(self):
        rows=json.loads(Path(__file__).with_name("historical-1998-d2-membership-leads.json").read_text())
        self.assertGreater(len(rows),120)
        self.assertEqual(len(rows),len({r["school"] for r in rows}))
        self.assertTrue(all(r["division"]=="D2" and "verification required" in r["membershipEvidence"] for r in rows))
        for school in ["Nebraska-Omaha","Morris Brown","Western Washington","UMass Lowell","North Dakota State"]:
            self.assertIn(school,{r["school"] for r in rows})
if __name__=="__main__":unittest.main()
