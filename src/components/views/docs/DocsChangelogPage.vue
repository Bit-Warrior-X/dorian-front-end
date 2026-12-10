<template>
  <div class="docs-article">
    <h1 class="docs-article__title">What's new</h1>
    <p class="docs-article__lead">Changes to the console, newest first.</p>
    <div class="docs-article__body">
      <template v-for="release in RELEASES" :key="`${release.date}-${release.title}`">
        <div class="docs-version">
          <h2>{{ release.title }}</h2>
          <time :datetime="release.date">{{ release.label }}</time>
        </div>
        <ul class="docs-bullets">
          <li v-for="item in release.items" :key="item">{{ item }}</li>
        </ul>
      </template>
    </div>
  </div>
</template>

<script setup>
const RELEASES = [
  {
    date: '2026-12-10',
    label: '10 Dec 2026',
    title: 'Quieter, easier-to-read panel',
    items: [
      'Stat cards across Analytics, Edges, Services, Team and Profile show numbers in one neutral colour; only real problems (for example services needing attention) are highlighted.',
      'Charts label their axes in the panel font, and chart and edge cards no longer have tinted backgrounds.',
      'Configure edge and Configure site titles match the other pages, and the edge host details are easier to scan.',
      'Temporary blocks has a single filter bar like the other lists, and Profile shows your six latest sessions with a "Show all" button.',
      'Numbers, times and counters use the regular panel font with even-width digits instead of a code font. IPs, request IDs, logs and code keep the code font.',
      'Page and card headings no longer repeat the menu section above them (for example "Delivery" over Sites), and the decorative dots and tints on stat cards are gone.',
      'Rule sets read "Standard protection" and "Strict protection · example.com" instead of "Protection — Standard - example.com". Stored names and the API are unchanged.',
      'Phones: the menu button sits in the top-left corner instead of over the page, filters use the full width, and dashboard stats show two per row.',
      'The Security events list loads about three times faster.',
      'Security events: the summary under the title counts attack periods, as the timeline does, and lists refused requests separately. The timeline ruler shows one short label per mark (dates only where the day changes), and the charts use the same L4 and L7 colours as the timeline. An empty chart says so instead of drawing a flat line.',
      'Analytics filters: the Apply button sits level with the fields, and on phones the fields and time ranges use the full width.',
      'Help tooltips (the ⓘ icons) no longer show a scrollbar or cut off their text, keep their pointer on the icon near the window edge, and long help opens wider.',
      'Dialogs: confirmations share one layout, with a red button for anything that deletes, removes or resets, and Esc to cancel. WAF rule dialogs use the same names as the rule list (for example "Add interval limit rule"), show "Edit …" when editing, and say "Enabled" instead of "Yes / No". Field hints in forms are grey again instead of looking like filled-in values.',
      'L7 Guard moved from Configure edge to its own page under Security, next to WAF rules. It still has one set of settings per edge, covering every site on that edge.',
      'Admins: changing an edge\'s tier without an order moved from the Services page to Edges → ⋯ → Change tier (no charge). It now asks for a reason, which goes into the audit log, and the edge card shows “Set by admin” until an order sets its license again. Customers no longer see a License item they could not use.',
    ],
  },
  {
    date: '2026-12-10',
    label: '10 Dec 2026',
    title: 'Edge offline alerts',
    items: [
      'When an edge sends no report for 5 minutes, admins and the edge\'s users get an "Edge offline" alarm in the bell; it turns into "Edge back online" with the outage length when the edge reports again. Click it to open the edge.',
      'Webhooks can send these too: tick Edge health on a webhook (Account → Webhooks).',
      'The Edges page loads faster with several people watching it: edge readings are shared for 10 seconds, and an edge that refuses the panel\'s SSH login is retried once a minute instead of on every refresh.',
    ],
  },
  {
    date: '2026-12-09',
    label: '9 Dec 2026',
    title: 'Webhooks: alerts in Slack, Discord and Telegram',
    items: [
      'Account → Webhooks sends attacks (L4 and L7 floods on your edges, Proxy Shield attack mode), license and order events to Slack, Discord, Telegram or signed JSON on any HTTPS URL. Alerts arrive even when nobody has the console open.',
      'Each webhook picks its events, can be paused, and shows its recent deliveries. Send test checks the channel. JSON requests are signed with HMAC-SHA256; see Docs → Account & team → Webhooks.',
    ],
  },
  {
    date: '2026-12-09',
    label: '9 Dec 2026',
    title: 'Search and jump anywhere',
    items: [
      'Press Ctrl K (⌘K on Mac), or / when you are not typing, to open the command bar. Search sites, edges, pages and docs, or jump straight to a site\'s Delivery, Protect, Proxy Shield, Origin or Certificates tab.',
      'Quick actions from the command bar: add a site or an edge, order an add-on, switch between light and dark.',
      'Sites and Configure site have one header instead of two, with search, alerts and theme beside the page actions.',
      'Idle sites (enabled, no traffic in the latest sample) are shown in grey rather than amber, so amber means something needs a look.',
      'WAF rules has the search, alerts and theme controls like every other page; Services keeps its buttons on one row.',
      'Phones: the Sites list shows domain, status and actions without scrolling sideways.',
    ],
  },
  {
    date: '2026-12-09',
    label: '9 Dec 2026',
    title: 'Proxy Shield is ordered per site',
    items: [
      'Proxy Shield is now ordered per site as a paid add-on (Orders → Add-on, or Order Proxy Shield on the site). It has no request quota, is billed in the site\'s period and renews with the site. When the add-on ends, Shield turns off and the site stays online.',
      'Customers turn Shield on once the add-on is licensed; admins can still turn it on for trials and support.',
    ],
  },
  {
    date: '2026-12-09',
    label: '9 Dec 2026',
    title: 'Block Tor uses the real exit list',
    items: [
      'Block Tor now refuses addresses on the Tor Project exit-relay list, refreshed hourly on every edge. Before, it only caught networks with "tor" in their name.',
      'Block VPN and Block datacenter now use public lists of VPN and hosting networks (ASNs), refreshed hourly on every edge.',
      'VPN and datacenter detection match whole words in the network name, so viewers on carriers such as Colombia Movil, Telstra Victoria or Google Fiber are no longer refused.',
      'The Bad IP lists chip shows the Tor exit count and warns when an edge has not synced its lists for 3 hours.',
    ],
  },
  {
    date: '2026-12-07',
    label: '7 Dec 2026',
    title: 'Proxy Shield becomes an add-on',
    items: [
      'Proxy Shield is now an opt-in add-on per site, off by default. Its first profile is Xtream / IPTV: account sharing, user blocks, device-ID scans, stream and API limits run only on sites that turn it on.',
      'General edge rules moved under WAF for every site: Edge rules (attack, scanner traps, deny direct IP, VPN / Tor / datacenter, ASN, request filters) and Access mode (maintenance, whitelist only).',
      'Scanner traps and smart detection are off for new sites (traps banned visitors of /wp-admin and /wp-login.php on every site).',
      'Timed user blocks and sharing closures now end on time on the edge.',
      'Attack mode is now enforced per site on the edges: Auto arms above the threshold or the multiple of the learned normal rate, Always stays armed. While armed, IPs new to the site get 60 requests per 10 s; visitors who already had answers keep going. Start, peaks and end raise an alarm.',
      'Concurrent stream limits count streams (channels, movies), not connections, and no longer drift after a stream plays for more than two minutes.',
      'Smart detection scores floods, error rates, 404 scanning, failed sign-ins, User-Agent switching and device-ID scans together; 50 points trips it.',
      'Edges: L4 and L7 are licensed per layer; an L7 guard block falls back to nftables when Sparta is not running.',
    ],
  },
  {
    date: '2026-12-01',
    label: '1 Dec 2026',
    title: 'Proxy Shield for any service',
    items: [
      'Proxy Shield moved into Configure sites → Protect, with a service type (General, Website, API, Streaming) that shows only the controls that fit.',
      'New Analytics → Proxy Shield page: refusals by reason, decision log, and closed accounts or devices.',
      'Orders and New order: place, pay and track licenses from the console; Licensing links each license to its order.',
      'Overview filters now apply to egress and cache hit; Requests blocked counts L7 refusals and shows L4 attacks alongside.',
      'Edges cards show plain service names (Agent, L4 firewall, L7 proxy) and live NIC traffic.',
      'Temporary blocks accept TTLs like 30m, 12h or 7d. WAF IP lists validate addresses before saving.',
      'Changing your sign-in email now asks for your current password.',
    ],
  },
  {
    date: '2026-10-20',
    label: '20 Oct 2026',
    title: 'Account security and team management',
    items: [
      'Signing out, blocking, demoting, or deleting a member now takes effect immediately.',
      'Keep me signed in for 30 days; see and sign out your active sessions from Profile.',
      'Admins can require two-factor authentication for Admins or for everyone.',
      'Invite members with a one-time link, and create password reset links from Team. Forgot password on the sign-in page.',
      'API tokens get access levels (Read only, Custom, Full access) and an expiry date.',
      'Redesigned Profile, Team, and Audit log. The audit log adds date ranges, CSV export, and a result filter.',
      'Licensing shows days left for every edge in one table. Paid tier changes are Admin-only and ask for confirmation.',
      'New docs: API reference, metric definitions, and this page.',
    ],
  },
  {
    date: '2026-10-19',
    label: '19 Oct 2026',
    title: 'L4 attack detection',
    items: [
      'Security events and DDoS (L4) name the flood method that triggered each attack.',
      'Overview dashboard refresh.',
    ],
  },
  {
    date: '2026-10-14',
    label: '14 Oct 2026',
    title: 'Control plane rebuild',
    items: [
      'Rebuilt control plane back-end.',
      'XDP, Block IP, and Allow IP stay locked on edges without a valid L4 license.',
      'Fixes in Configure sites.',
    ],
  },
  {
    date: '2026-09-24',
    label: '24 Sep 2026',
    title: 'Trial licenses and docs',
    items: [
      'Trial is a 3-day evaluation of L4 and L7 on one edge.',
      'In-app Docs.',
      'Edge settings stay in sync between Angelos and the control plane.',
    ],
  },
  {
    date: '2026-09-23',
    label: '23 Sep 2026',
    title: 'Analytics design',
    items: [
      'New layouts for Traffic and DDoS (L4).',
      'Edge and site filters fixed across analytics; steadier live access log.',
    ],
  },
  {
    date: '2026-09-21',
    label: '21 Sep 2026',
    title: 'Single sign-on',
    items: [
      'Sign in with Google, GitHub, or your SSO provider.',
      'Google accounts join as Active Users and go straight into the console.',
    ],
  },
  {
    date: '2026-09-16',
    label: '16 Sep 2026',
    title: 'Dashboard and cache',
    items: [
      'Cache hit ratio per site.',
      'IP filter in access logs.',
      'Chart sizing fixes and the new Dorian design.',
    ],
  },
  {
    date: '2026-08-20',
    label: '20 Aug 2026',
    title: 'Automatic SSL',
    items: [
      "Let's Encrypt certificates with DNS validation, and fixes for renewals.",
    ],
  },
]
</script>
