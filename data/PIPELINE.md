# Saylo Data Pipeline

Python 3.10+, standard library only. Run from repository root:

```bash
python3 tools/build_corpus.py --manifest data/import_manifest.json --output build/corpus.sqlite
```

The manifest starts with all external sources held. No external content is bundled. For an approved source, provide id, url, version, author, license, license_url, file (relative to manifest), sha256, status=approved and redistribution_reviewed=true. Approval is a human review gate, not a legal determination by the script.

Input is UTF-8 JSONL: each record contains kind, english, optional turkish, item_id, author, modifications (use 'none' if unchanged), and optionally license matching the source. Split mixed-license data by license. Keep original upstream notices and license texts separately. The pipeline validates hashes and required fields, deduplicates normalized bilingual entries, and preserves multiple provenance links. All imported records default to pending editorial review. Output is separate from the existing app database and not automatically shipped. Source-specific adapters, editorial approval and mobile integration are subsequent steps.
