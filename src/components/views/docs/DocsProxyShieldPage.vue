<template>
  <div class="docs-article">
    <div class="docs-article__head">
      <div>
        <h1 class="docs-article__title">Proxy Shield</h1>
        <p class="docs-article__lead">
          Edge protection for any HTTP service — websites, APIs and streaming platforms. Stop floods, scanners,
          anonymizers and shared logins before they reach your origin.
        </p>
      </div>
      <RouterLink class="docs-panel-link" :to="{ name: 'site-settings', query: { tab: 'shield' } }">
        Open in Protect
      </RouterLink>
    </div>
    <div class="docs-article__body">
      <h2 class="docs-subhead">What it is</h2>
      <p class="docs-lead">
        Proxy Shield runs on your assigned CDN edges, in front of the origin and independent of the WAF profile.
        Every request hits the edge first; Shield decides allow or refuse (and can close an abused account), then
        healthy traffic continues to your origin. Saving a setting pushes it to the edge.
      </p>

      <h2 class="docs-subhead">Service type</h2>
      <p class="docs-lead">
        Pick what the site serves on the Proxy Shield card. It only changes which controls are shown — every
        protection still runs on the same edge.
      </p>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Good for</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in SHIELD_SERVICE_TYPES" :key="row.value">
              <td class="nowrap"><strong>{{ row.label }}</strong></td>
              <td>{{ row.hint }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="docs-subhead">Quick start</h2>
      <ol class="docs-list">
        <li>Assign an edge to the site (Delivery / site assignment).</li>
        <li>Open <strong>Configure sites → Protect</strong> and find the <strong>Proxy Shield</strong> card.</li>
        <li>Choose the <strong>service type</strong>, then turn on the protections you want — each switch saves instantly and pushes to the edge.</li>
        <li>Use <strong>Tune</strong> (or <strong>Show Shield settings</strong>) to adjust thresholds. Leave <strong>Access → Maintenance</strong> off unless you want a 503 page.</li>
        <li>Point DNS at the proxy IP; allow only that IP on the origin firewall.</li>
        <li>Watch <strong>Analytics → Proxy Shield</strong> for refusals, dry-run matches and closed accounts.</li>
      </ol>

      <h2 class="docs-subhead">Accounts</h2>
      <p class="docs-lead">
        Account sharing, per-account limits and user blocks need a login on each request. The edge reads it from
        HTTP Basic auth, a <code>username</code> query parameter (Xtream-style APIs) or a portal token. Services
        without logins can leave sharing off — IP-based protections work regardless.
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
import { SHIELD_SERVICE_TYPES } from '@/utils/shieldService'

const SECTIONS = [
  { name: 'Protect → Proxy Shield card', uses: 'Service type, live status and one-click switches: attack defense, scanner traps, VPN/Tor/datacenter, account sharing, device-ID scans (streaming).' },
  { name: 'Shield settings → Attack & network', uses: 'Attack thresholds, smart detection, ASN lists, request filters.' },
  { name: 'Shield settings → Access', uses: 'Whitelist-only, maintenance, request-rate and concurrency limits, auto-ban, manual account blocks.' },
  { name: 'Shield settings → Sharing', uses: 'Sharing thresholds, closed accounts, device-ID scan limits.' },
  { name: 'Shield settings → Tools', uses: 'Ask assistant, CLI helpers, rule backups.' },
  { name: 'Analytics → Proxy Shield', uses: 'Refusals by reason, top refused IPs, dry-run matches, searchable decision log, closed accounts (reopen), sharing activity, device-ID scan bans.' },
]
</script>
