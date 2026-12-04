<template>
  <div class="docs-article">
    <div class="docs-article__head">
      <div>
        <h1 class="docs-article__title">Sites</h1>
        <p class="docs-article__lead">Any HTTP service — websites, APIs or streaming — with its domain, origins, certificates, cache and protection.</p>
      </div>
      <RouterLink class="docs-panel-link" :to="{ name: 'site-list' }">Open All sites</RouterLink>
    </div>
    <div class="docs-article__body">
      <h2 class="docs-subhead">New Site wizard</h2>
      <ul class="docs-bullets">
        <li><strong>Basics</strong> — hostname only (not <code>host:port</code>) and an optional WAF rule (empty = Standard profile).</li>
        <li><strong>SSL</strong> — not configured, automatic (ACME), or manual PEM.</li>
        <li><strong>Edges</strong> — which protection nodes terminate this site.</li>
        <li><strong>Ports</strong> — HTTP/HTTPS listen ports on those edges.</li>
        <li><strong>Origins</strong> — upstream inventory (<code>ip:port</code> + protocol) and port → origin routing.</li>
      </ul>
      <p class="docs-lead">
        Change routing later under <strong>Origin</strong> (for example port 80 → origin1/origin2, port 443 → origin8).
      </p>

      <h2 class="docs-subhead">Configure sites</h2>
      <p class="docs-lead">
        Route:
        <RouterLink :to="{ name: 'site-list' }">All sites</RouterLink> → <strong>Configure</strong> on a row
        <span class="docs-path num">/app/sites/settings?siteId=…</span>
      </p>
      <div class="docs-table-wrap">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Tab</th>
              <th>What you configure</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Overview</td>
              <td>Live KPIs (egress, cache hit), assigned edges, and status cards for Delivery, Protection, Proxy Shield, Origin and SSL</td>
            </tr>
            <tr>
              <td>Delivery</td>
              <td>
                <strong>Cache</strong> rules &amp; purge · <strong>Compress</strong> (gzip MIME
                categories) · <strong>Ports</strong> (HTTP/HTTPS listeners for the hostname)
              </td>
            </tr>
            <tr>
              <td>Protect</td>
              <td>
                Protection profiles (Off / Essential / Standard / Strict), quick tuning,
                <RouterLink :to="{ name: 'docs-proxy-shield' }">Proxy Shield</RouterLink>, and advanced WAF rules
                (<strong>Customize for this site</strong> forks a shared profile into a site-only pack)
              </td>
            </tr>
            <tr>
              <td>Origin</td>
              <td>
                Hostname, <strong>origin routing</strong> (HTTP/HTTPS listen-port → origin <code>ip:port</code>
                rules) and the shared origin inventory
              </td>
            </tr>
            <tr>
              <td>Certificates</td>
              <td>SSL modes Not configured / Automatic / Manual; automatic issuance via Let’s Encrypt (DNS-01); status, last error and renew</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="docs-callout docs-callout--warn">
        <strong>Let’s Encrypt (DNS-01)</strong>
        <span>
          Create a DNS-only CNAME:
          <code class="num">_acme-challenge.&lt;your-domain&gt;</code>
          →
          <code class="num">acme-validation.dorian.center</code>
          (not proxied / grey-cloud). Issuance runs in the background — watch certificate status
          and last error on Certificates / Overview.
        </span>
      </div>

      <h2 class="docs-subhead">Go-live checklist</h2>
      <ul class="docs-checklist">
        <li>Site attached to at least one healthy edge</li>
        <li>Upstream origin responds from the edge network</li>
        <li>SSL issued or manual cert uploaded</li>
        <li>Protection profile set (new sites default to Standard)</li>
        <li>DNS A/AAAA (or CNAME) pointed at the edge public IP</li>
        <li>Confirm hits in Live access and L7 Traffic</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
</script>
