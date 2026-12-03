// Cloudflare Pages Function: POST /api/submit-listing
// Validates paid MCP server listing submissions, silently drops honeypot triggers,
// rate-limits per IP, and forwards a formatted email to support@zovo.one via Resend
// (reusing env.OPTIN_RESEND_KEY or env.RESEND_API_KEY) with Reply-To set to the maker's email.

import { isEmail, normEmail, originOk, overLimit, readForm, json, FROM, SITE } from '../../lib/optin.js';

const TARGET_EMAIL = 'support@zovo.one';

const TIER_LABELS = {
  listing: 'Standard ($15 once)',
  featured: 'Featured ($49/mo)',
  spotlight: 'Spotlight ($149/mo)',
};

function cleanText(v, maxLen) {
  return String(v ?? '').replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function isHttpsUrl(raw) {
  try {
    const u = new URL(String(raw ?? '').trim());
    return u.protocol === 'https:' && Boolean(u.hostname) && u.hostname.includes('.');
  } catch {
    return false;
  }
}

export function validateListingSubmission(raw) {
  const honeypot = cleanText(raw?.company_website, 120);
  if (honeypot) {
    return { ok: true, honeypot: true };
  }

  const productName = cleanText(raw?.product_name, 120);
  const productUrl = cleanText(raw?.product_url, 400);
  const makerEmail = normEmail(raw?.maker_email);
  const category = cleanText(raw?.category, 80);
  const tierId = cleanText(raw?.tier, 32).toLowerCase();
  const stripeReceipt = cleanText(raw?.stripe_receipt, 160);
  const summary = cleanText(raw?.summary, 160);
  const description = cleanText(raw?.description, 600);

  if (productName.length < 2) return { ok: false, error: 'invalid_name', detail: 'Enter your MCP server name (at least 2 characters).' };
  if (!isHttpsUrl(productUrl)) return { ok: false, error: 'invalid_url', detail: 'Enter a valid https:// URL for your live MCP server or repository.' };
  if (!isEmail(makerEmail)) return { ok: false, error: 'invalid_email', detail: 'Enter a valid email address so we can reply to you.' };
  if (!category) return { ok: false, error: 'invalid_category', detail: 'Select a directory category for your MCP server.' };
  if (!TIER_LABELS[tierId]) return { ok: false, error: 'invalid_tier', detail: 'Select one of the three listing tiers.' };
  if (summary.length < 10) return { ok: false, error: 'invalid_summary', detail: 'Enter a one-line summary (at least 10 characters, max 160).' };
  if (description.length < 20) return { ok: false, error: 'invalid_description', detail: 'Enter a short overview (at least 20 characters, max 600).' };

  const tierLabel = TIER_LABELS[tierId];
  const subject = `[McpStamp Listing - ${tierLabel}] ${productName}`;
  const textBody = [
    `New MCP server listing submission from ${SITE}/developers/submit/`,
    '',
    `Server name: ${productName}`,
    `Live URL: ${productUrl}`,
    `Maker email: ${makerEmail}`,
    `Category: ${category}`,
    `Selected tier: ${tierLabel}`,
    `Stripe receipt ref: ${stripeReceipt || '(not provided yet)'}`,
    '',
    'One-line summary:',
    summary,
    '',
    'Overview:',
    description,
  ].join('\n');

  const mailto = `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(textBody)}`;

  return {
    ok: true,
    honeypot: false,
    data: {
      productName,
      productUrl,
      makerEmail,
      category,
      tierId,
      tierLabel,
      stripeReceipt,
      summary,
      description,
      subject,
      textBody,
      mailto,
    },
  };
}

export async function onRequestPost({ request, env }) {
  if (!originOk(request)) {
    return json(403, { ok: false, error: 'bad_origin', detail: 'Submit listings from www.mcpstamp.com.' });
  }
  const ip = request.headers.get('cf-connecting-ip') || 'none';
  if (await overLimit('ip', `submit:${ip}`)) {
    return json(429, { ok: false, error: 'rate_limited', detail: 'Too many submissions from your network. Wait ten minutes and try again.' }, { 'retry-after': '600' });
  }

  let payload;
  const ctype = (request.headers.get('content-type') || '').toLowerCase();
  if (ctype.includes('application/json')) {
    try {
      payload = await request.json();
    } catch {
      return json(400, { ok: false, error: 'invalid_json', detail: 'Request body must be valid JSON.' });
    }
  } else {
    payload = await readForm(request);
  }

  const checked = validateListingSubmission(payload);
  if (!checked.ok) {
    return json(400, { ok: false, error: checked.error, detail: checked.detail });
  }

  // Silently accept honeypot triggers without sending email.
  if (checked.honeypot) {
    return json(200, { ok: true, mode: 'accepted', forwardedTo: TARGET_EMAIL });
  }

  const { data } = checked;
  const resendKey = env?.RESEND_API_KEY || env?.OPTIN_RESEND_KEY;

  if (!resendKey) {
    return json(200, {
      ok: true,
      mode: 'fallback',
      forwardedTo: TARGET_EMAIL,
      mailto: data.mailto,
      summary: {
        productName: data.productName,
        tierLabel: data.tierLabel,
        category: data.category,
        makerEmail: data.makerEmail,
      },
    });
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${resendKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM,
        to: [TARGET_EMAIL],
        reply_to: data.makerEmail,
        subject: data.subject,
        text: data.textBody,
        tags: [
          { name: 'kind', value: 'listing-submission' },
          { name: 'tier', value: data.tierId },
        ],
      }),
    });

    if (!res.ok) {
      return json(200, {
        ok: true,
        mode: 'fallback',
        forwardedTo: TARGET_EMAIL,
        mailto: data.mailto,
        summary: {
          productName: data.productName,
          tierLabel: data.tierLabel,
          category: data.category,
          makerEmail: data.makerEmail,
        },
      });
    }

    const body = await res.json().catch(() => ({}));
    return json(200, {
      ok: true,
      mode: 'delivered',
      id: body?.id || null,
      forwardedTo: TARGET_EMAIL,
      mailto: data.mailto,
      summary: {
        productName: data.productName,
        tierLabel: data.tierLabel,
        category: data.category,
        makerEmail: data.makerEmail,
      },
    });
  } catch {
    return json(200, {
      ok: true,
      mode: 'fallback',
      forwardedTo: TARGET_EMAIL,
      mailto: data.mailto,
      summary: {
        productName: data.productName,
        tierLabel: data.tierLabel,
        category: data.category,
        makerEmail: data.makerEmail,
      },
    });
  }
}

export async function onRequest({ request }) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type',
      },
    });
  }
  return json(405, { ok: false, error: 'method_not_allowed' }, { allow: 'POST' });
}
