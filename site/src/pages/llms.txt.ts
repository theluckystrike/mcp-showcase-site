// llms.txt (llmstxt.org format, seo.json llms_txt): facts, jobs, connect guides, one line per server with its page URL.
import type { APIRoute } from 'astro';
import { brand } from '../config/brand';
import { getServers, stats, bundlePrice } from '../data/servers';
import { pagesOfType } from '../data/pages';
import { COMPARISONS } from '../data/compare';
import { getFreeServers } from '../data/freeServers';
import { getReadiness, readinessPublished } from '../data/readiness';
import { getRData } from '../data/readinessServers';

export const GET: APIRoute = ({ site }) => {
  const u = (p: string) => new URL(p, site).href;
  const st = stats();
  const servers = getServers();
  const freeServers = getFreeServers();
  const line = (s: (typeof servers)[number]) =>
    `- [${s.name}](${u(`/servers/${s.id}/`)}): ${s.tagline.replace(/\s+/g, ' ')} (${s.satellite ? 'free calculator, hosted URL' : `${s.hosted ? 'hosted URL' : 'local install'}, ${s.bundleOnly ? `bundle $${bundlePrice()}` : s.paid ? `free tier, Pro $${s.priceUsd} once` : 'free'}`})`;
  const lines = [
    `# ${brand.name}`,
    '',
    `> ${brand.tagline} ${st.servers} MCP servers make real files (PDF invoices, Word, Excel, reports) from Claude, Cursor and any MCP client.`,
    `> ${st.hosted} office servers run at one hosted URL with a free token (no account, 600 calls an hour, valid 30 days). Every server has a free tier. Pro is $${brand.pricing.serverUsd} once per server, or $${bundlePrice()} once for all ${st.paid} paid servers (${u('/pricing/')}). No subscription.`,
    `> Also ${freeServers.length} free hosted live-data MCP servers at ${u('/free-servers/')} (paste one URL, no token, no account) and ${st.satellites} free calculator servers.`,
    `> Free MCP store-readiness checker at ${u('/check/')} (and live MCP endpoint ${brand.backend.origin}/stamp/mcp) plus the November 2026 State of MCP study (${u('/state-of-mcp-2026-11/')}) and paid Readiness Audit ($490) or Store Launch ($4,900) services (${u('/services/')}).`,
    `> Open source (MIT). Full catalog with every tool, price, free server and service: ${u('/llms-full.txt')}. Last reviewed: 2026-12-01.`,
    '',
    '## Jobs',
    ...pagesOfType('use-case').map((p) => `- [${p.h1}](${u(p.path)}): ${p.meta_description} Server: ${p.servers.join(', ')}.`),
    ...pagesOfType('answer').map((p) => `- [${p.h1}](${u(p.path)}): ${p.meta_description}`),
    '',
    '## Connect',
    ...pagesOfType('client-guide').map((p) => `- [${p.h1}](${u(p.path)}): ${p.meta_description}`),
    '',
    '## Servers',
    ...servers.filter((s) => !s.satellite).map(line),
    '',
    '## Free calculators',
    ...servers.filter((s) => s.satellite).map(line),
    '',
    '## Free live-data servers (no token)',
    `- [All ${freeServers.length} free hosted live-data MCP servers](${u('/free-servers/')}): paste one URL in Claude, ChatGPT or Cursor, no token and no account.`,
    ...freeServers.map((f) => `- [${f.h1}](${u(f.path)}): ${f.tagline} Hosted URL: ${f.hostedUrl}`),
    '',
    '## McpStamp Check and store readiness',
    `- [McpStamp Check](${u('/check/')}): free store-readiness check for any remote MCP server URL. Score 0-100, grade A-F, readiness for Claude, ChatGPT, Gemini and the MCP Registry, and the exact fix for each failed check. Live MCP endpoint: ${brand.backend.origin}/stamp/mcp. JSON API: ${u('/api/check')}?url=<https MCP URL>. README badge: ${u('/badge')}?url=<https MCP URL>.`,
    `- [Services](${u('/services/')}): paid help from the maintainer. Readiness Audit $490, Store Launch for Claude, ChatGPT, Gemini and the MCP Registry $4,900 (one store $1,900), custom MCP server from $4,500, Care plan $490 a month.`,
    `- [Sample Readiness Audit](${u('/services/sample-audit/')}): real redacted example of the $490 Readiness Audit deliverable with per-store pass/fail checks, JSON-RPC and OAuth fixes, and re-test evidence.`,
    ...(getRData()?.rows.length ? [
      `- [State of MCP readiness, November 2026](${u('/state-of-mcp-2026-11/')}): study of ${getRData()!.population.toLocaleString('en-US')} registry MCP servers that responded on 2 November 2026. 28.9% were ready for all four stores; the top blocker is missing ChatGPT tool hints (10,372 servers).`,
      `- [MCP server readiness reports](${u('/r/')}): ${getRData()!.rows.length.toLocaleString('en-US')} public reports, one per server at ${u('/r/')}<slug>/ (registry name lowercased, non-alphanumerics as hyphens). Score, grade, store readiness and fixes.`,
    ] : []),
    ...(readinessPublished() ? [`- [McpStamp Readiness Index](${u('/readiness/')}): ${getReadiness()!.totals.scanned} remote servers from the official MCP Registry, scored with the same check. Average score ${Math.round(getReadiness()!.totals.avg_score)}. Updated ${getReadiness()!.generated_at.slice(0, 10)}.`] : []),
    '',
    '## Pricing',
    `- [Pricing](${u('/pricing/')}): Free tier, $${brand.pricing.serverUsd} once per server, $${bundlePrice()} once for all ${st.paid} paid servers. Buy at ${brand.backend.origin}/buy/bundle.`,
    '',
    '## Developers',
    `- [For developers](${u('/developers/')}): stdio and hosted endpoints, tool contracts, npm packages, .mcpb bundles.`,
    `- [Source code](${brand.links.github}): MIT licence.`,
    '',
    '## Optional',
    ...pagesOfType('audience').map((p) => `- [${p.h1}](${u(p.path)}): ${p.meta_description}`),
    ...COMPARISONS.map((c) => `- [${brand.name} vs ${c.name}](${u(`/compare/${c.slug}/`)}): honest comparison.`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
