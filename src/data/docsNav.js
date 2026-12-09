/** In-app Docs navigation — one route per article (CDN-style). */

export const docsNav = [
  {
    group: 'Start here',
    items: [
      {
        slug: 'get-started',
        name: 'docs-get-started',
        title: 'Get started',
        description: 'From an empty console to a protected domain',
        keywords: 'onboard deploy first setup checklist',
      },
      {
        slug: 'architecture',
        name: 'docs-architecture',
        title: 'Architecture',
        description: 'Control plane, edge agent, L4 firewall and L7 proxy',
        keywords: 'angelos athens sparta edge site waf agent',
      },
    ],
  },
  {
    group: 'Build',
    items: [
      {
        slug: 'edges',
        name: 'docs-edges',
        title: 'Edges',
        description: 'Deploy, monitor, and configure your edges',
        keywords: 'server ssh new edge xdp l4 firewall blocked allowed ip monitor ports sparta l7 guard license',
      },
      {
        slug: 'sites',
        name: 'docs-sites',
        title: 'Sites',
        description: 'Domains, certificates, delivery, origins and edge assignment',
        keywords: 'domain website api streaming ssl certificate https origin upstream routing delivery cache purge compress gzip ports lets encrypt acme zerossl dns',
      },
      {
        slug: 'security',
        name: 'docs-security',
        title: 'Security',
        description: 'Protection profiles, WAF rules, blocks, and L4 mitigation',
        keywords: 'waf protect profile standard strict blacklist whitelist geo rate limit anti cc bot l4 l7 temporary block game tcp udp',
      },
      {
        slug: 'proxy-shield',
        name: 'docs-proxy-shield',
        title: 'Proxy Shield',
        description: 'Edge protection for websites, APIs and streaming services',
        keywords: 'proxy shield edge protection website api streaming iptv xtream sharing attack mode device scan cli',
      },
    ],
  },
  {
    group: 'Operate',
    items: [
      {
        slug: 'insights',
        name: 'docs-insights',
        title: 'Insights',
        description: 'Security events, traffic, Live access, and Export & history',
        keywords: 'analytics traffic cache performance security events firewall ddos proxy shield temporary blocks live access log export bandwidth',
      },
      {
        slug: 'licensing',
        name: 'docs-licensing',
        title: 'Licensing',
        description: 'Orders, per-edge and per-site licenses, renewals, and add-ons',
        keywords: 'trial l4 l7 unified monthly annual price order invoice payment renew cancel add-on upgrade billing',
      },
      {
        slug: 'account',
        name: 'docs-account',
        title: 'Account & team',
        description: 'Sign-in, sessions, 2FA, members, API tokens, webhooks, and audit log',
        keywords: 'profile team audit api token admin session 2fa invite password reset webhook slack discord telegram alert',
      },
    ],
  },
  {
    group: 'Reference',
    items: [
      {
        slug: 'api',
        name: 'docs-api',
        title: 'API reference',
        description: 'Endpoints, scopes, and errors for automation',
        keywords: 'api rest token curl endpoint scope automation ci',
      },
      {
        slug: 'metrics',
        name: 'docs-metrics',
        title: 'Metric definitions',
        description: 'What every analytics number counts',
        keywords: 'metrics hit ratio bandwidth p95 latency nic l7 dropped blocked',
      },
      {
        slug: 'troubleshooting',
        name: 'docs-troubleshooting',
        title: 'Troubleshooting',
        description: 'Fix common first-week issues',
        keywords: 'expired unknown angelos port dns ssl',
      },
      {
        slug: 'faq',
        name: 'docs-faq',
        title: 'FAQ',
        description: 'Quick answers to common questions',
        keywords: 'questions help',
      },
      {
        slug: 'glossary',
        name: 'docs-glossary',
        title: 'Glossary',
        description: 'Terms used across the console',
        keywords: 'definitions terms',
      },
      {
        slug: 'cheat-sheet',
        name: 'docs-cheat-sheet',
        title: 'Route cheat sheet',
        description: 'Jump to any console path',
        keywords: 'routes paths navigation',
      },
      {
        slug: 'changelog',
        name: 'docs-changelog',
        title: "What's new",
        description: 'Recent changes to the console',
        keywords: 'changelog release new updates',
      },
    ],
  },
]

export const docsPages = docsNav.flatMap((group) => group.items)

export function docsPageByName(name) {
  return docsPages.find((page) => page.name === name) || null
}

export function docsAdjacent(name) {
  const index = docsPages.findIndex((page) => page.name === name)
  if (index < 0) return { prev: null, next: null }
  return {
    prev: index > 0 ? docsPages[index - 1] : null,
    next: index < docsPages.length - 1 ? docsPages[index + 1] : null,
  }
}
