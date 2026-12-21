#!/usr/bin/env node
/**
 * Render an HTML estimate/proposal file into a crisp A4 PDF using macOS Chrome headless.
 * Zero external dependencies.
 *
 * Usage:
 *   node .agents/skills/client-hp-generator/scripts/render-pdf.mjs <input.html> <output.pdf>
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function main() {
  const [inputArg, outputArg] = process.argv.slice(2);
  if (!inputArg || !outputArg) {
    console.error('Usage: node render-pdf.mjs <input.html> <output.pdf>');
    process.exit(1);
  }

  const inputPath = path.resolve(inputArg);
  const outputPath = path.resolve(outputArg);

  if (!fs.existsSync(inputPath)) {
    console.error(`[render-pdf] Input file not found: ${inputPath}`);
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const fileUrl = pathToFileURL(inputPath).href;

  execFileSync(
    CHROME_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--user-data-dir=/tmp/chrome-pdf-profile',
      '--no-pdf-header-footer',
      `--print-to-pdf=${outputPath}`,
      fileUrl
    ],
    { stdio: 'pipe' }
  );

  if (!fs.existsSync(outputPath)) {
    console.error(`[render-pdf] Failed to generate PDF at: ${outputPath}`);
    process.exit(1);
  }

  const sizeKb = (fs.statSync(outputPath).size / 1024).toFixed(1);
  console.log(`[render-pdf] OK: ${outputPath} (${sizeKb} KB)`);
}

main();
