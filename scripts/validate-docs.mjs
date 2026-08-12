#!/usr/bin/env node

import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const requiredFiles = [
  "README.md",
  "LICENSE",
  "SECURITY.md",
  "CONTRIBUTING.md",
  "CODE_OF_CONDUCT.md",
  "docs/getting-started.md",
  "docs/authentication.md",
  "docs/endpoints.md",
  "docs/schemas.md",
  "docs/errors-and-versioning.md",
  "docs/ethical-use.md",
  "docs/public-release-checklist.md",
  "examples/node-fetch.mjs",
  "examples/README.md",
  ".env.example",
  ".gitignore",
  "package.json",
];

const errors = [];

for (const relative of requiredFiles) {
  try {
    await access(path.join(root, relative));
  } catch {
    errors.push(`Missing required file: ${relative}`);
  }
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(absolute)));
    else files.push(absolute);
  }
  return files;
}

const files = await walk(root);
const textFiles = files.filter((file) =>
  [".md", ".mjs", ".json", ".example", ".gitignore", "LICENSE"].some(
    (suffix) => file.endsWith(suffix),
  ),
);

const forbidden = [
  { pattern: /\/home\/[A-Za-z0-9._-]+\//g, label: "private home-directory path" },
  { pattern: /(?:^|\s)file:\/\//g, label: "local file URI" },
  { pattern: /\b(?:BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY)\b/g, label: "private key" },
  { pattern: /\b(?:ghp|github_pat|sk_live|sk_test)_[A-Za-z0-9_-]{16,}\b/g, label: "token-like value" },
  { pattern: /\bbuckler_(?:id|r_id)=(?!REDACTED\b)[^;\s'"`]+/gi, label: "non-redacted Buckler cookie" },
];

for (const file of textFiles) {
  const relative = path.relative(root, file);
  const content = await readFile(file, "utf8");

  for (const rule of forbidden) {
    rule.pattern.lastIndex = 0;
    if (rule.pattern.test(content)) errors.push(`${relative}: found ${rule.label}`);
  }

  const placeholderWords = [["TO", "DO"], ["TB", "D"], ["FIX", "ME"]].map((parts) =>
    parts.join(""),
  );
  if (placeholderWords.some((word) => new RegExp(`\\b${word}\\b`).test(content))) {
    errors.push(`${relative}: unresolved placeholder marker`);
  }

  if (!file.endsWith(".md")) continue;

  const linkPattern = /!?\[[^\]]*\]\(([^)]+)\)/g;
  for (const match of content.matchAll(linkPattern)) {
    const rawTarget = match[1].trim().replace(/^<|>$/g, "");
    if (!rawTarget || /^(?:https?:|mailto:)/i.test(rawTarget) || rawTarget.startsWith("#")) {
      continue;
    }
    const targetWithoutFragment = rawTarget.split("#", 1)[0];
    if (!targetWithoutFragment) continue;
    const target = path.resolve(path.dirname(file), decodeURIComponent(targetWithoutFragment));
    if (!target.startsWith(`${root}${path.sep}`) && target !== root) {
      errors.push(`${relative}: local link escapes repository: ${rawTarget}`);
      continue;
    }
    try {
      await access(target);
    } catch {
      errors.push(`${relative}: broken local link: ${rawTarget}`);
    }
  }
}

const readme = await readFile(path.join(root, "README.md"), "utf8");
for (const phrase of [
  "unofficial",
  "not affiliated",
  "Next.js page-data routes",
  "not a supported REST API",
  "2026",
  "can drift",
]) {
  if (!readme.toLowerCase().includes(phrase.toLowerCase())) {
    errors.push(`README.md: missing required statement containing “${phrase}”`);
  }
}

if (errors.length) {
  console.error(`Documentation validation failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Documentation validation passed (${requiredFiles.length} required files, ${textFiles.length} text files).`);
}
