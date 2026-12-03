// Single source of truth for paid MCP server listings and sponsorship placements on McpStamp.com.
// Configure live Stripe Payment Links via Cloudflare Pages environment variables:
//   PUBLIC_STRIPE_LISTING_URL    ($15 one-time Standard listing)
//   PUBLIC_STRIPE_FEATURED_URL   ($49/mo Featured category placement)
//   PUBLIC_STRIPE_SPOTLIGHT_URL  ($149/mo Spotlight directory hub placement)
// If a Payment Link is not yet configured, buttons fall back to a pre-filled mailto:support@zovo.one link.

export const SUPPORT_EMAIL = 'support@zovo.one';
export const SUBMIT_PATH = '/developers/submit/';

export type ListingTierId = 'listing' | 'featured' | 'spotlight';

export interface ListingTier {
  id: ListingTierId;
  name: string;
  priceUsd: number;
  billing: 'one-time' | 'monthly';
  priceLabel: string;
  cadenceLabel: string;
  badge?: string;
  summary: string;
  placement: string;
  features: string[];
  ctaLabel: string;
  envKey: string;
  stripeUrl: string | null;
  href: string;
  isStripeLive: boolean;
}

function readEnv(key: string): string | null {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    const raw = metaEnv?.[key] ?? (typeof process !== 'undefined' ? process.env?.[key] : undefined);
    if (typeof raw === 'string' && /^https:\/\/(buy\.stripe\.com|checkout\.stripe\.com)\//i.test(raw.trim())) {
      return raw.trim();
    }
  } catch {
    // Ignore environment access issues during non-Astro evaluation.
  }
  return null;
}

export function buildFallbackMailto(tierName: string, priceLabel: string): string {
  const subject = encodeURIComponent(`[McpStamp ${tierName}] Request Stripe payment link (${priceLabel})`);
  const body = encodeURIComponent(
    `Hello McpStamp team,\n\n` +
    `Please send a Stripe payment link for the ${tierName} (${priceLabel}) tier.\n\n` +
    `MCP server name\n` +
    `Live server or GitHub URL\n` +
    `Category\n` +
    `One-line summary\n`,
  );
  return `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
}

function makeTier(
  config: Omit<ListingTier, 'stripeUrl' | 'href' | 'isStripeLive'>,
): ListingTier {
  const stripeUrl = readEnv(config.envKey);
  return {
    ...config,
    stripeUrl,
    href: stripeUrl ?? buildFallbackMailto(config.name, `${config.priceLabel} ${config.cadenceLabel}`),
    isStripeLive: Boolean(stripeUrl),
  };
}

export const LISTING_TIERS: ListingTier[] = [
  makeTier({
    id: 'listing',
    name: 'Standard listing',
    priceUsd: 15,
    billing: 'one-time',
    priceLabel: '$15',
    cadenceLabel: 'one-time',
    summary: 'Permanent directory page for your MCP server with direct links to your endpoint, repository and docs.',
    placement: 'Standard directory page, description, category tag and direct outbound link',
    features: [
      'Dedicated server entry inside the McpStamp directory',
      'Category placement synced with your tool domain',
      'Direct outbound link to your live server or GitHub repo',
      'Free McpStamp readiness check link and grade badge',
    ],
    ctaLabel: 'Pay $15 once',
    envKey: 'PUBLIC_STRIPE_LISTING_URL',
  }),
  makeTier({
    id: 'featured',
    name: 'Featured category slot',
    priceUsd: 49,
    billing: 'monthly',
    priceLabel: '$49',
    cadenceLabel: 'per month',
    badge: 'Most popular',
    summary: 'Own the single Featured card at the top of your MCP category page, capped at one server per category.',
    placement: 'Dedicated Featured slot on the server category directory page (1 slot per category)',
    features: [
      'Everything in Standard listing included',
      'Exclusive top Featured card on your category directory page',
      'Capped at 1 active Featured server per category',
      'Month-to-month Stripe billing with instant cancellation',
    ],
    ctaLabel: 'Book Featured ($49/mo)',
    envKey: 'PUBLIC_STRIPE_FEATURED_URL',
  }),
  makeTier({
    id: 'spotlight',
    name: 'Directory Spotlight',
    priceUsd: 149,
    billing: 'monthly',
    priceLabel: '$149',
    cadenceLabel: 'per month',
    badge: '3 slots max',
    summary: 'Top Spotlight placement on the main McpStamp directory hubs visited by Claude, Cursor and enterprise teams.',
    placement: 'Top Spotlight placement on the main directory hub (capped at 3 active slots)',
    features: [
      'Everything in Featured category slot included',
      'Top Spotlight placement on /servers/ and /free-servers/',
      'Strictly capped at 3 active Spotlight servers site-wide',
      'Priority same-day review and copy check',
    ],
    ctaLabel: 'Book Spotlight ($149/mo)',
    envKey: 'PUBLIC_STRIPE_SPOTLIGHT_URL',
  }),
];

export const SUBMIT_STEPS = [
  {
    num: '01',
    title: 'Pay once or monthly via Stripe',
    body: 'Pick Standard ($15 once), Featured ($49/mo) or Spotlight ($149/mo). Stripe sends an instant receipt to your inbox.',
  },
  {
    num: '02',
    title: 'Submit your MCP server details',
    body: 'Fill out the form below with your live endpoint or GitHub URL, category, summary and optional Stripe receipt reference.',
  },
  {
    num: '03',
    title: 'We verify and publish the same day',
    body: 'We check that your MCP server responds cleanly, run a quick readiness pass and publish your listing, usually within hours.',
  },
];

export const SUBMIT_FAQS = [
  {
    q: 'How does pricing work for MCP server listings?',
    a: 'Standard listings cost $15 once with no recurring charge. Featured category slots cost $49 per month (capped at one server per category) and Directory Spotlight slots cost $149 per month (capped at three active slots across the site).',
  },
  {
    q: 'How is billing handled and can I cancel a monthly slot?',
    a: 'All payments run through Stripe Checkout with automatic email receipts. Monthly Featured and Spotlight sponsorships run month to month and can be cancelled any time from your Stripe receipt link or by emailing support@zovo.one.',
  },
  {
    q: 'Does paying for a listing change our McpStamp readiness grade?',
    a: 'No. Paid listings and sponsorships buy directory placement only. Every readiness grade comes from the same automated protocol, schema and tool-annotation checks so buyers can trust every score.',
  },
  {
    q: 'What quality rules apply before a server goes live?',
    a: 'Your MCP server must have a live documentation page, public GitHub repo or reachable HTTPS endpoint, clear tool descriptions and honest scope. We reject malware, credential harvesters and broken links, and refund in full if a submission does not pass review.',
  },
  {
    q: 'How fast is review and where do submissions go?',
    a: 'Every form submission goes straight to support@zovo.one with your email set as Reply-To. Most verified MCP servers go live the same business day.',
  },
];
