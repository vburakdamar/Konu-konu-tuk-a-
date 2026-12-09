"""Build a separate, provenance-preserving SQLite educational corpus.
Python 3.10+, standard library only. No network requests.
"""
import argparse
import hashlib
import json
import pathlib
import sqlite3
import tempfile
import unicodedata

LICENSES = {"MIT", "CC0-1.0", "CC-BY-4.0", "CC-BY-2.0-FR", "CC-BY-SA-4.0", "GPL-2.0-or-later", "GPL-3.0-or-later"}
KINDS = {"word", "verb", "collocation", "phrasal_verb", "phrase", "example", "root", "pronunciation"}

def required(obj, key):
    value = obj.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Missing or empty {key}")
    return value.strip()

def normalize(value):
    return " ".join(unicodedata.normalize("NFKC", value).casefold().split())

def build(manifest, output):
    manifest = pathlib.Path(manifest)
    output = pathlib.Path(output)
    sources = json.loads(manifest.read_text(encoding="utf-8"))["sources"]
    output.parent.mkdir(parents=True, exist_ok=True)
    counts = {"sources": 0, "records": 0, "duplicates": 0, "held": 0}
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        staged = pathlib.Path(tmp) / "corpus.sqlite"
        db = sqlite3.connect(staged)
        try:
            db.executescript("""
                PRAGMA foreign_keys=ON;
                CREATE TABLE sources(id TEXT PRIMARY KEY,url TEXT NOT NULL,version TEXT NOT NULL,author TEXT NOT NULL,license TEXT NOT NULL,license_url TEXT NOT NULL,sha256 TEXT NOT NULL);
                CREATE TABLE entries(id INTEGER PRIMARY KEY,kind TEXT NOT NULL,english TEXT NOT NULL,turkish TEXT NOT NULL,normalized_en TEXT NOT NULL,normalized_tr TEXT NOT NULL,review_status TEXT NOT NULL DEFAULT 'pending',UNIQUE(kind,normalized_en,normalized_tr));
                CREATE TABLE provenance(entry_id INTEGER REFERENCES entries(id),source_id TEXT REFERENCES sources(id),item_id TEXT NOT NULL,author TEXT NOT NULL,modifications TEXT NOT NULL,PRIMARY KEY(entry_id,source_id,item_id));
            """)
            for source in sources:
                if source.get("status") != "approved":
                    counts["held"] += 1
                    continue
                sid = required(source,"id")
                license_id = required(source,"license")
                if license_id not in LICENSES:
                    raise ValueError(f"{sid}: unsupported license")
                if source.get("redistribution_reviewed") is not True:
                    raise ValueError(f"{sid}: redistribution review required")
                raw_path = manifest.parent / required(source,"file")
                raw = raw_path.read_bytes()
                digest = hashlib.sha256(raw).hexdigest()
                if digest != required(source,"sha256"):
                    raise ValueError(f"{sid}: SHA256 mismatch")
                db.execute("INSERT INTO sources VALUES (?,?,?,?,?,?,?)",(sid,required(source,"url"),required(source,"version"),required(source,"author"),license_id,required(source,"license_url"),digest))
                counts["sources"] += 1
                for line_no,line in enumerate(raw.decode("utf-8").splitlines(),1):
                    if not line.strip():
                        continue
                    try:
                        item=json.loads(line)
                        kind=required(item,"kind")
                        if kind not in KINDS:
                            raise ValueError("Invalid kind")
                        en=required(item,"english")
                        tr=item.get("turkish","")
                        if not isinstance(tr,str):
                            raise ValueError("Invalid turkish")
                        tr=tr.strip()
                        item_id=required(item,"item_id")
                        author=required(item,"author")
                        modifications=required(item,"modifications")
                        if item.get("license",license_id)!=license_id:
                            raise ValueError("Mixed licenses must be split into separate manifest sources")
                        key=(kind,normalize(en),normalize(tr))
                        cur=db.execute("INSERT OR IGNORE INTO entries(kind,english,turkish,normalized_en,normalized_tr) VALUES (?,?,?,?,?)",(kind,en,tr,key[1],key[2]))
                        counts["records" if cur.rowcount else "duplicates"]+=1
                        entry_id=db.execute("SELECT id FROM entries WHERE kind=? AND normalized_en=? AND normalized_tr=?",key).fetchone()[0]
                        db.execute("INSERT OR IGNORE INTO provenance VALUES (?,?,?,?,?)",(entry_id,sid,item_id,author,modifications))
                    except (ValueError,TypeError,KeyError) as exc:
                        raise ValueError(f"{sid}, line {line_no}: {exc}") from exc
            db.commit()
        finally:
            db.close()
        staged.replace(output)
    return counts

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--manifest",required=True)
    parser.add_argument("--output",required=True)
    args=parser.parse_args()
    print(json.dumps(build(args.manifest,args.output),ensure_ascii=False))
