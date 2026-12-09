import hashlib
import json
import pathlib
import sqlite3
import tempfile
import unittest
from build_corpus import build

class PipelineTests(unittest.TestCase):
    def test_dedup_and_provenance(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=pathlib.Path(tmp)
            records=[dict(kind="word",english=e,turkish="gitmek",item_id=str(i),author="fixture",modifications="none") for i,e in enumerate(["Go"," go "])]
            raw="\n".join(json.dumps(r) for r in records).encode()
            (p/"input.jsonl").write_bytes(raw)
            source=dict(id="fixture",url="https://example.com",version="1",author="fixture",license="CC0-1.0",license_url="https://creativecommons.org/publicdomain/zero/1.0/",file="input.jsonl",sha256=hashlib.sha256(raw).hexdigest(),status="approved",redistribution_reviewed=True)
            (p/"manifest.json").write_text(json.dumps({"sources":[source,{"id":"held","status":"hold"}]}))
            result=build(p/"manifest.json",p/"output.sqlite")
            self.assertEqual(result,dict(sources=1,records=1,duplicates=1,held=1))
            with sqlite3.connect(p/"output.sqlite") as db:
                self.assertEqual(db.execute("SELECT COUNT(*) FROM provenance").fetchone()[0],2)
            source["sha256"]="invalid"
            (p/"manifest.json").write_text(json.dumps({"sources":[source]}))
            with self.assertRaises(ValueError):
                build(p/"manifest.json",p/"output.sqlite")

if __name__=="__main__":
    unittest.main()
