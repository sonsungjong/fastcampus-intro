#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const DEFAULT_ALL_TARGETS = ["src/app", "src/components", "src/styles"];
const FRONTEND_PREFIXES = ["src/app/", "src/components/", "src/styles/"];
const TOKENS_CSS_REL = "src/styles/tokens.css";
const SCANNABLE_EXTENSIONS = new Set([".ts", ".tsx", ".css"]);
const FORBIDDEN_ABBREVIATIONS = new Set([
  "bg",
  "txt",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
]);

function printHelp() {
  process.stdout.write(
    [
      "Usage: node .agents/skills/frontend-qa/scripts/audit-tokens.mjs [options] [paths...]",
      "",
      "Audits ONLY git-changed frontend source files (.ts, .tsx, .css) against src/styles/tokens.css by default.",
      "Includes src/app/** (excluding src/app/api/**), src/components/**, and src/styles/** (excluding tokens.css and test files).",
      "",
      "Options:",
      "  --changed      (Default) Scan git working tree changes (staged + unstaged + untracked),",
      "                 or HEAD~1..HEAD if the working tree has no changes",
      "  --base <ref>   Scan git diff <ref>...HEAD combined with working tree changes",
      "  --all          Opt-in scan across all frontend files under src/app, src/components, src/styles",
      "  --help, -h     Show this help message and exit",
      "",
      "Rules checked:",
      "  [DS-1A] Hardcoded color literal (#hex, rgb/rgba, hsl/hsla)",
      "  [DS-1B] Tailwind arbitrary visual value (bg-[...], text-[...], p-[...], etc.)",
      "  [DS-1C] Raw Tailwind palette bypass (bg-zinc-*, text-gray-*, border-red-*, etc.)",
      "  [DS-2A] Direct Tier 1 primitive reference (--fcstore-primitive-*) outside tokens.css",
      "  [DS-2B] Undefined var(--fcstore-*) reference not declared in src/styles/tokens.css",
      "  [DS-2C] Forbidden KRDS abbreviation (bg, txt, xs, sm, md, lg, xl) in --fcstore-* declaration",
      "",
    ].join("\n"),
  );
}

function toPosixRel(absPath, rootDir) {
  return path.relative(rootDir, absPath).replace(/\\/g, "/");
}

function isFrontendTargetRel(relPosix) {
  if (!FRONTEND_PREFIXES.some((prefix) => relPosix.startsWith(prefix))) {
    return false;
  }
  if (relPosix.startsWith("src/app/api/")) return false;
  if (relPosix === TOKENS_CSS_REL) return false;
  if (/\.(test|spec)\.(ts|tsx)$/.test(relPosix)) return false;
  return SCANNABLE_EXTENSIONS.has(path.extname(relPosix));
}

function isExcludedExplicitFile(absPath, rootDir) {
  const rel = toPosixRel(absPath, rootDir);
  if (rel === TOKENS_CSS_REL) return true;
  if (/\.(test|spec)\.(ts|tsx)$/.test(rel)) return true;
  return !SCANNABLE_EXTENSIONS.has(path.extname(absPath));
}

