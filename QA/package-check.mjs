import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const failures = [];
const warnings = [];

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(absolute) : [absolute];
  });
}

function fail(message) {
  failures.push(message);
}

function compileScript(source, label) {
  try {
    new vm.Script(source, { filename: label });
  } catch (error) {
    fail(`${label}: ${error.message}`);
  }
}

function localAssetPath(htmlFile, rawValue) {
  const value = rawValue.split("#")[0].split("?")[0];
  if (!value || /^(?:https?:|data:|mailto:|tel:|javascript:|#)/i.test(value)) return null;
  try {
    return path.resolve(path.dirname(htmlFile), decodeURIComponent(value));
  } catch (_error) {
    fail(`${path.relative(root, htmlFile)} has an invalid encoded path: ${rawValue}`);
    return null;
  }
}

const files = walk(root);
for (const file of files) {
  const relative = path.relative(root, file);
  const base = path.basename(file);
  if (base === ".DS_Store" || relative.split(path.sep).includes("__MACOSX")) {
    fail(`macOS metadata remains: ${relative}`);
  }
  if (fs.statSync(file).size === 0 && base !== ".env.example") fail(`empty file: ${relative}`);
}

const htmlFiles = files.filter((file) => file.endsWith(".html"));
for (const htmlFile of htmlFiles) {
  const relative = path.relative(root, htmlFile);
  const html = fs.readFileSync(htmlFile, "utf8");
  if (!/^\s*<!doctype html>/i.test(html)) fail(`${relative} is missing a doctype`);
  if (!/<html\b[^>]*\blang=/i.test(html)) fail(`${relative} is missing an html lang attribute`);
  if (!/<meta\b[^>]*charset=/i.test(html)) fail(`${relative} is missing a charset`);
  if (!/<meta\b[^>]*name=["']viewport["']/i.test(html)) fail(`${relative} is missing a viewport meta tag`);

  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  if (duplicates.length) fail(`${relative} has duplicate ids: ${duplicates.join(", ")}`);

  for (const match of html.matchAll(/<(?:script|img|link)\b[^>]*(?:src|href)=["']([^"']+)["'][^>]*>/gi)) {
    const asset = localAssetPath(htmlFile, match[1]);
    if (asset && !fs.existsSync(asset)) fail(`${relative} references missing asset: ${match[1]}`);
  }

  let inlineIndex = 0;
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/i.test(match[1])) continue;
    if (/\btype=["'](?:application\/json|text\/template)["']/i.test(match[1])) continue;
    if (match[2].trim()) compileScript(match[2], `${relative}:inline-${++inlineIndex}`);
  }
}

for (const script of [
  "Dashboard/data/seed.js",
  "Dashboard/data/logic.js",
  "Dashboard/assets/dashboard.js"
]) {
  const absolute = path.join(root, script);
  assert.ok(fs.existsSync(absolute), `${script} must exist`);
  compileScript(fs.readFileSync(absolute, "utf8"), script);
}

const brandmark = path.join(root, "P&P BRANDING", "BRANDMARK TRANSPARENT BG.png");
if (!fs.existsSync(brandmark)) fail("dashboard brandmark is missing");
if (!files.some((file) => file.endsWith(".pptx"))) fail("Agent HQ deck is missing");
if (files.filter((file) => file.endsWith(".pdf")).length < 2) fail("expected PDF references are missing");

const canonical = fs.readFileSync(path.join(root, "CANONICAL-SYSTEM-SPEC.md"), "utf8");
if (!canonical.includes("three websites per day")) fail("canonical daily-production target is missing");
if (!canonical.includes("Preview deploy -> Pending review -> Approve -> Production publish")) fail("canonical preview/approval order is missing");

if (!files.some((file) => path.basename(file) === "website-screenshot.webp")) {
  warnings.push("removed the original zero-byte website-screenshot.webp placeholder");
}

if (failures.length) {
  console.error("PACKAGE CHECK FAILED");
  failures.forEach((message) => console.error(`- ${message}`));
  process.exitCode = 1;
} else {
  console.log("PACKAGE CHECK PASSED");
  console.log(`- ${files.length} files inspected`);
  console.log(`- ${htmlFiles.length} HTML documents checked`);
  console.log("- inline JavaScript parsed successfully");
  console.log("- local HTML assets resolve");
  warnings.forEach((message) => console.log(`WARNING: ${message}`));
}
