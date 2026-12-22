import assert from 'node:assert/strict';
import test from 'node:test';
import { inspectBase64Pdf } from './cli.mjs';

test('decodes valid data-URI Base64 PDF payload', () => {
  const samplePdf = '%PDF-1.7\n1 0 obj\n<< /Type /Page >>\nendobj\n%%EOF\n';
  const payload = 'data:application/pdf;base64,' + Buffer.from(samplePdf, 'latin1').toString('base64');
  const res = inspectBase64Pdf(payload);
  assert.equal(res.ok, true);
  assert.equal(res.hadDataUri, true);
  assert.equal(res.validPdf, true);
  assert.equal(res.pdfVersion, '1.7');
  assert.equal(res.estimatedPages, 1);
});

test('supports URL-safe Base64url with whitespace', () => {
  const samplePdf = '%PDF-1.4\n<< /Type /Page >>\n<< /Type /Page >>\n%%EOF';
  const b64url = Buffer.from(samplePdf, 'latin1').toString('base64url');
  const res = inspectBase64Pdf(b64url.slice(0, 12) + '\n' + b64url.slice(12));
  assert.equal(res.ok, true);
  assert.equal(res.validPdf, true);
  assert.equal(res.estimatedPages, 2);
});

test('rejects invalid Base64 characters cleanly', () => {
  const res = inspectBase64Pdf('@@@not-base64!!!');
  assert.equal(res.ok, false);
});
