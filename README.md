# Psychopathology in Relation

An interactive English-Chinese psychopathology terminology explorer for the
TRAN3620 final project. The primary analysis compares translation technique
across all 500 records, while equivalence patterns and selected suffix families
provide secondary comparisons.

## Local preview

```sh
python3 -m http.server 4173
```

Open <http://127.0.0.1:4173/>.

## Structure

- `index.html`: corpus explorer with Technique Chord, Pattern Rings,
  a Technique × Equivalence Pattern Heatmap, the -mania feature, the
  Translation Decision Challenge, and the Corpus Data Grid
- `report.html`: bilingual learning report
- `codebook.html`: bilingual v0.6 codebook and references
- `ai.html`: bilingual AI use declaration
- `data/corpus.json`: 500-record fixed-seed corpus

The site is static and has no runtime dependencies.

The Corpus Data Grid can sort by translation technique, filter by equivalence pattern
structure, and open a record's English or Chinese term as a searchable URL
state. CSV export contains only the records in the current filtered view.

## Data

Source: National Academy for Educational Research, 樂詞網, 精神病理學.
The source ODS contains 1,067 records. The site uses the supplied 500-record
sample (`seed = 2026`) and records the source ID, source text, target text,
sampling date, and seed provenance.

The author manually checked 50 of the 500 records against the original NAER
entries. The sample used seed `20261208` and a seeded Fisher-Yates shuffle
without replacement. Forty-two records were correct and eight technique labels
were corrected. Those 50 records now have `human_checked = yes`; the remaining
450 records are still marked `no`.

Sensitive-content tags are keyword-based screening aids. They are hidden by
default and must still be reviewed by the author. The site contains historical
terminology, not clinical guidance, patient records, or personal data.

## Deployment

1. Create a public GitHub repository.
2. Upload the repository contents with `index.html` at the root.
3. In Settings > Pages, deploy from the `main` branch and root folder.
4. Replace this README with the final repository URL and deployed site URL.

