# Machine-checkable data quality

`validate.mjs` checks the things a machine can be sure about. It does not check
horticulture — the README's warning about wiki-level reliability stands, and
nothing here touches it.

```bash
node validate.mjs          # report
node validate.mjs --json   # for CI
```

Exits non-zero on `ERROR`-level findings only.

## What the checks mean

| Check | Level | What it means |
|---|---|---|
| `duplicate-slug`, `missing-required` | error | structural — currently clean |
| `companion-suffix-artifact` | error | a companion points at `dill-1` while `dill` exists |
| `binomial-is-family` | error | first word ends in `-aceae`, so it names a family |
| `singular-plural-pair` | warn | two records look like one crop under two slugs |
| `identical-description` | warn | byte-identical prose on separate records |
| `implausible-measurement` | warn | a value no growing plant can have |
| `binomial-case` | warn | genus lowercase, or species epithet capitalised |
| `companion-unresolved` | info | companion names a crop with no record — expected, and the README documents it |
| `companion-one-directional` | info | recorded on one side only; may be faithful to the wiki |

`companion-unresolved` is deliberately *not* an error. A wiki naming a crop that
was never archived is data, not a defect.

## Open items that need a human

The checker flags these; none are fixed here, because each needs a judgement
call about the archived source rather than a rule.

**Four singular/plural pairs.** `carrot`/`carrots`, `pea`/`peas`,
`cherry-tomato`/`cherry-tomatoes`, `heirloom-tomato`/`heirloom-tomatoes`. In
every pair only the singular has inbound companion references, so the plural
looks droppable — except that **the better data is not consistently on the
newer capture**:

- `carrots` (2016) has a 20-character description, `heightCm: 1` and
  `rowSpacingCm: 1`. `carrot` (2024) is complete. Newer wins.
- `heirloom-tomato` (2025) carries `spread/row/height` of `10/10/10`, while
  `heirloom-tomatoes` (2019) has `45/100/120`. Older wins, and the 2025 record
  is the one that looks like a placeholder someone typed over.

So merging these is field-by-field, not record-by-record.

**`human-being`.** *Homosapien*, `sowingMethod: "Love"`, `spreadCm: 0`. A wiki
joke that outlived the wiki; it survived the 13-entry prune. Its Wayback URL is
real, so it is faithfully rescued — the question is only whether a joke belongs
in a dataset people will script against.

**Zero and near-zero measurements.** `phacelia` height 0, `luffa` spread 0,
`water-chestnut` row spacing 0, `dragon-fruit` spread 1, `onion` height 1.
These read as "field was present but empty" rather than measurements. A
distinction between absent and zero would let downstream users tell them apart.

**Row spacing narrower than a quarter of spread** (12 records, e.g. `yam` at
75 cm rows for 1500 cm spread). Some are legitimate — trellised or intensively
grown crops really do get planted tighter than they spread — so this stays a
warning, not an error.

**`morning-glory`** has `binomialName: "Convolvulaceae"`, which is the family.
*Ipomoea* is the genus, but which species depends on which morning glory the
page meant, so it needs the archived page rather than a guess.

## Not covered

Nothing here validates `sun`, `sowingMethod`, `growingDegreeDays` or the prose.
`sowingMethod` in particular is free text — 183 distinct strings across 282
records — so it can be checked for presence but not for meaning.
