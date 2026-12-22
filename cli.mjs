#!/usr/bin/env node
import fs from 'node:fs';
import crypto from 'node:crypto';

export function inspectBase64Pdf(rawInput) {
  if (typeof rawInput !== 'string' || rawInput.trim().length === 0) {
    return { ok: false, error: 'Empty Base64 input.' };
  }
  let cleaned = rawInput.trim();
  let hadDataUri = false;
  const dataUriMatch = cleaned.match(/^data:([^;,]+)?;base64,/i);
  if (dataUriMatch) {
    hadDataUri = true;
    cleaned = cleaned.slice(dataUriMatch[0].length);
  }
  const normalized = cleaned.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized) || normalized.length % 4 === 1) {
    return { ok: false, error: 'Input contains invalid Base64 characters or length.' };
  }
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const bytes = Buffer.from(padded, 'base64');
  const headerIdx = bytes.indexOf('%PDF-');
  const hasPdfHeader = headerIdx >= 0 && headerIdx <= 1024;
  const versionMatch = hasPdfHeader ? bytes.subarray(headerIdx, headerIdx + 12).toString('latin1').match(/%PDF-(\d+\.\d+)/) : null;
  const latin = bytes.toString('latin1');
  const hasEof = latin.includes('%%EOF');
  const pageMatches = latin.match(/\/Type\s*\/Page\b(?!s)/g);
  const estimatedPages = pageMatches ? pageMatches.length : 0;
  const isEncrypted = /\/Encrypt\b/.test(latin);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');

  return {
    ok: true,
    hadDataUri,
    decodedBytes: bytes.length,
    hasPdfHeader,
    pdfVersion: versionMatch ? versionMatch[1] : null,
    hasEof,
    estimatedPages,
    isEncrypted,
    sha256,
    validPdf: hasPdfHeader && hasEof
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log('Usage: node cli.mjs <payload.b64.txt> [--json]');
    console.log('Browser-local Base64 to PDF decoder and preview: https://www.pdffields.com/base64-to-pdf');
    process.exit(0);
  }
  const asJson = args.includes('--json');
  const filePath = args.find((a) => !a.startsWith('-'));
  const res = inspectBase64Pdf(fs.readFileSync(filePath, 'utf8'));
  if (asJson) console.log(JSON.stringify(res, null, 2));
  else console.log(res.ok ? `Valid PDF: ${res.validPdf} | Version: ${res.pdfVersion || 'unknown'} | Bytes: ${res.decodedBytes} | Pages: ${res.estimatedPages} | SHA-256: ${res.sha256.slice(0, 16)}...` : `Error: ${res.error}`);
}
