# OpenFarm Crops, Rescued

**340 structured crop records recovered from the Wayback Machine after OpenFarm.cc shut down. CC0, like the original. Take it, build with it, no permission needed.**

## What this is

[OpenFarm.cc](https://github.com/openfarmcc/OpenFarm) was an open-source growing-guide wiki. It shut down in April 2025. The code was MIT and the data was CC0, but no public data dump was ever released ([people had been asking since 2017](https://github.com/openfarmcc/OpenFarm/issues/940)). When the servers went dark, the data effectively stopped existing anywhere.

This repository is what could be recovered. I scraped the Wayback Machine's latest captures of every archived `openfarm.cc/en/crops/*` page (358 pages), parsed them back into structured records, and then curated the result: 13 junk or duplicate entries pruned, obviously wrong identifications removed, and 4 binomial-name typos fixed. What's left is 340 crops.

Every record carries a `source` block with the exact Wayback capture URL it was rebuilt from, so you can audit any entry against the archived original.

## Honest quality warning

Read this before you build anything on top of it.

OpenFarm's own founder was candid when I asked about a dump: the dataset degraded over the years, because casual users edited entries without realizing they were editing a global resource. I found some of that myself during curation (ragweed filed under tansy, a catalpa tree filed as a bean, both pruned). The binomial names were cross-checked against [GrowStuff](https://www.growstuff.org/)'s curated scientific names, which caught the typos, but the prose descriptions, spacing figures, and especially the **companion-planting entries** are only as good as the wiki edits they came from.

Treat this as a useful scaffold, not an authority. **Never use it for edibility, foraging, or plant-safety decisions.**

(GrowStuff's own data is not included here. It's CC-BY-SA, this set is CC0, and mixing them would change the license. GrowStuff is alive and actively maintained, go support them.)

## What's in a record

```json
{
  "slug": "acorn-squash",
  "name": "Acorn Squash",
  "binomialName": "Cucurbita pepo",
  "taxon": "Species",
  "description": "Dark green and/or orange to yellow patterned rind...",
  "sun": "Full Sun",
  "sowingMethod": "seeds",
  "spreadCm": 150,
  "rowSpacingCm": 60,
  "heightCm": 30,
  "companions": ["borage", "corn"],
  "source": {
    "origin": "OpenFarm.cc",
    "license": "CC0-1.0",
    "waybackUrl": "https://web.archive.org/web/20230928032728/https://openfarm.cc/en/crops/acorn-squash",
    "captured": "20230928"
  }
}
```

Field coverage across the 340 records (not every archived page had every field):

| Field | Records |
|---|---|
| `slug`, `name`, `source` | 340 |
| `description` | 330 |
| `binomialName` | 305 |
| `sun` | 284 |
| `sowingMethod` | 282 |
| `heightCm` | 268 |
| `rowSpacingCm` | 245 |
| `taxon` | 228 |
| `spreadCm` | 222 |
| `companions` | 134 |
| `tags` | 42 |
| `growingDegreeDays` | 35 |

Units are metric (centimeters). `companions` values are slugs that may or may not exist as records in this set.

## Corrections welcome

If you actually grow these things and spot data that's wrong, open an issue or a PR. Corrections from real gardens are worth more than anything I can scrape. The set is also browsable with search at [homesteaderlabs.com/kb](https://www.homesteaderlabs.com/kb/), which is my site and the reason this recovery happened.

## License

[CC0 1.0 Universal](LICENSE). Public domain dedication, same as the original OpenFarm data. No attribution required, though a link back to this repo helps corrections find their way home.
