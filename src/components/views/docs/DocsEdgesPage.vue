<template>
  <div class="docs-article">
    <div class="docs-article__head">
      <div>
        <h1 class="docs-article__title">Edges</h1>
        <p class="docs-article__lead">Deploy, monitor, and configure protection nodes.</p>
      </div>
      <RouterLink class="docs-panel-link" :to="{ name: 'server-list' }">Open All edges</RouterLink>
    </div>
    <div class="docs-article__body">
      <h2 class="docs-subhead">New Edge wizard</h2>
      <p class="docs-lead">
        On <RouterLink :to="{ name: 'server-list' }">All edges</RouterLink>, open
        <strong>New Edge</strong>. The wizard walks through three stages:
      </p>
      <div class="docs-callout docs-callout--info">
        <strong>Customers order edges</strong>
        <span>
          The New Edge wizard is for Admins. Customer accounts add edges through
          <RouterLink :to="{ name: 'orders' }">Orders</RouterLink>; the operator runs this setup after payment.
        </span>
      </div>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Step</th>
              <th>What you provide</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Connection</td>
              <td>Name, IP, SSH user / password / port (default 22), optional users</td>
              <td>Host must be reachable from the control plane over SSH</td>
            </tr>
            <tr>
              <td>Version</td>
              <td>Compatible Dorian build for the detected OS</td>
              <td>OS is probed over SSH before you pick a package</td>
            </tr>
            <tr>
              <td>License</td>
              <td>Trial, L4, L7, or Unified · Monthly / Annual</td>
              <td>Paid tiers can generate a new license or reuse an existing file</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul class="docs-bullets">
        <li>
          Deploy installs the edge agent (Angelos) plus the L4 firewall and L7 proxy (“Deploying package… may take a
          minute”).
        </li>
        <li>
          On success, the card shows license, version, uptime and live traffic. Service chips
          show <strong>Agent / L4 firewall / L7 proxy</strong> — hover for the last known reason.
        </li>
        <li>
          Later you can <strong>Upgrade</strong> the build (license/SSH unchanged) or open
          <RouterLink :to="{ name: 'server-settings' }">Configure</RouterLink> for day-2 ops.
        </li>
      </ul>

      <h2 class="docs-subhead">Configure edges</h2>
      <p class="docs-lead">
        Route:
        <RouterLink :to="{ name: 'server-settings' }">Configure edges</RouterLink>
        <span class="docs-path num">/app/servers/settings</span>
      </p>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Tab</th>
              <th>Purpose</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Basic info</td>
              <td>Edge name, IP, SSH credentials and port, and assigned users</td>
            </tr>
            <tr>
              <td>Monitor</td>
              <td>
                CPU, memory, disk, swap, load, uptime, temperature, and network throughput,
                plus SSH summary and power actions; start · stop · refresh for the edge agent (Angelos),
                L4 firewall (Sparta) and L7 proxy (Athens)
              </td>
            </tr>
            <tr>
              <td>Ports</td>
              <td>Edge listening ports (HTTP/HTTPS) and system-bound ports</td>
            </tr>
            <tr>
              <td>L4 firewall</td>
              <td>
                XDP firewall (Sparta): protection mode, sensitivity, NIC, attach mode, block duration; TCP
                connection limit; SYN / ACK / RST / STOMP (TCP PSH+ACK) floods; SOCKET scans (NULL, XMAS, FIN); ICMP / UDP / GRE floods; geo IP check
              </td>
            </tr>
            <tr>
              <td>Blocked IPs</td>
              <td>Source IPs dropped by this edge’s XDP firewall</td>
            </tr>
            <tr>
              <td>Allowed IPs</td>
              <td>Trusted sources that bypass L4 blocking</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="docs-lead">
        Time-limited bans from Drop + Block rules, L7 Guard and manual entries live under
        <RouterLink :to="{ name: 'temp-blocks' }">Temporary blocks</RouterLink>. L4 firewall, Blocked IPs and
        Allowed IPs need a valid L4 license.
      </p>
      <p class="docs-lead">
        <RouterLink :to="{ name: 'l7-guard' }">L7 Guard</RouterLink> (Security → L7 Guard) is the per-IP HTTP abuse
        detector for an edge: Rapid Reset / 444 / malformed / request thresholds, block TTL, optional XDP escalation
        and allow-listed IPv4 addresses. Each edge has its own settings, they cover every site on that edge, and they
        need a valid L7 license.
      </p>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
</script>
