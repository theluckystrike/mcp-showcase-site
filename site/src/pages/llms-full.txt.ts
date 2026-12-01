// llms-full.txt (t-seo): the full catalog in one plain-text file for answer engines.
// Per server: what it does, every tool, price, how to connect, page URL and the source the facts come from.
// Facts come from the same loaders as the pages (catalog.json + data/content/*.json). No counts we cannot prove.
import type { APIRoute } from 'astro';
import { brand } from '../config/brand';
import { getServers, stats, bundlePrice, bundleUrl, buyUrl, type Server } from '../data/servers';
import { getCategory } from '../data/categories';
import { specUrl } from '../data/schema';
import { getFreeServers } from '../data/freeServers';
import { getReadiness, readinessPublished } from '../data/readiness';
import { getRData } from '../data/readinessServers';

const one = (s: string) => String(s ?? '').replace(/\s+/g, ' ').trim();
// Tool descriptions come from the servers' own code and some use " -- " as a dash. Print them with plain punctuation:
// a pair of dashes becomes parentheses, a single one a comma. The words stay the same.
const plainDash = (s: string) => s.replace(/\s--\s([^]*?)\s--\s/g, ' ($1), ').replace(/\s--\s/g, ', ');
// Markdown table cell: one line, pipes escaped.
const cell = (s: string) => one(s).replace(/\|/g, '\\|');
const table = (head: [string, string], rows: [string, string][]) =>
  [`| ${head[0]} | ${head[1]} |`, '| --- | --- |', ...rows.map(([a, b]) => `| ${cell(a)} | ${cell(b)} |`)];

function price(s: Server): string {
  if (s.satellite || !s.paid) return 'Free. No paid tier.';
  if (s.bundleOnly) return `Sold only as the bundle: $${bundlePrice()} once (${buyUrl(bundleUrl(), 'llms', s.id)}).`;
  return `Free tier, no key. Pro: $${s.priceUsd} once per server (${buyUrl(s.buyBase, 'llms', s.id)}), or the $${bundlePrice()} bundle.`;
}

function connect(s: Server): [string, string][] {
  const out: [string, string][] = [];
  if (s.hosted && s.satellite) out.push(['Hosted URL (no token)', s.hostedUrl]);
  else if (s.hosted) out.push(['Hosted URL', `${brand.backend.origin}/mcp/${s.id}/t/<token> (free token: POST ${brand.backend.tokenEndpoint}; 30 days, 600 calls an hour)`]);
  if (s.npm) out.push(['Local', `npx -y ${s.npm}`]);
  if (s.mcpb) out.push(['Claude Desktop bundle', s.mcpb]);
  return out;
}

