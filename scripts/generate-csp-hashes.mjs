// Postbuild step: Next.js static export emits inline hydration scripts (`self.__next_f`).
// A strict CSP blocks them, so React never hydrates and the 3D stage never mounts.
// We hash each page's inline scripts and inject a per-page CSP <meta> tag, because the
// full hash list exceeds Cloudflare's 2,000-character `_headers` line limit.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUTPUT_DIR = path.resolve('out');
const CSP_META_MARKER = 'http-equiv="Content-Security-Policy"';
const INLINE_SCRIPT_PATTERN = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;
const HEAD_OPEN_PATTERN = /<head(\s[^>]*)?>/i;
const NON_EXECUTABLE_TYPE_PATTERN = /\btype\s*=\s*["']?application\/(ld\+)?json/i;
const SRC_ATTRIBUTE_PATTERN = /\bsrc\s*=/i;

const BASE_DIRECTIVES = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
];

async function collectHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return collectHtmlFiles(fullPath);
      return entry.name.endsWith('.html') ? [fullPath] : [];
    })
  );
  return nested.flat();
}

function hashInlineScripts(html) {
  const hashes = new Set();
  for (const [, attributes = '', body] of html.matchAll(INLINE_SCRIPT_PATTERN)) {
    if (SRC_ATTRIBUTE_PATTERN.test(attributes)) continue;
    if (NON_EXECUTABLE_TYPE_PATTERN.test(attributes)) continue;
    const digest = createHash('sha256').update(body, 'utf8').digest('base64');
    hashes.add(`'sha256-${digest}'`);
  }
  return [...hashes];
}

function buildPolicy(hashes) {
  const scriptSrc = ["script-src 'self'", ...hashes].join(' ');
  return [BASE_DIRECTIVES[0], scriptSrc, ...BASE_DIRECTIVES.slice(1)].join('; ');
}

async function injectCspMeta(filePath) {
  const html = await readFile(filePath, 'utf8');
  if (html.includes(CSP_META_MARKER)) {
    return { filePath, status: 'skipped' };
  }

  const headMatch = html.match(HEAD_OPEN_PATTERN);
  if (!headMatch || headMatch.index === undefined) {
    throw new Error(`Missing <head> element in ${filePath}`);
  }

  const hashes = hashInlineScripts(html);
  const metaTag = `<meta http-equiv="Content-Security-Policy" content="${buildPolicy(hashes)}">`;
  const insertAt = headMatch.index + headMatch[0].length;
  await writeFile(filePath, html.slice(0, insertAt) + metaTag + html.slice(insertAt), 'utf8');
  return { filePath, status: 'injected', hashCount: hashes.length };
}

async function main() {
  const htmlFiles = await collectHtmlFiles(OUTPUT_DIR);
  if (htmlFiles.length === 0) {
    throw new Error(`No HTML files found in ${OUTPUT_DIR}`);
  }

  for (const filePath of htmlFiles) {
    const result = await injectCspMeta(filePath);
    const relativePath = path.relative(OUTPUT_DIR, result.filePath);
    console.log(
      result.status === 'injected'
        ? `[csp] ${relativePath}: injected ${result.hashCount} script hashes`
        : `[csp] ${relativePath}: CSP meta already present, skipped`
    );
  }
}

main().catch((error) => {
  console.error('[csp] Failed to generate CSP hashes:', error);
  process.exit(1);
});
