"""Convert local FreeDict TEI or English Wiktextract JSONL into review-only JSONL.
No download, publishing or automatic license approval.
"""
import argparse
import gzip
import json
import pathlib
import xml.etree.ElementTree as ET

def local(tag):
    return tag.rsplit("}",1)[-1]

def value(node):
    return " ".join("".join(node.itertext()).split())

def allowed(word, words):
    return bool(word) and (words is None or word.casefold() in words)

def record(en,tr,item_id,author,**metadata):
    return dict(kind="word",english=en,turkish=tr,item_id=item_id,author=author,
                modifications="Extracted bilingual pair; editorial review pending",**metadata)

def freedict(path,author,words=None):
    entry_no=0
    stack=[]
    for event,node in ET.iterparse(path,events=("start","end")):
        if event=="start":
            stack.append(node)
            continue
        if local(node.tag)=="entry":
            entry_no+=1
            forms=[f for f in node if local(f.tag)=="form" and f.get("type","lemma")=="lemma"]
            heads=[value(o) for f in forms for o in f if local(o.tag)=="orth"]
            eid=node.get("{http://www.w3.org/XML/1998/namespace}id") or str(entry_no)
            for si,sense in enumerate(n for n in node.iter() if local(n.tag)=="sense"):
                for ci,cit in enumerate(n for n in sense if local(n.tag)=="cit" and n.get("type") in ("trans","translation")):
                    lang=cit.get("{http://www.w3.org/XML/1998/namespace}lang")
                    if lang not in (None,"tr","tur"):
                        continue
                    for qi,q in enumerate(n for n in cit if local(n.tag)=="quote"):
                        tr=value(q)
                        for hi,en in enumerate(heads):
                            if tr and allowed(en,words):
                                yield record(en,tr,f"{eid}:{si}:{ci}:{qi}:{hi}",author)
            if len(stack)>1:
                stack[-2].remove(node)
        stack.pop()

def kaikki(path,author,words=None):
    opener=gzip.open if str(path).endswith(".gz") else open
    with opener(path,"rt",encoding="utf-8") as stream:
        for line_no,line in enumerate(stream,1):
            if not line.strip():
                continue
            entry=json.loads(line)
            en=entry.get("word","")
            if entry.get("lang_code")!="en" or not isinstance(en,str) or not allowed(en,words):
                continue
            groups=[("entry",entry.get("translations",[]))]
            groups.extend((f"sense-{i}",s.get("translations",[])) for i,s in enumerate(entry.get("senses",[])))
            for group,translations in groups:
                for i,t in enumerate(translations):
                    if (t.get("lang_code") or t.get("code"))!="tr":
                        continue
                    tr=t.get("word")
                    if not isinstance(tr,str) or not tr.strip():
                        continue
                    yield record(en,tr.strip(),f"{line_no}:{group}:{i}",author,
                                 pos=entry.get("pos",""),sense=t.get("sense",""),
                                 source_page="https://en.wiktionary.org/wiki/"+__import__("urllib.parse",fromlist=["quote"]).quote(en,safe=""),
                                 tags=t.get("tags",[]))

def main():
    p=argparse.ArgumentParser()
    p.add_argument("source",choices=["freedict","kaikki"])
    p.add_argument("--input",required=True)
    p.add_argument("--output",required=True)
    p.add_argument("--author",required=True,help="Exact upstream attribution from selected release")
    p.add_argument("--wordlist",help="Optional UTF-8 list of English lemmas, one per line")
    a=p.parse_args()
    words={w.strip().casefold() for w in pathlib.Path(a.wordlist).read_text(encoding="utf-8").splitlines() if w.strip()} if a.wordlist else None
    output=pathlib.Path(a.output)
    if output.resolve()==pathlib.Path(a.input).resolve():
        p.error("Input and output must differ")
    output.parent.mkdir(parents=True,exist_ok=True)
    count=0
    with output.open("w",encoding="utf-8") as out:
        for row in (freedict if a.source=="freedict" else kaikki)(a.input,a.author,words):
            out.write(json.dumps(row,ensure_ascii=False)+"\n")
            count+=1
    print(f"{count} candidate bilingual records; not approved for release")

if __name__=="__main__":
    main()
