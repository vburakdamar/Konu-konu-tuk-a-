"""Review-only coverage report for converted dictionary JSONL files."""
import argparse
import collections
import json
from pathlib import Path

def report(wordlist, inputs):
    words=list(dict.fromkeys(w.strip().casefold() for w in Path(wordlist).read_text(encoding="utf-8").splitlines() if w.strip()))
    result={w:collections.defaultdict(set) for w in words}
    for path in inputs:
        with Path(path).open(encoding="utf-8") as stream:
            for line in stream:
                if not line.strip():
                    continue
                row=json.loads(line)
                en=row["english"].strip().casefold()
                tr=row["turkish"].strip()
                if en in result and tr:
                    result[en][Path(path).name].add(tr)
    details=[]
    for word,sources in result.items():
        sets=list(sources.values())
        details.append({"lemma":word,"candidates_by_file":{k:sorted(v) for k,v in sources.items()},"exact_overlap":sorted(set.intersection(*sets)) if len(sets)>1 else [],"review_status":"pending"})
    return {"target_count":len(words),"covered_count":sum(bool(x["candidates_by_file"]) for x in details),"missing":[x["lemma"] for x in details if not x["candidates_by_file"]],"records":details}

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--wordlist",required=True)
    p.add_argument("--input",nargs="+",required=True)
    p.add_argument("--output",required=True)
    a=p.parse_args()
    out=Path(a.output)
    if out.resolve() in {Path(x).resolve() for x in [a.wordlist,*a.input]}:
        p.error("Output must differ from input files")
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(report(a.wordlist,a.input),ensure_ascii=False,indent=2),encoding="utf-8")
