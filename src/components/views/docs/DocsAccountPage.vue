<template>
  <div class="docs-article">
    <div class="docs-article__head">
      <div>
        <h1 class="docs-article__title">Account &amp; team</h1>
        <p class="docs-article__lead">Sign-in, sessions, two-factor, members, API tokens, and the audit log.</p>
      </div>
      <RouterLink class="docs-panel-link" :to="{ name: 'users-information' }">Open Profile</RouterLink>
    </div>
    <div class="docs-article__body">
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Page</th>
              <th>Who</th>
              <th>Contents</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <RouterLink :to="{ name: 'users-information' }">Profile</RouterLink>
              </td>
              <td>Everyone</td>
              <td>Name and email, password, two-factor, active sessions, API tokens, your recent activity</td>
            </tr>
            <tr>
              <td>
                <RouterLink :to="{ name: 'users' }">Team</RouterLink>
              </td>
              <td>Admin</td>
              <td>Members, roles, edge access, invites and reset links, sign-in policy</td>
            </tr>
            <tr>
              <td>
                <RouterLink :to="{ name: 'users-history' }">Audit log</RouterLink>
              </td>
              <td>Admin</td>
              <td>Every change and sign-in with old and new values, date range filter, CSV export</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="sessions" class="docs-subhead docs-anchor">Signing in and sessions</h2>
      <ul class="docs-bullets">
        <li>
          A session lasts <strong>24 hours</strong>. Tick <strong>Keep me signed in</strong> to stay signed in for
          <strong>30 days</strong> on that device. Without it, the console also signs you out after 15 minutes
          without activity.
        </li>
        <li>
          Profile → <strong>Active sessions</strong> lists every device signed in to your account. Sign out one
          device, or all of them except the one you are using.
        </li>
        <li>
          Changing your password signs out your other sessions. Blocking, demoting, or deleting a member takes effect
          on their very next request, without waiting for the session to expire.
        </li>
        <li>
          Forgot your password? Use <strong>Forgot password</strong> on the sign-in page. When email is not
          configured, ask an Admin for a reset link from Team.
        </li>
      </ul>

      <h2 id="two-factor" class="docs-subhead docs-anchor">Two-factor authentication</h2>
      <ul class="docs-bullets">
        <li>
          Turn it on under Profile → <strong>Two-factor authentication</strong> with any authenticator app. Save
          the recovery codes; each one works once if you lose your phone.
        </li>
        <li>
          Admins can require it under Team → <strong>Sign-in policy</strong>: <em>Optional</em>,
          <em>Admins</em> (every Admin must use it), or <em>Everyone</em>. You need 2FA on your own account before
          you can require it.
        </li>
        <li>
          When the policy covers someone who has not set it up, they can sign in but only reach their Profile until
          they turn it on. An Admin can reset a member's 2FA from the Team row menu if they lose their device.
        </li>
      </ul>

      <h2 id="members" class="docs-subhead docs-anchor">Members, roles, and invites</h2>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Can do</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Admin</strong></td>
              <td>Everything, including Team, Audit log, sign-in policy, and paid license changes</td>
            </tr>
            <tr>
              <td><strong>User</strong></td>
              <td>Works with the edges an Admin assigns (or all edges) and their sites; manages their own Profile</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul class="docs-bullets">
        <li>
          <strong>Add member → Invite link</strong> creates the account as <em>Pending</em> and gives you a one-time
          link, valid for 7 days. The member opens it, picks a password, and becomes <em>Active</em>. With email
          configured, the link is also sent to them.
        </li>
        <li>
          <strong>Set password</strong> creates the account with a password you choose and share yourself.
        </li>
        <li>
          The row menu creates a <strong>password reset link</strong> (valid 24 hours), signs a member out
          everywhere, resets their 2FA, blocks, or deletes them. Each link works once.
        </li>
        <li>The console always keeps at least one active Admin; promote someone else before demoting the last one.</li>
      </ul>

      <h2 id="api-tokens" class="docs-subhead docs-anchor">API tokens</h2>
      <p class="docs-lead">
        Personal access tokens let scripts and CI call the same API the console uses. A token acts as you, limited
        by the access you pick. Create one under Profile → <strong>API tokens</strong>; the secret is shown once.
      </p>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Access</th>
              <th>Scopes</th>
              <th>Allows</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Read only</strong></td>
              <td><code class="nowrap">read</code></td>
              <td>GET requests on edges, sites, WAF rules, temporary blocks, and analytics</td>
            </tr>
            <tr>
              <td><strong>Custom</strong></td>
              <td>
                <span class="docs-code-list">
                  <code v-for="scope in CUSTOM_SCOPES" :key="scope">{{ scope }}</code>
                </span>
              </td>
              <td>Only the areas you tick. <em>Write</em> includes read for the same area.</td>
            </tr>
            <tr>
              <td><strong>Full access</strong></td>
              <td><code class="nowrap">*</code></td>
              <td>Everything your account can do, including tokens, sessions, team, and audit endpoints</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="docs-lead">Send the token in the <code>Authorization</code> header (or <code>X-API-Key</code>):</p>
      <pre class="docs-code">{{ tokenExample }}</pre>
      <ul class="docs-bullets">
        <li>
          Pick an expiry of 30 days, 90 days, 1 year, or never. Expired and revoked tokens get
          <code>401</code>; a request outside the token's access gets <code>403 insufficient_scope</code>.
        </li>
        <li>
          A token can never do more than its owner. If you are demoted to User, your tokens follow your new edge
          access; if you are blocked or deleted, they stop working. When the sign-in policy requires 2FA for you,
          your tokens pause until you turn it on.
        </li>
        <li>
          The token list shows when each one was last used. Revoke anything you do not recognise; creating and
          revoking tokens is recorded in the audit log.
        </li>
        <li>
          Endpoints and parameters are listed in the
          <RouterLink :to="{ name: 'docs-api' }">API reference</RouterLink>.
        </li>
      </ul>

      <h2 id="webhooks" class="docs-subhead docs-anchor">Webhooks</h2>
      <p class="docs-lead">
        Webhooks post events (attacks, edge outages, licenses, orders) to your own channel within seconds: Slack (and Mattermost or Rocket.Chat), Discord,
        Telegram, or signed JSON to any HTTPS URL. Add them under Account → <strong>Webhooks</strong>; every account
        can keep up to 10, and each one picks the events it wants.
      </p>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Events</th>
              <th>Types</th>
              <th>Sent when</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Attacks</strong></td>
              <td><code class="nowrap">attack.started</code> <code class="nowrap">attack.ended</code> <code class="nowrap">attack.active</code> <code class="nowrap">attack.resolved</code></td>
              <td>An edge you manage reports an L4 or L7 flood starting or stopping, or Proxy Shield arms or ends attack mode on your site. Admins get attacks on every edge.</td>
            </tr>
            <tr>
              <td><strong>Edge health</strong></td>
              <td><code class="nowrap">edge.offline</code> <code class="nowrap">edge.online</code></td>
              <td>An edge you manage sends no report for 5 minutes, and again when it reports. The same alarm shows in the bell. Admins get every edge.</td>
            </tr>
            <tr>
              <td><strong>Licenses</strong></td>
              <td><code class="nowrap">license.past_due</code> <code class="nowrap">license.expired</code> <code class="nowrap">license.cancelled</code> <code class="nowrap">license.cancel_scheduled</code> <code class="nowrap">license.active</code></td>
              <td>A license of yours is past due, expires or ends, is set not to renew, or is current again.</td>
            </tr>
            <tr>
              <td><strong>Orders</strong></td>
              <td><code class="nowrap">order.&lt;status&gt;</code></td>
              <td>An order of yours is paid, set up or cancelled; admins also get new orders to review.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="docs-lead">A JSON webhook receives a <code>POST</code> like this:</p>
      <pre class="docs-code">{{ webhookExample }}</pre>
      <p class="docs-lead">
        Check the signature before trusting a request: compute HMAC-SHA256 over
        <code>X-Dorian-Timestamp</code>, a dot, and the raw body, with the signing secret shown when you created the
        webhook, and compare it with <code>X-Dorian-Signature</code>. Reject timestamps older than five minutes.
      </p>
      <pre class="docs-code">{{ verifyExample }}</pre>
      <ul class="docs-bullets">
        <li>
          Each event is sent once per webhook. A timeout, <code>408</code>, <code>429</code> or <code>5xx</code> is
          retried twice (after 20 seconds and 2 minutes); other answers are final. Answer with any <code>2xx</code>.
        </li>
        <li>
          A webhook sends at most 30 events a minute; extra events in that minute are skipped and listed as such
          under <strong>Deliveries</strong>, which keeps 30 days of history.
        </li>
        <li>
          URLs must be HTTPS and reach a public address; the panel refuses private, loopback and link-local
          addresses, also after DNS. Redirects are not followed.
        </li>
        <li>
          URLs and bot tokens are stored encrypted and never shown again; the list shows only the host and the last
          characters. <strong>Send test</strong> posts a sample event so you can check the channel.
        </li>
      </ul>

      <h2 id="audit-log" class="docs-subhead docs-anchor">Audit log</h2>
      <ul class="docs-bullets">
        <li>
          Records who did what, to which resource, from which IP and browser, and whether it succeeded. Changes show
          old and new values; passwords, keys, and token secrets are never stored.
        </li>
        <li>
          Filter by time range (24h, 7d, 30d, 90d, all, or custom dates), category, action, result, or free text.
          Click a row for the request, status code, and full user agent.
        </li>
        <li>
          IP addresses are partly hidden on screen; tick <strong>Show full IPs</strong> to see them. <strong>Export
          CSV</strong> downloads the filtered rows with full values and UTC timestamps.
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'

