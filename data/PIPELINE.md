# Saylo Data Pipeline

Python 3.10+, standard library only. Run from repository root:

```bash
python3 tools/build_corpus.py --manifest data/import_manifest.json --output build/corpus.sqlite
```

The manifest starts with all external sources held. No external content is bundled. For an approved source, provide id, url, version, author, license, license_url, file (relative to manifest), sha256, status=approved and redistribution_reviewed=true. Approval is a human review gate, not a legal determination by the script.

Input is UTF-8 JSONL: each record contains kind, english, optional turkish, item_id, author, modifications (use 'none' if unchanged), and optionally license matching the source. Split mixed-license data by license. Keep original upstream notices and license texts separately. The pipeline validates hashes and required fields, deduplicates normalized bilingual entries, and preserves multiple provenance links. All imported records default to pending editorial review. Output is separate from the existing app database and not automatically shipped. Source-specific adapters, editorial approval and mobile integration are subsequent steps.

## Dictionary adapters

Source archives: https://sourceforge.net/projects/freedict/files/eng-tur/ and https://kaikki.org/dictionary/rawdata.html . Download manually, verify the exact release, copyright notices, attribution and license obligations before enabling import. Extract FreeDict archive to TEI XML; Kaikki accepts JSONL or .gz.

```bash
python3 tools/adapt_dictionaries.py freedict --input /path/eng-tur.tei --output build/freedict.jsonl --author 'EXACT RELEASE ATTRIBUTION' --wordlist data/starter_lemmas.txt
python3 tools/adapt_dictionaries.py kaikki --input /path/english.jsonl.gz --output build/kaikki.jsonl --author 'EXACT RELEASE ATTRIBUTION' --wordlist data/starter_lemmas.txt
python3 -m unittest discover -s tools -p 'test_*.py'
```

Keep original files, exact dump version, release license notices and source-page attribution. Output is review-only; do not approve the manifest until redistribution requirements are satisfied. The current corpus builder retains bilingual pairs and provenance IDs but does not yet persist optional POS, sense, tags or page URL fields; keep the adapter output for future migration. Do not infer equivalent senses from identical spelling. These adapters have synthetic fixtures, not verified full-dump execution.
