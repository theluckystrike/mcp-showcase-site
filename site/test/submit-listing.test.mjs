import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateListingSubmission, onRequestPost } from '../functions/api/submit-listing.js';

const here = dirname(fileURLToPath(import.meta.url));
const siteDir = resolve(here, '..');

test('validateListingSubmission accepts valid payload and formats support@zovo.one email', () => {
  const res = validateListingSubmission({
    product_name: 'Acme Billing MCP',
    product_url: 'https://github.com/acme/billing-mcp',
    maker_email: 'founder@acme.io',
    category: 'invoicing',
    tier: 'featured',
    stripe_receipt: 'ch_test_123',
    summary: 'Automates invoice creation and reconciliation from Claude and Cursor.',
    description: 'Provides 8 read and write MCP tools over Streamable HTTP for quotes, invoices and ledger exports.',
    company_website: '',
  });
  assert.equal(res.ok, true);
  assert.equal(res.honeypot, false);
  assert.equal(res.data.subject, '[McpStamp Listing - Featured ($49/mo)] Acme Billing MCP');
  assert.ok(res.data.mailto.startsWith('mailto:support@zovo.one?subject='));
});

test('validateListingSubmission silently flags honeypot submissions', () => {
  const res = validateListingSubmission({
    product_name: 'Spam Bot',
    product_url: 'https://spam.example.com',
    maker_email: 'bot@spam.example.com',
    category: 'invoicing',
    tier: 'listing',
    summary: 'Spam summary text here.',
    description: 'Spam description text that should never be forwarded.',
    company_website: 'https://bot-filled-honeypot.example',
  });
  assert.equal(res.ok, true);
  assert.equal(res.honeypot, true);
});

test('validateListingSubmission rejects non-https URLs and bad emails', () => {
  const badUrl = validateListingSubmission({
    product_name: 'Acme MCP',
    product_url: 'http://insecure.example.com',
    maker_email: 'founder@acme.io',
    category: 'invoicing',
    tier: 'listing',
    summary: 'Valid summary text over ten chars.',
    description: 'Valid overview text well over twenty characters long.',
  });
  assert.equal(badUrl.ok, false);
  assert.equal(badUrl.error, 'invalid_url');

  const badEmail = validateListingSubmission({
    product_name: 'Acme MCP',
    product_url: 'https://github.com/acme/mcp',
    maker_email: 'not-an-email',
    category: 'invoicing',
    tier: 'listing',
    summary: 'Valid summary text over ten chars.',
    description: 'Valid overview text well over twenty characters long.',
  });
  assert.equal(badEmail.ok, false);
  assert.equal(badEmail.error, 'invalid_email');
});

test('onRequestPost returns silent 200 accepted for honeypot without external fetch', async () => {
  const req = new Request('https://www.mcpstamp.com/api/submit-listing', {
    method: 'POST',
    headers: {
      origin: 'https://www.mcpstamp.com',
      'content-type': 'application/json',
      'cf-connecting-ip': '203.0.113.10',
    },
    body: JSON.stringify({
      product_name: 'Bot MCP',
      product_url: 'https://bot.example.com',
      maker_email: 'bot@example.com',
      category: 'invoicing',
      tier: 'listing',
      summary: 'Bot summary string here.',
      description: 'Bot description string well over twenty chars.',
      company_website: 'http://honeypot.triggered',
    }),
  });
  const res = await onRequestPost({ request: req, env: {} });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.mode, 'accepted');
});

test('onRequestPost returns fallback mode with mailto when Resend key is absent', async () => {
  const req = new Request('https://www.mcpstamp.com/api/submit-listing', {
    method: 'POST',
    headers: {
      origin: 'https://www.mcpstamp.com',
      'content-type': 'application/json',
      'cf-connecting-ip': '203.0.113.11',
    },
    body: JSON.stringify({
      product_name: 'Ledger Sync MCP',
      product_url: 'https://github.com/ledgersync/mcp',
      maker_email: 'team@ledgersync.io',
      category: 'bookkeeping',
      tier: 'spotlight',
      summary: 'Real-time bookkeeping sync tools for Claude and Cursor.',
      description: 'Connects accounting teams to live journal entries, trial balances and vendor reconciliation.',
    }),
  });
  const res = await onRequestPost({ request: req, env: {} });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.mode, 'fallback');
  assert.equal(body.forwardedTo, 'support@zovo.one');
  assert.ok(body.mailto.startsWith('mailto:support@zovo.one?subject='));
});

test('built submit page renders 3 tiers, support@zovo.one, form fields and valid JSON-LD (if dist present)', () => {
  const distHtmlPath = resolve(siteDir, 'dist', 'developers', 'submit', 'index.html');
  if (!existsSync(distHtmlPath)) return;
  const html = readFileSync(distHtmlPath, 'utf8');
  assert.match(html, /\$15/);
  assert.match(html, /\$49/);
  assert.match(html, /\$149/);
  assert.match(html, /support@zovo\.one/);
  assert.match(html, /name="company_website"/);
  assert.match(html, /action="\/api\/submit-listing"/);
  assert.doesNotMatch(html, /href="#"/);

  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(ldMatches.length >= 2, 'Expected Service and FAQPage JSON-LD blocks');
  const types = ldMatches.map((m) => JSON.parse(m[1])['@type']);
  assert.ok(types.includes('Service'), 'Missing Service JSON-LD');
  assert.ok(types.includes('FAQPage'), 'Missing FAQPage JSON-LD');
});