function runGitLines(args, rootDir) {
  const output = execFileSync("git", ["-c", "core.quotepath=false", ...args], {
    cwd: rootDir,
    encoding: "utf8",
  });
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function collectGitChangedFiles(rootDir, baseRef) {
  const unstaged = runGitLines(
    ["diff", "--name-only", "--diff-filter=ACMR"],
    rootDir,
  );
  const staged = runGitLines(
    ["diff", "--cached", "--name-only", "--diff-filter=ACMR"],
    rootDir,
  );
  const untracked = runGitLines(
    ["ls-files", "--others", "--exclude-standard"],
    rootDir,
  );

  const workingTree = new Set([...unstaged, ...staged, ...untracked]);
  let scopeLabel = "working tree (staged + unstaged + untracked)";
  let candidates = new Set(workingTree);

  if (baseRef) {
    const baseDiff = runGitLines(
      ["diff", "--name-only", "--diff-filter=ACMR", `${baseRef}...HEAD`],
      rootDir,
    );
    candidates = new Set([...baseDiff, ...workingTree]);
    scopeLabel = `base (${baseRef}...HEAD) + working tree`;
  } else if (workingTree.size === 0) {
    try {
      const lastCommitDiff = runGitLines(
        ["diff", "--name-only", "--diff-filter=ACMR", "HEAD~1..HEAD"],
        rootDir,
      );
      candidates = new Set(lastCommitDiff);
      scopeLabel = "last commit (HEAD~1..HEAD)";
    } catch {
      candidates = new Set();
      scopeLabel = "working tree (clean, no parent commit)";
    }
  }

  const files = [...candidates]
    .map((rel) => rel.replace(/\\/g, "/"))
    .filter((rel) => isFrontendTargetRel(rel))
    .map((rel) => path.resolve(rootDir, rel))
    .filter((abs) => fs.existsSync(abs) && fs.statSync(abs).isFile())
    .sort();

  return { scopeLabel, files };
}

function collectExplicitTargets(targetPaths, rootDir, frontendOnly) {
  const collected = [];
  const seen = new Set();

  function walk(absPath) {
    if (!fs.existsSync(absPath)) return;
    const stat = fs.statSync(absPath);
    if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(absPath, { withFileTypes: true })) {
        if (entry.name === "node_modules" || entry.name === ".next") continue;
        walk(path.join(absPath, entry.name));
      }
      return;
    }
    if (stat.isFile()) {
      const rel = toPosixRel(absPath, rootDir);
      if (frontendOnly ? !isFrontendTargetRel(rel) : isExcludedExplicitFile(absPath, rootDir)) {
        return;
      }
      if (!seen.has(absPath)) {
        seen.add(absPath);
        collected.push(absPath);
      }
    }
  }

  for (const target of targetPaths) {
    walk(path.resolve(rootDir, target));
  }
  return collected.sort();
}

function extractDeclaredTokens(tokensCssPath) {
  if (!fs.existsSync(tokensCssPath)) {
    throw new Error(`Missing design token stylesheet: ${tokensCssPath}`);
  }
  const content = fs.readFileSync(tokensCssPath, "utf8");
  const declared = new Set();
  const declRegex = /(--fcstore-[a-z0-9-]+(?:--[a-z0-9-]+)?)\s*:/g;
  let match = declRegex.exec(content);
  while (match !== null) {
    declared.add(match[1]);
    match = declRegex.exec(content);
  }
  return declared;
}

function stripCommentsPreservingLines(source, isCss) {
  let cleaned = source.replace(/\/\*[\s\S]*?\*\//g, (block) =>
    block.replace(/[^\n]/g, " "),
  );
  if (!isCss) {
    cleaned = cleaned.replace(/(^|\s)\/\/.*$/gm, (lineComment, prefix) =>
      `${prefix}${" ".repeat(lineComment.length - prefix.length)}`,
    );
  }
  return cleaned;
}