export const GET: APIRoute = ({ site }) => {
  const u = (p: string) => new URL(p, site).href;
  const st = stats();
  const all = getServers();
  const freeServers = getFreeServers();
  const rData = getRData();
  const readiness = readinessPublished() ? getReadiness() : null;
  const block = (s: Server) => {
    const tools = s.tools.filter((t) => !t.name.startsWith('license_'));
    const fvp = s.freeVsPro;
    // Facts as a two-column table and tools as a table, so no section is a long bullet list.
    const facts: [string, string][] = [
      ['Page', u(`/servers/${s.id}/`)],
      ['Category', getCategory(s.category).name],
      ...(s.forWho.length ? [['For', s.forWho.join(', ')] as [string, string]] : []),
      ['Price', price(s)],
      ...(fvp && s.paid && !s.satellite ? [['Free tier', fvp.free.map(one).join('; ')], ['Pro adds', fvp.pro.map(one).join('; ')]] as [string, string][] : []),
      ...connect(s),
      ['Source of the tool list', specUrl(s)],
    ];
    return [
      `## ${s.name}`,
      '',
      one(s.plain || s.whatItDoes),
      '',
      ...table(['Detail', 'Value'], facts),
      '',
      `### Tools (${tools.length})`,
      '',
      ...table(['Tool', 'What it does'], tools.map((t) => [t.name, plainDash(one(t.plain)) || 'no description'])),
      '',
    ].join('\n');
  };
  const overviewRows: [string, string][] = [
    ['Pro office servers pricing', `${u('/pricing/')} (free tier on every server, $${brand.pricing.serverUsd} once per Pro server, or $${bundlePrice()} once for all ${st.paid} paid servers; no subscription)`],
    ['Free hosted live-data servers', `${u('/free-servers/')} (${freeServers.length} hosted MCP servers, paste one URL, no token and no account)`],
    ['Free store-readiness checker', `${u('/check/')} (score 0-100, grade A-F for Claude, ChatGPT, Gemini and the MCP Registry; live MCP endpoint ${brand.backend.origin}/stamp/mcp; JSON API ${u('/api/check')}?url=<https MCP URL>; badge ${u('/badge')}?url=<https MCP URL>)`],
    ...(rData?.rows.length ? [
      ['State of MCP study (Nov 2026)', `${u('/state-of-mcp-2026-11/')} (${rData.population.toLocaleString('en-US')} responding registry MCP servers on 2 November 2026; 28.9% ready for all four stores; top blocker is missing ChatGPT tool hints on 10,372 servers)`] as [string, string],
      ['Public server readiness reports', `${u('/r/')} (${rData.rows.length.toLocaleString('en-US')} individual reports at ${u('/r/')}<slug>/)`] as [string, string],
    ] : []),
    ...(readiness ? [
      ['McpStamp Readiness Index', `${u('/readiness/')} (${readiness.totals.scanned} remote registry servers, average score ${Math.round(readiness.totals.avg_score)}, updated ${readiness.generated_at.slice(0, 10)})`] as [string, string],
    ] : []),
    ['Readiness Audit and Store Launch', `${u('/services/')} (Readiness Audit $490, Store Launch for all four stores $4,900 or one store $1,900, custom MCP server from $4,500, Care plan $490 a month)`],
    ['Sample Readiness Audit', `${u('/services/sample-audit/')} (redacted example of the $490 Readiness Audit deliverable with per-store checks and exact fixes)`],
  ];
  const freeRows: [string, string][] = freeServers.map((f) => [
    `${f.h1} (${u(f.path)})`,
    `${f.tagline} Hosted URL: ${f.hostedUrl}${f.tools.length ? ` (${f.tools.length} tools: ${f.tools.map((t) => t.name).join(', ')})` : ''}`,
  ]);
  const text = [
    `# ${brand.name} full catalog`,
    '',
    `> ${brand.tagline} ${st.servers} office MCP servers, ${freeServers.length} free hosted no-token live-data MCP servers (${u('/free-servers/')}), and ${st.satellites} free calculator servers for Claude, ChatGPT, Cursor and any MCP client.`,
    `> Pricing (${u('/pricing/')}): free tier on every office server. Pro is $${brand.pricing.serverUsd} once per server, or $${bundlePrice()} once for all ${st.paid} paid servers. No subscription.`,
    `> Store readiness: free checker at ${u('/check/')} and live MCP endpoint ${brand.backend.origin}/stamp/mcp, November 2026 State of MCP study at ${u('/state-of-mcp-2026-11/')}, plus $490 Readiness Audit and $4,900 Store Launch at ${u('/services/')} (sample at ${u('/services/sample-audit/')}).`,
    `> Hosted: ${st.hosted} office servers run at one URL with a free token (no account). Source code: ${brand.links.github}`,
    `> Last reviewed: 2026-12-01. Short index: ${u('/llms.txt')}`,
    '',
    '## Platform, checker, study and services',
    '',
    ...table(['Resource', 'Details and URL'], overviewRows),
    '',
    `# Free hosted live-data MCP servers (${freeServers.length}, no token)`,
    '',
    `Paste one URL into Claude, ChatGPT, Cursor or any MCP client. No token and no account required. Full directory at ${u('/free-servers/')}.`,
    '',
    ...table(['Server', 'Description, hosted URL and tools'], freeRows),
    '',
    '# Office MCP servers',
    '',
    ...all.filter((s) => !s.satellite).map(block),
    '# Free calculator servers',
    '',
    ...all.filter((s) => s.satellite).map(block),
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
