<template>
  <div class="docs-article">
    <div class="docs-article__head">
      <div>
        <h1 class="docs-article__title">Security</h1>
        <p class="docs-article__lead">
          Protection for any service: Layer-4 flood mitigation for all traffic, plus WAF profiles and Proxy Shield for HTTP sites — websites, APIs and streaming.
        </p>
      </div>
      <RouterLink class="docs-panel-link" :to="{ name: 'site-settings', query: { tab: 'waf' } }">
        Open Protect
      </RouterLink>
    </div>
    <div class="docs-article__body">
      <h2 class="docs-subhead">When to use L4 vs L7</h2>
      <div class="docs-split">
        <div class="docs-concept">
          <h3>Layer 4 (Sparta / XDP)</h3>
          <p>
            Stops volumetric network floods — SYN, ACK, RST, STOMP (TCP PSH+ACK), UDP, ICMP, GRE — and drops SOCKET scans (NULL, XMAS, FIN) before HTTP.
            Works for <strong>any</strong> TCP/UDP service on the edge, including game servers, VoIP, DNS and mail. Tune
            under Configure edges → <strong>L4 firewall</strong>.
          </p>
        </div>
        <div class="docs-concept">
          <h3>Layer 7 (Athens / WAF)</h3>
          <p>
            Protects HTTP applications — floods, bots, geo, headers, and IP lists. On each site open
            <strong>Protect</strong>, pick a profile, and optionally tune intents. Add
            <RouterLink :to="{ name: 'docs-proxy-shield' }">Proxy Shield</RouterLink> for edge-level attack defense, anonymizer
            blocking and account-sharing control, and per-edge <strong>L7 Guard</strong> for abusive clients. Advanced rule tabs stay available for experts.
          </p>
        </div>
      </div>

      <h2 id="protection-profiles" class="docs-subhead docs-anchor">Protection profiles</h2>
      <p class="docs-lead">
        New L7 sites get <strong>Standard</strong> by default. Profiles are shared predefined packs; changing a quick-tuning toggle, or clicking <strong>Customize for this site</strong> under Show advanced WAF rules, creates a custom copy for that site only.
      </p>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Profile</th>
              <th>Customer promise</th>
              <th>What it turns on</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in PROFILES" :key="row.name">
              <td class="nowrap"><strong>{{ row.name }}</strong></td>
              <td>{{ row.promise }}</td>
              <td>{{ row.rules }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="protection-intents" class="docs-subhead docs-anchor">Quick tuning (intents)</h2>
      <p class="docs-lead">
        On <strong>Configure sites → Protect</strong>, intents map to the engines below without opening every rule tab.
      </p>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Intent</th>
              <th>Uses</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in INTENTS" :key="row.name">
              <td class="nowrap"><strong>{{ row.name }}</strong></td>
              <td>{{ row.uses }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="docs-lead">
        Block style Soft / Hard / Ban a while maps to Deny / Drop / Drop+Block on the tuned rules.
      </p>

      <h2 id="waf-rule-types" class="docs-subhead docs-anchor">Advanced WAF rule types</h2>
      <p class="docs-lead">
        Power users and MSPs can still manage reusable packs under
        <RouterLink :to="{ name: 'waf-rules' }">WAF rules</RouterLink>
        or click <strong>Show advanced WAF rules</strong> on a site's Protect tab. Each rule matches a URL pattern (<code>/*</code> for all paths) and can be switched on or off without deleting it.
      </p>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Matches on</th>
              <th>Use it to</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in WAF_TYPES" :key="row.type">
              <td class="nowrap">
                <strong>{{ row.type }}</strong>
                <div v-if="row.soon" class="docs-soon">Not saved yet</div>
              </td>
              <td>{{ row.fields }}</td>
              <td>{{ row.use }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="docs-subhead">What happens on a match</h2>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Behavior</th>
              <th>Effect</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Deny</strong></td>
              <td>Answer with an error page. The client sees the request was refused.</td>
            </tr>
            <tr>
              <td><strong>Drop</strong></td>
              <td>Close the connection without answering. Cheaper for the edge and gives bots nothing to learn from.</td>
            </tr>
            <tr>
              <td><strong>Drop + Block</strong></td>
              <td>Drop, and also add the client IP to <strong>Temporary blocks</strong> so its next requests are refused early.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="docs-lead">
        Blocked requests appear in
        <RouterLink :to="{ name: 'firewall-analytics' }">Firewall (L7)</RouterLink>; see
        <RouterLink :to="{ name: 'docs-metrics', hash: '#firewall' }">metric definitions</RouterLink>.
      </p>
      <ul class="docs-bullets">
        <li>
          Profiles and packs sync to every attached edge via Angelos.
        </li>
        <li>
          Edge-scoped and global IP blocks:
          <RouterLink :to="{ name: 'temp-blocks' }">Temporary blocks</RouterLink>
          and Configure edges → Blocked IPs / Allowed IPs.
        </li>
      </ul>

      <h2 class="docs-subhead">Three kinds of “blocks”</h2>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Where</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Temporary blocks</strong></td>
              <td>
                <RouterLink :to="{ name: 'temp-blocks' }">Analytics → Temporary blocks</RouterLink>
              </td>
              <td>Short-lived IP bans from Drop+Block, L7 Guard, Proxy Shield auto-ban, or added by hand with a TTL. Expire automatically.</td>
            </tr>
            <tr>
              <td><strong>L4 block / allow list</strong></td>
              <td>Configure edges → Blocked IPs / Allowed IPs (L4 firewall)</td>
              <td>Persistent network-layer IP lists on a single edge, before HTTP.</td>
            </tr>
            <tr>
              <td><strong>WAF IP lists</strong></td>
              <td>Protect → Show advanced WAF rules → Whitelist / Blacklist, or WAF rules → Configure</td>
              <td>Policy packs applied to sites: refuse or trust IPs/CIDRs on matched URLs.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'

const PROFILES = [
  { name: 'Off', promise: 'Pass traffic with no WAF rules.', rules: 'Empty pack — useful while debugging.' },
  { name: 'Essential', promise: 'Basic abuse cover for any site.', rules: 'Anti-CC, per-second limit, 404 scanner throttle, scraper user-agents.' },
  { name: 'Standard', promise: 'Recommended default for new sites.', rules: 'Essential plus sensitive-path limits and high-risk GEO deny.' },
  { name: 'Strict', promise: 'High-risk or under attack.', rules: 'Tighter thresholds, Challenge / Drop+Block, stricter GEO and UA filters.' },
  { name: 'Custom', promise: 'Site-specific pack after fork or Advanced edits.', rules: 'Full rule editor for that site only.' },
]

const INTENTS = [
  { name: 'Stop request floods', uses: 'Anti-CC and per-second frequency limits' },
  { name: 'Block scanners', uses: 'Response frequency limits on 404 / 401' },
  { name: 'Block high-risk countries', uses: 'GEO blacklist' },
  { name: 'Challenge suspected bots', uses: 'Anti-CC action Challenge vs Return Code' },
  { name: 'Block style', uses: 'Soft = Deny, Hard = Drop, Ban a while = Drop+Block' },
]

const WAF_TYPES = [
  { type: 'Whitelist', fields: 'IP or CIDR list · URL · method', use: 'Let trusted sources (office, monitoring, payment callbacks) through without further checks.' },
  { type: 'Blacklist', fields: 'IP or CIDR list · URL · method', use: 'Refuse known bad sources on part or all of a site.' },
  { type: 'GEO locations', fields: 'Countries · black or white list · URL', use: 'Allow only the countries you serve, or refuse specific ones.' },
  { type: 'IP reputation', fields: 'IP or CIDR · risk score · category', use: 'Act on sources by threat score. The panel shows sample rows and does not save yet.', soon: true },
  { type: 'Anti CC', fields: 'URL · method · threshold · window', use: 'Stop request floods (CC attacks) against expensive pages such as login or search.' },
  { type: 'Interval limit', fields: 'URL · seconds · request count', use: 'Cap requests per client over a window, for example 100 per 60 s on an API.' },
  { type: 'Per-second limit', fields: 'URL · request count · burst', use: 'Smooth short bursts; burst is how far a client may go over for a moment.' },
  { type: 'Response freq', fields: 'URL · response code · seconds · count', use: 'Act on clients that keep triggering a status, such as many 404s (scanners) or 401s (password guessing).' },
  { type: 'Anti header', fields: 'URL · header · value · block mode', use: 'Refuse requests with a missing or suspicious header value.' },
  { type: 'User agent', fields: 'URL · user agent · match type', use: 'Refuse or allow clients by User-Agent, such as known scrapers.' },
  { type: 'Advanced rule', fields: 'Custom expressions', use: 'Combine conditions in one rule. Planned; the tab is a placeholder for now.', soon: true },
]
</script>

<style scoped>
.docs-soon {
  margin-top: 2px;
  font-size: 11px;
  font-weight: 500;
  color: var(--dorian-gold-500, #c9a24a);
}
</style>