function scanFile(absPath, rootDir, declaredTokens) {
  const raw = fs.readFileSync(absPath, "utf8");
  const isCss = path.extname(absPath) === ".css";
  const cleaned = stripCommentsPreservingLines(raw, isCss);
  const relPath = toPosixRel(absPath, rootDir);
  const lines = cleaned.split(/\r?\n/);
  const violations = [];

  const hexRegex = /#[0-9a-fA-F]{3,8}\b/g;
  const rgbHslRegex = /\b(?:rgba?|hsla?)\(/g;
  const arbitraryTwRegex =
    /\b(?:bg|text|border|outline|ring|rounded|shadow|p|px|py|pt|pb|pl|pr|m|mx|my|gap)-\[/g;
  const rawTwPaletteRegex =
    /\b(?:bg|text|border|ring|outline|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g;
  const primitiveRefRegex = /--fcstore-primitive-[a-z0-9-]+/g;
  const fcstoreVarCallRegex = /var\((--fcstore-[a-z0-9-]+(?:--[a-z0-9-]+)?)\)/g;
  const fcstoreDeclRegex = /(--fcstore-[a-z0-9-]+(?:--[a-z0-9-]+)?)\s*:/g;

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const lineWithoutHrefAnchor = line.replace(/\b(?:href|to|id)\s*=\s*["']#[^"']*["']/g, "");

    for (const match of lineWithoutHrefAnchor.matchAll(hexRegex)) {
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "DS-1A",
        detail: `Hardcoded hex color literal "${match[0]}"`,
      });
    }

    for (const match of line.matchAll(rgbHslRegex)) {
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "DS-1A",
        detail: `Hardcoded color function "${match[0]}..."`,
      });
    }

    for (const match of line.matchAll(arbitraryTwRegex)) {
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "DS-1B",
        detail: `Tailwind arbitrary visual utility "${match[0]}..."`,
      });
    }

    for (const match of line.matchAll(rawTwPaletteRegex)) {
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "DS-1C",
        detail: `Raw Tailwind color palette class "${match[0]}"`,
      });
    }

    for (const match of line.matchAll(primitiveRefRegex)) {
      violations.push({
        file: relPath,
        line: lineNum,
        rule: "DS-2A",
        detail: `Direct Tier 1 primitive token reference "${match[0]}"`,
      });
    }

    for (const match of line.matchAll(fcstoreVarCallRegex)) {
      const tokenName = match[1];
      if (!declaredTokens.has(tokenName)) {
        violations.push({
          file: relPath,
          line: lineNum,
          rule: "DS-2B",
          detail: `Undefined token reference "${tokenName}"`,
        });
      }
    }

    for (const match of line.matchAll(fcstoreDeclRegex)) {
      const tokenName = match[1];
      const segments = tokenName
        .replace(/^--fcstore-/, "")
        .split("--")
        .flatMap((part) => part.split("-"));
      for (const segment of segments) {
        if (FORBIDDEN_ABBREVIATIONS.has(segment)) {
          violations.push({
            file: relPath,
            line: lineNum,
            rule: "DS-2C",
            detail: `Forbidden KRDS abbreviation "${segment}" in "${tokenName}"`,
          });
        }
      }
    }
  });

  return violations;
}

function parseArgs(argv) {
  let scanAll = false;
  let baseRef = null;
  const positional = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      return { help: true, scanAll, baseRef, positional };
    }
    if (arg === "--all") {
      scanAll = true;
    } else if (arg === "--changed") {
      scanAll = false;
    } else if (arg === "--base") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        throw new Error("--base requires a git ref argument");
      }
      baseRef = next;
      i++;
    } else if (arg.startsWith("--base=")) {
      baseRef = arg.slice("--base=".length);
      if (!baseRef) {
        throw new Error("--base requires a non-empty git ref argument");
      }
    } else {
      positional.push(arg);
    }
  }

  return { help: false, scanAll, baseRef, positional };
}

function main() {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.help) {
    printHelp();
    process.exit(0);
  }

  const rootDir = process.cwd();
  const declaredTokens = extractDeclaredTokens(
    path.resolve(rootDir, path.normalize(TOKENS_CSS_REL)),
  );

  let scopeLabel;
  let files;
  if (parsed.positional.length > 0) {
    scopeLabel = `explicit paths (${parsed.positional.join(", ")})`;
    files = collectExplicitTargets(parsed.positional, rootDir, false);
  } else if (parsed.scanAll) {
    scopeLabel = `all frontend files (${DEFAULT_ALL_TARGETS.join(", ")})`;
    files = collectExplicitTargets(DEFAULT_ALL_TARGETS, rootDir, true);
  } else {
    ({ scopeLabel, files } = collectGitChangedFiles(rootDir, parsed.baseRef));
  }

  const allViolations = [];
  for (const file of files) {
    allViolations.push(...scanFile(file, rootDir, declaredTokens));
  }

  process.stdout.write(`Scope: ${scopeLabel}\n`);
  process.stdout.write(`Declared tokens in src/styles/tokens.css: ${declaredTokens.size}\n`);
  if (files.length === 0) {
    process.stdout.write("Files scanned: 0 (no changed frontend files)\n");
  } else {
    process.stdout.write(`Files scanned: ${files.length}\n`);
    for (const file of files) {
      process.stdout.write(`  - ${toPosixRel(file, rootDir)}\n`);
    }
  }
  process.stdout.write(`Violations: ${allViolations.length}\n`);

  for (const violation of allViolations) {
    process.stdout.write(
      `  ${violation.file}:${violation.line} [${violation.rule}] ${violation.detail}\n`,
    );
  }

  process.exit(allViolations.length === 0 ? 0 : 1);
}

main();