const CUSTOM_SCOPES = ['analytics:read', 'edges:read', 'edges:write', 'sites:read', 'sites:write', 'waf:read', 'waf:write']

const origin = typeof window !== 'undefined' ? window.location.origin : 'https://panel.example.com'

const tokenExample = `# List your edges with a read-only token
curl -H "Authorization: Bearer dorian_pat_..." ${origin}/servers

# Same request with the alternative header
curl -H "X-API-Key: dorian_pat_..." ${origin}/servers`

const webhookExample = `POST /your/hook HTTP/1.1
Content-Type: application/json
User-Agent: Dorian-Webhooks/1
X-Dorian-Event: attack.started
X-Dorian-Delivery: 1842
X-Dorian-Timestamp: 1765280400
X-Dorian-Signature: sha256=5d1f…

{
  "id": 1842,
  "type": "attack.started",
  "category": "attack",
  "severity": "critical",
  "title": "L7 attack on edge-20",
  "body": "Edge edge-20 reports a L7 flood. Mitigation is running. peak 900 req/s · sites: shop.example.com.",
  "edge": "edge-20",
  "site": "",
  "occurredAt": "2026-12-09T10:00:00Z",
  "data": { "layer": "L7", "reqId": "…", "peakRps": 900, "sites": ["shop.example.com"] }
}`

const verifyExample = `// Node.js
const crypto = require('crypto')

function verify(req, rawBody, secret) {
  const ts = req.headers['x-dorian-timestamp']
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false
  const want = 'sha256=' + crypto.createHmac('sha256', secret).update(ts + '.' + rawBody).digest('hex')
  const got = req.headers['x-dorian-signature'] || ''
  return got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))
}`
</script>
