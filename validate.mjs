#!/usr/bin/env node
/**
 * Consistency checker for crops.json. No dependencies, no network.
 *
 *   node validate.mjs            human-readable report
 *   node validate.mjs --json     machine-readable, for CI
 *
 * Scope: only things a machine can be sure about — broken cross-references,
 * duplicate records, values outside physical plausibility, malformed binomials.
 * Horticultural correctness is not checkable here and is not attempted.
 */

import { readFileSync } from "node:fs";

const asJson = process.argv.includes("--json");
const crops = JSON.parse(readFileSync(new URL("./crops.json", import.meta.url), "utf8"));
const slugs = new Set(crops.map((c) => c.slug));
const bySlug = new Map(crops.map((c) => [c.slug, c]));
const findings = [];
const add = (level, check, message, items) => findings.push({ level, check, message, items });

/* ---------- 1. structural ---------- */
{
  const seen = new Set();
  const dupes = [];
  for (const c of crops) {
    if (seen.has(c.slug)) dupes.push(c.slug);
    seen.add(c.slug);
  }
  if (dupes.length) add("error", "duplicate-slug", "the same slug appears on more than one record", dupes);

  const missing = crops.filter((c) => !c.slug || !c.name || !c.source?.waybackUrl).map((c) => c.slug ?? "(no slug)");
  if (missing.length) add("error", "missing-required", "record lacks slug, name or source.waybackUrl", missing);
}

/* ---------- 2. companion cross-references ---------- */
{
  const dangling = new Map();
  for (const c of crops)
    for (const target of c.companions ?? [])
      if (!slugs.has(target)) dangling.set(target, [...(dangling.get(target) ?? []), c.slug]);

  // A dangling target that becomes valid by dropping a trailing -1/-2 is a
  // scrape artifact of OpenFarm's duplicate crop pages, not a missing crop.
  const artifacts = [];
  const genuine = [];
  for (const [target, from] of dangling) {
    const base = target.replace(/-\d+$/, "");
    (base !== target && slugs.has(base) ? artifacts : genuine).push({ target, base, from });
  }
  if (artifacts.length)
    add("error", "companion-suffix-artifact", "companion points at a numbered variant of a slug that exists unnumbered",
      artifacts.map((a) => `${a.target} -> ${a.base}  (in ${a.from.join(", ")})`));
  if (genuine.length)
    add("info", "companion-unresolved", "companion names a crop with no record here — expected, README documents it",
      genuine.map((g) => `${g.target}  (in ${g.from.join(", ")})`));

  const oneWay = [];
  for (const c of crops)
    for (const target of c.companions ?? [])
      if (slugs.has(target) && !(bySlug.get(target).companions ?? []).includes(c.slug))
        oneWay.push(`${c.slug} -> ${target}`);
  if (oneWay.length)
    add("info", "companion-one-directional", "companionship recorded on one side only — may be faithful to the wiki", oneWay);

  const self = crops.filter((c) => (c.companions ?? []).includes(c.slug)).map((c) => c.slug);
  if (self.length) add("warn", "companion-self", "record lists itself as a companion", self);
}

/* ---------- 3. duplicate records under two slugs ---------- */
{
  const pairs = [];
  for (const c of crops)
    for (const alt of [`${c.slug}s`, `${c.slug}es`])
      if (slugs.has(alt)) pairs.push([c.slug, alt]);
  if (pairs.length)
    add("warn", "singular-plural-pair", "two records look like the same crop under singular and plural slugs",
      pairs.map(([a, b]) => {
        const inbound = (s) => crops.filter((c) => (c.companions ?? []).includes(s)).length;
        const d = (c) => `spread=${c.spreadCm ?? "-"} row=${c.rowSpacingCm ?? "-"} h=${c.heightCm ?? "-"} desc=${(c.description ?? "").length}ch captured=${c.source?.captured} refs=${inbound(c.slug)}`;
        return `${a} [${d(bySlug.get(a))}]  vs  ${b} [${d(bySlug.get(b))}]`;
      }));

  const byDesc = new Map();
  for (const c of crops) {
    if (!c.description || c.description.length < 80) continue;
    const k = c.description.trim();
    byDesc.set(k, [...(byDesc.get(k) ?? []), c.slug]);
  }
  const shared = [...byDesc.values()].filter((v) => v.length > 1);
  if (shared.length)
    add("warn", "identical-description", "byte-identical description text on more than one record",
      shared.map((v) => v.join(", ")));
}

/* ---------- 4. physical plausibility ---------- */
{
  const bad = [];
  for (const c of crops) {
    const { spreadCm: s, rowSpacingCm: r, heightCm: h } = c;
    if (h != null && h <= 2) bad.push(`${c.slug}: heightCm=${h} — no crop is ${h}cm tall`);
    if (s != null && s <= 1) bad.push(`${c.slug}: spreadCm=${s}`);
    if (r != null && r <= 1) bad.push(`${c.slug}: rowSpacingCm=${r}`);
    if (s != null && r != null && r > 0 && r < s / 4)
      bad.push(`${c.slug}: rowSpacingCm=${r} is under a quarter of spreadCm=${s} — rows would overlap`);
  }
  if (bad.length) add("warn", "implausible-measurement", "value is outside what a growing plant can be", bad);
}

/* ---------- 5. binomial names ---------- */
{
  const withBin = crops.filter((c) => c.binomialName?.trim());
  const genusOnly = withBin.filter((c) => c.binomialName.trim().split(/\s+/).length === 1);
  const familyShaped = withBin.filter((c) => /aceae$/i.test(c.binomialName.trim().split(/\s+/)[0]));
  const lowerGenus = withBin.filter((c) => /^[a-z]/.test(c.binomialName.trim()));
  const upperSpecies = withBin.filter((c) => {
    const [, sp] = c.binomialName.trim().split(/\s+/);
    return sp && /^[A-Z]/.test(sp) && !/^[A-Z]\.$/.test(sp) && sp !== "×";
  });

  if (familyShaped.length)
    add("error", "binomial-is-family", "first word ends in -aceae, so this is a family, not a genus",
      familyShaped.map((c) => `${c.slug}: ${c.binomialName}`));
  if (genusOnly.length)
    add("info", "binomial-genus-only", "genus with no species epithet", genusOnly.map((c) => `${c.slug}: ${c.binomialName}`));
  if (lowerGenus.length)
    add("warn", "binomial-case", "genus should be capitalised", lowerGenus.map((c) => `${c.slug}: ${c.binomialName}`));
  if (upperSpecies.length)
    add("warn", "binomial-case", "species epithet should be lowercase", upperSpecies.map((c) => `${c.slug}: ${c.binomialName}`));
}

/* ---------- report ---------- */
if (asJson) {
  console.log(JSON.stringify({ records: crops.length, findings }, null, 2));
} else {
  const icon = { error: "ERROR", warn: " WARN", info: " INFO" };
  console.log(`crops.json — ${crops.length} records\n`);
  for (const level of ["error", "warn", "info"]) {
    for (const f of findings.filter((x) => x.level === level)) {
      console.log(`${icon[level]}  ${f.check} (${f.items.length}) — ${f.message}`);
      for (const item of f.items) console.log(`        ${item}`);
      console.log("");
    }
  }
  const counts = Object.fromEntries(["error", "warn", "info"].map((l) => [l, findings.filter((f) => f.level === l).reduce((n, f) => n + f.items.length, 0)]));
  console.log(`${counts.error} errors, ${counts.warn} warnings, ${counts.info} informational`);
}

process.exit(findings.some((f) => f.level === "error") ? 1 : 0);
