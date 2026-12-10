<template>
  <div class="docs-article">
    <div class="docs-article__head">
      <div>
        <h1 class="docs-article__title">Proxy Shield</h1>
        <p class="docs-article__lead">
          An optional add-on that protects a specific application on top of the WAF. The first profile is for
          Xtream Codes / XUI IPTV panels: account sharing, user blocks, device-ID scans, stream and API limits.
        </p>
      </div>
      <RouterLink class="docs-panel-link" :to="{ name: 'site-settings', query: { tab: 'shield' } }">
        Open in Protect
      </RouterLink>
    </div>
    <div class="docs-article__body">
      <h2 class="docs-subhead">What it is</h2>
      <p class="docs-lead">
        Every site gets the WAF: IP lists, countries, rate limits, header rules, plus general edge rules —
        access mode (maintenance, whitelist only), scanner traps, deny direct IP, VPN / Tor / datacenter and
        ASN blocking, and request filters with dry-run. These work for any website and are all off until you
        turn them on, under <strong>Protect → WAF</strong>. Attack mode is the exception: it is on (Auto) for
        every site.
      </p>
      <p class="docs-lead">
        Proxy Shield is off by default. Turn it on under <strong>Protect → Proxy Shield → Setup</strong> and pick
        the profile that matches the application behind the site. Its checks then run on the edge, after the
        WAF. Saving a setting pushes it to the edge.
      </p>

      <h2 class="docs-subhead">Billing</h2>
      <p class="docs-lead">
        Proxy Shield is a paid add-on per site, with no request quota. Order it under
        <strong>Orders → Add-on</strong> (or <strong>Order Proxy Shield</strong> on the site's Proxy Shield card) for a
        site that already has a site license. It is billed in the site's period, prorated to the site's renewal
        date, and renews with the site. If the add-on expires or is cancelled, Shield is turned off and the site
        keeps being served; your Shield settings are kept for when you order it again. If the site license ends,
        the add-on ends with it.
      </p>

      <h2 class="docs-subhead">Profiles</h2>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Profile</th>
              <th>Adds</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in SHIELD_ADDON_CHOICES" :key="row.value">
              <td class="nowrap"><strong>{{ row.label }}</strong></td>
              <td>{{ row.hint }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="docs-subhead">Quick start</h2>
      <ol class="docs-list">
        <li>Assign an edge to the site (Delivery / site assignment).</li>
        <li>Order the Proxy Shield add-on for the site (see Billing).</li>
        <li>Open <strong>Configure sites → Protect</strong> and find the <strong>Proxy Shield</strong> card.</li>
        <li>Under <strong>Proxy Shield → Setup</strong>, choose the profile, then turn on the protections you want — each switch saves instantly and pushes to the edge.</li>
        <li>Use <strong>Tune</strong> (or <strong>Show Shield settings</strong>) to adjust thresholds. Leave <strong>Access → Maintenance</strong> off unless you want a 503 page.</li>
        <li>Point DNS at the proxy IP; allow only that IP on the origin firewall.</li>
        <li>Watch <strong>Analytics → Proxy Shield</strong> for refusals, dry-run matches and closed accounts.</li>
      </ol>

      <h2 class="docs-subhead">Attack mode</h2>
      <p class="docs-lead">
        Each edge counts the requests every site gets per minute and learns the site's normal level over its
        first 10 minutes of traffic. <strong>Auto</strong> arms when the rate passes the threshold (default
        3,000 a minute) or the multiple of normal (default 5×, never below 300 a minute), and disarms after a
        minute back under half that level. <strong>Always</strong> stays armed; <strong>Off</strong> never arms.
      </p>
      <ul class="docs-list">
        <li>While armed, an IP that has not had a successful answer from the site may send 60 requests per 10 s; more are refused, and an IP reaching 180 is banned from the site for 10 minutes.</li>
        <li>Visitors and viewers who already had answers are not limited, so open streams keep playing.</li>
        <li>Start, new peaks and end raise a panel alarm for the site's owner and admins, and appear in the decision log.</li>
        <li>L7 Guard (Security → L7 Guard) runs on top for every site on the edge; the two do not replace each other.</li>
      </ul>

      <h2 class="docs-subhead">Accounts</h2>
      <p class="docs-lead">
        In the Xtream profile, account sharing, per-account limits and user blocks need the Xtream user on each
        request. The edge reads it from the <code>username</code> query parameter, the
        <code>/live|movie|series/USER/PASS/</code> path, or HTTP Basic auth.
      </p>

      <h2 class="docs-subhead">Sections</h2>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Tab</th>
              <th>Use it for</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in SECTIONS" :key="row.name">
              <td class="nowrap"><strong>{{ row.name }}</strong></td>
              <td>{{ row.uses }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="docs-subhead">Common gotchas</h2>
      <ul class="docs-list">
        <li><strong>503 for everyone</strong> — Access → Maintenance is on (or whitelist-only without your IP).</li>
        <li><strong>Empty status chips</strong> — no edge assigned to the site yet.</li>
        <li><strong>Filters not blocking</strong> — still in dry-run; switch to Enforce after checking Analytics.</li>
        <li><strong>Sharing never triggers</strong> — requests carry no login the edge can read (see Accounts above).</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { SHIELD_ADDON_CHOICES } from '@/utils/shieldService'

const SECTIONS = [
  { name: 'WAF → Edge rules', uses: 'Attack thresholds, smart detection, scanner traps, deny direct IP, VPN / Tor / datacenter, ASN lists, request filters with dry-run. Any site.' },
  { name: 'WAF → Access mode', uses: 'Whitelist-only and maintenance. Any site.' },
  { name: 'Proxy Shield → Setup', uses: 'Turn the add-on on, pick the profile, one-click switches for account sharing and device-ID scans.' },
  { name: 'Proxy Shield → Limits & users', uses: 'Xtream API rate limit, concurrent streams per IP and per user, auto-ban, manual account blocks.' },
  { name: 'Proxy Shield → Sharing', uses: 'Sharing thresholds, closed accounts, device-ID scan limits.' },
  { name: 'Summary → Tools', uses: 'Ask assistant, CLI helpers, rule backups.' },
  { name: 'Analytics → Proxy Shield', uses: 'Refusals by reason, top refused IPs, dry-run matches, searchable decision log, closed accounts (reopen), sharing activity, device-ID scan bans.' },
]
</script>
