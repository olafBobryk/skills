#!/usr/bin/env node
// Leak scan: run before every push. Fails on personal names, client slugs,
// home paths or phone-number-like strings anywhere in the repo except .git.
//
// The names and slugs are stored as SHA-256 hashes so this public file does
// not list them. Each line is lowercased and every substring of 4 to 13
// characters is hashed and compared, so matching is a case-insensitive
// substring match, as if the terms were written here in plain text.
//
// Usage: node scripts/leak-scan.mjs [dir]   (default: the repo root)

import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..");

const DENY_HASHES = new Set([
  "2f33612b18aa8b5e912e473363570276f8ead9346eca4c29adce692258f7debe",
  "97502919b941765dbd0bea4c668f0882c9a9253f5c0b5c5f6fe3ace185bb45ca",
  "57d6715037b47f12b93f76efccb14d6f606c0f5b312fc677dd1f1c933b1e6abc",
  "f71b158fb91a9b99070f3a93a75d04538428a6008c7a5b310f9042bb7f8346ad",
  "b0dd6601c006605323fa7ef19c2c018801643f881383ecdd8be82d6eed6bc489",
  "433b6f2e8e92188ba4876239456125619249bcc59981f30c7b05d1410f84ccef",
  "ab3b2c3d6646d1946ef0af8090931812579e340dd8034d8b3c9d4de59cf77360",
  "663821e85512b20dc95cb46eada78de37830d689ece0ea97fcba89685db19e9c",
  "ce24bd1846d75f9b217cd92fba9fef1a5930119db49afd8193973743bf4e0278",
]);
const MIN_LEN = 4;
const MAX_LEN = 13;

const PLAIN_PATTERNS = [
  ["home path", /\/Users\//],
  ["phone number", /\+?\d[\d \-]{8,}\d/],
];

// The repo's own public slug, used in install lines.
const ALLOWED = "olafbobryk/skills";
// SHA-256 hashes (like the list above) are not phone numbers.
const HASH = /\b[0-9a-f]{64}\b/g;

const sha = (s) => createHash("sha256").update(s).digest("hex");

function deniedTerm(line) {
  const text = line.toLowerCase().split(ALLOWED).join(" ");
  for (let len = MIN_LEN; len <= MAX_LEN; len++) {
    for (let i = 0; i + len <= text.length; i++) {
      const piece = text.slice(i, i + len);
      if (DENY_HASHES.has(sha(piece))) return piece;
    }
  }
  return null;
}

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.isFile()) yield path;
  }
}

const hits = [];
for (const file of walk(root)) {
  const rel = relative(root, file);
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    // The licence names its copyright holder; that line is expected.
    if (rel === "LICENSE" && /^Copyright /.test(line)) return;
    const term = deniedTerm(line);
    if (term) hits.push(`${rel}:${index + 1}: denied term "${term}"`);
    for (const [label, pattern] of PLAIN_PATTERNS) {
      const match = line.replace(HASH, " ").match(pattern);
      if (match) hits.push(`${rel}:${index + 1}: ${label} "${match[0]}"`);
    }
  });
}

if (hits.length > 0) {
  console.error(hits.join("\n"));
  console.error(`leak-scan: ${hits.length} hit(s)`);
  process.exit(1);
}
console.log("leak-scan: clean");
