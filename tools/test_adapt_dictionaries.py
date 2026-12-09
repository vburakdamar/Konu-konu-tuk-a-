import json
import gzip
import tempfile
import unittest
from pathlib import Path
from adapt_dictionaries import freedict, kaikki

class AdapterTests(unittest.TestCase):
    def test_tei(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"test.tei"
            p.write_text('<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><entry xml:id="e1"><form><orth>walk</orth></form><sense><cit type="trans" xml:lang="tr"><quote>yürümek</quote></cit><cit type="trans" xml:lang="de"><quote>gehen</quote></cit></sense></entry></body></text></TEI>',encoding="utf-8")
            rows=list(freedict(p,"fixture",{"walk"}))
            self.assertEqual([(r["english"],r["turkish"]) for r in rows],[("walk","yürümek")])
            self.assertEqual(list(freedict(p,"fixture",{"run"})),[])
    def test_kaikki(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"test.jsonl.gz"
            with gzip.open(p,"wt",encoding="utf-8") as f:
                f.write(json.dumps(dict(word="walk",lang_code="en",pos="verb",translations=[dict(code="tr",word="yürümek"),dict(lang_code="tr",word="gezmek"),dict(code="de",word="gehen")]))+"\n")
                f.write(json.dumps(dict(word="walk",lang_code="de",translations=[dict(code="tr",word="test")]))+"\n")
            self.assertEqual([r["turkish"] for r in kaikki(p,"fixture",{"walk"})],["yürümek","gezmek"])

if __name__=="__main__":
    unittest.main()
