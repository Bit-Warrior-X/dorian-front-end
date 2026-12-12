import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '@/components/LoginPage.vue'
import MainPage from '@/components/MainPage.vue'
import { auth } from '@/stores/auth'
import { isSessionIdleExpired } from '@/stores/sessionIdle'

const routes = [
  {
    path: '/',
    redirect: '/app'
  },
  {
    path: '/login',
    name: 'login',
    component: LoginPage,
    meta: {
      public: true,
      title: 'Login'
    }
  },
  {
    path: '/login/set-password',
    name: 'set-password',
    component: LoginPage,
    meta: {
      public: true,
      title: 'Set password'
    }
  },
  {
    path: '/login/oauth/callback',
    name: 'oauth-callback',
    component: () => import('@/components/OAuthCallbackPage.vue'),
    meta: {
      public: true,
      title: 'Signing in'
    }
  },
  {
    path: '/app',
    component: MainPage,
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: '',
        redirect: { name: 'dashboard' }
      },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/components/views/DashboardView.vue'),
        meta: {
          title: 'Overview',
          description: 'Fleet health, traffic, and shortcuts across edges and sites.',
        }
      },
      {
        path: 'servers/list',
        name: 'server-list',
        component: () => import('@/components/views/ServerListView.vue'),
        meta: {
          title: 'Edges',
          section: 'servers',
          description: 'Inventory of edge nodes with agent, L4 firewall and L7 proxy runtime status.\nHover L4/L7 dots for layer details.',
        }
      },
      {
        path: 'servers/settings',
        name: 'server-settings',
        component: () => import('@/components/views/ServerSettingsView.vue'),
        meta: {
          title: 'Configure edges',
          section: 'servers',
          description: 'Monitor services, listening ports, and L4 defense for a selected edge.',
        }
      },
      {
        path: 'sites/list',
        name: 'site-list',
        component: () => import('@/components/views/SiteListView.vue'),
        meta: {
          title: 'Sites',
          section: 'sites',
          description: 'Domains protected by your edges, with SSL and WAF assignment.',
        }
      },
      {
        path: 'sites/settings',
        name: 'site-settings',
        component: () => import('@/components/views/SiteSettingsView.vue'),
        meta: {
          title: 'Configure sites',
          section: 'sites',
          description: 'Overview, delivery (cache, compression, ports), Protect (WAF profile and Proxy Shield), origin routing and certificates for a selected site.',
        }
      },
      {
        path: 'waf',
        name: 'waf-rules',
        component: () => import('@/components/views/WafRulesView.vue'),
        meta: {
          title: 'WAF rules',
          section: 'waf',
          description: 'Reusable Layer-7 rule sets applied to sites.',
        }
      },
      {
        path: 'l7-guard',
        name: 'l7-guard',
        component: () => import('@/components/views/L7GuardView.vue'),
        meta: {
          title: 'L7 Guard',
          section: 'waf',
          description: 'Per-edge detector that blocks client IPs abusing HTTP.',
        }
      },
      {
        path: 'license',
        name: 'server-license',
        component: () => import('@/components/views/ServerLicenseView.vue'),
        meta: {
          title: 'Services',
          section: 'license',
          description: 'Active edge and site services, renewals, and billing status.',
        }
      },
      {
        path: 'license/:id(\\d+)',
        name: 'license-history',
        component: () => import('@/components/views/LicenseHistoryView.vue'),
        meta: {
          title: 'Service',
          section: 'license',
          hideShellTopbar: true,
        },
      },
      {
        path: 'orders',
        name: 'orders',
        component: () => import('@/components/views/OrdersView.vue'),
        meta: { title: 'Orders', section: 'license', hideShellTopbar: true },
      },
      {
        path: 'orders/new',
        name: 'order-new',
        component: () => import('@/components/views/OrderWizardView.vue'),
        meta: { title: 'New order', section: 'license', hideShellTopbar: true },
      },
      {
        path: 'orders/:id(\\d+)',
        name: 'order-detail',
        component: () => import('@/components/views/OrderDetailView.vue'),
        meta: { title: 'Order', section: 'license', hideShellTopbar: true },
      },
      {
        path: 'orders/:id(\\d+)/edit',
        name: 'order-edit',
        component: () => import('@/components/views/OrderWizardView.vue'),
        meta: { title: 'Edit order', section: 'license', hideShellTopbar: true },
      },
      {
        path: 'docs',
        component: () => import('@/components/views/docs/DocsLayout.vue'),
        meta: {
          title: 'Docs',
          section: 'docs',
          hideShellTopbar: true,
          description: 'Operator handbook for the Dorian CDN console.',
        },
        children: [
          { path: '', redirect: { name: 'docs-get-started' } },
          {
            path: 'get-started',
            name: 'docs-get-started',
            component: () => import('@/components/views/docs/DocsGetStartedPage.vue'),
            meta: {
              title: 'Get started',
              section: 'docs',
              hideShellTopbar: true,
              description: 'From an empty console to a protected domain.',
            },
          },
          {
            path: 'architecture',
            name: 'docs-architecture',
            component: () => import('@/components/views/docs/DocsArchitecturePage.vue'),
            meta: {
              title: 'Architecture',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Control plane, edge agent, L4 firewall and L7 proxy.',
            },
          },
          {
            path: 'edges',
            name: 'docs-edges',
            component: () => import('@/components/views/docs/DocsEdgesPage.vue'),
            meta: {
              title: 'Edges',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Deploy, monitor, and configure protection nodes.',
            },
          },
          {
            path: 'sites',
            name: 'docs-sites',
            component: () => import('@/components/views/docs/DocsSitesPage.vue'),
            meta: {
              title: 'Sites',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Websites, APIs and streaming domains: SSL, origins, cache, and DNS.',
            },
          },
          {
            path: 'security',
            name: 'docs-security',
            component: () => import('@/components/views/docs/DocsSecurityPage.vue'),
            meta: {
              title: 'Security',
              section: 'docs',
              hideShellTopbar: true,
              description: 'WAF packs, blocklists, and L4 mitigation.',
            },
          },
          {
            path: 'proxy-shield',
            name: 'docs-proxy-shield',
            component: () => import('@/components/views/docs/DocsProxyShieldPage.vue'),
            meta: {
              title: 'Proxy Shield',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Edge protection for websites, APIs and streaming: attack defense, access gate, account sharing, CLI.',
            },
          },
          {
            path: 'insights',
            name: 'docs-insights',
            component: () => import('@/components/views/docs/DocsInsightsPage.vue'),
            meta: {
              title: 'Insights',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Traffic, cache, performance, security, and logs.',
            },
          },
          {
            path: 'licensing',
            name: 'docs-licensing',
            component: () => import('@/components/views/docs/DocsLicensingPage.vue'),
            meta: {
              title: 'Licensing',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Trial, L4, L7, Unified, and billing periods.',
            },
          },
          {
            path: 'account',
            name: 'docs-account',
            component: () => import('@/components/views/docs/DocsAccountPage.vue'),
            meta: {
              title: 'Account & team',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Sign-in, sessions, 2FA, members, API tokens, and audit log.',
            },
          },
          {
            path: 'api',
            name: 'docs-api',
            component: () => import('@/components/views/docs/DocsApiPage.vue'),
            meta: {
              title: 'API reference',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Endpoints, scopes, and errors for automation.',
            },
          },
          {
            path: 'metrics',
            name: 'docs-metrics',
            component: () => import('@/components/views/docs/DocsMetricsPage.vue'),
            meta: {
              title: 'Metric definitions',
              section: 'docs',
              hideShellTopbar: true,
              description: 'What every analytics number counts.',
            },
          },
          {
            path: 'changelog',
            name: 'docs-changelog',
            component: () => import('@/components/views/docs/DocsChangelogPage.vue'),
            meta: {
              title: "What's new",
              section: 'docs',
              hideShellTopbar: true,
              description: 'Recent changes to the console.',
            },
          },
          {
            path: 'troubleshooting',
            name: 'docs-troubleshooting',
            component: () => import('@/components/views/docs/DocsTroubleshootingPage.vue'),
            meta: {
              title: 'Troubleshooting',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Fix common first-week issues.',
            },
          },
          {
            path: 'faq',
            name: 'docs-faq',
            component: () => import('@/components/views/docs/DocsFaqPage.vue'),
            meta: {
              title: 'FAQ',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Quick answers to common questions.',
            },
          },
          {
            path: 'glossary',
            name: 'docs-glossary',
            component: () => import('@/components/views/docs/DocsGlossaryPage.vue'),
            meta: {
              title: 'Glossary',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Terms used across the console.',
            },
          },
          {
            path: 'cheat-sheet',
            name: 'docs-cheat-sheet',
            component: () => import('@/components/views/docs/DocsCheatSheetPage.vue'),
            meta: {
              title: 'Route cheat sheet',
              section: 'docs',
              hideShellTopbar: true,
              description: 'Jump to any console path.',
            },
          },
        ],
      },
      {
        path: 'analytics/temp-blocks',
        name: 'temp-blocks',
        component: () => import('@/components/views/ServerBlacklistView.vue'),
        meta: {
          title: 'Temporary blocks',
          section: 'analytics',
          description: 'Active Drop+Block / L7 Guard bans with URL, rule, and time remaining. Distinct from WAF IP lists and edge XDP blocklists.',
        }
      },
      { path: 'blacklist', redirect: { name: 'temp-blocks' } },
      { path: 'servers/blacklist', redirect: { name: 'temp-blocks' } },
      {
        path: 'analytics/traffic',
        name: 'l7-traffic-analytics',
        component: () => import('@/components/views/Analytics.vue'),
        meta: {
          title: 'L7 Traffic',
          section: 'analytics',
          description: 'Application-layer bandwidth, request counts, status codes, HTTP versions, and visitors.',
        }
      },
      {
        path: 'analytics/traffic-l4',
        name: 'l4-traffic-analytics',
        component: () => import('@/components/views/Layer4TrafficAnalyticsView.vue'),
        meta: {
          title: 'L4 Traffic',
          section: 'analytics',
          description: 'Network-interface throughput (NIC RX / TX) on your edges, before L7 processing.',
        }
      },
      {
        path: 'analytics/cache',
        name: 'cache-analytics',
        component: () => import('@/components/views/CacheAnalyticsView.vue'),
        meta: {
          title: 'Cache',
          section: 'analytics',
          description: 'Cache hit ratio, bandwidth served from cache, origin offload, and the URLs that miss most.',
        }
      },
      {
        path: 'analytics/performance',
        name: 'performance-analytics',
        component: () => import('@/components/views/PerformanceAnalyticsView.vue'),
        meta: {
          title: 'Performance',
          section: 'analytics',
          description: 'Edge and origin response times (p50/p95/p99), origin errors, and timeouts.',
        }
      },
      {
        path: 'analytics/security-events',
        name: 'security-events',
        component: () => import('@/components/views/DetectionAnalyticsView.vue'),
        meta: {
          title: 'Security events',
          section: 'analytics',
          description: 'Unified L4 + L7 attack timeline for the selected window, with drop-rate and refused-HTTP context.',
        }
      },
      {
        path: 'analytics/firewall',
        name: 'firewall-analytics',
        component: () => import('@/components/views/SecurityAnalyticsView.vue'),
        meta: {
          title: 'Firewall (L7)',
          section: 'analytics',
          description: 'HTTP refusals by WAF/rate/geo rules, Temporary-block history, and attack geography. Configure rules under WAF.',
        }
      },
      {
        path: 'analytics/ddos',
        name: 'ddos-analytics',
        component: () => import('@/components/views/Layer4AttackAnalyticsView.vue'),
        meta: {
          title: 'DDoS (L4)',
          section: 'analytics',
          description: 'Network-layer flood volume, allowed vs dropped traffic, protocol mix, and attacking sources.',
        }
      },
      {
        path: 'analytics/shield',
        name: 'shield-analytics',
        component: () => import('@/components/views/ShieldAnalyticsView.vue'),
        meta: {
          title: 'Proxy Shield',
          section: 'analytics',
          description: 'What Proxy Shield refused on the edge, why, and which accounts or devices were closed. Configure under Sites → Protect → Proxy Shield.',
        }
      },
      {
        path: 'analytics/logs',
        name: 'access-log',
        component: () => import('@/components/views/AccessLogView.vue'),
        meta: {
          title: 'Live access',
          section: 'analytics',
          description: 'Live tail of HTTP access lines from one edge. Use Export & history for hourly files and offline queries.',
        }
      },
      {
        path: 'analytics/log-export',
        name: 'log-export',
        component: () => import('@/components/views/LogExportView.vue'),
        meta: {
          title: 'Export & history',
          section: 'analytics',
          description: 'Download hourly L4/L7 edge log files or run historical access / refused-HTTP queries.',
        }
      },
      // Legacy paths / route names — keep redirects so bookmarks and old links work.
      { path: 'analytics/security-analytics', name: 'security-analytics', redirect: { name: 'security-events' } },
      { path: 'analytics/security-analytics-detail', redirect: { name: 'firewall-analytics' } },
      { path: 'analytics/layer4-attack-analytics', redirect: { name: 'ddos-analytics' } },
      { path: 'analytics/detection', name: 'attack-detection', redirect: { name: 'security-events' } },
      { path: 'analytics/firewall-legacy', name: 'security-analytics-detail', redirect: { name: 'firewall-analytics' } },
      { path: 'analytics/ddos-legacy', name: 'layer4-attack-analytics', redirect: { name: 'ddos-analytics' } },
      { path: 'analytics/access-log', redirect: { name: 'access-log' } },
      { path: 'analytics/blacklist', name: 'server-blacklist', redirect: { name: 'temp-blocks' } },
      {
        path: 'users',
        redirect: { name: 'users-information' }
      },
      {
        path: 'users/information',
        name: 'users-information',
        component: () => import('@/components/views/UsersInformationView.vue'),
        meta: {
          title: 'Profile',
          section: 'users',
          description: 'Your account profile, email, password, and API tokens.',
        }
      },
      {
        path: 'users/webhooks',
        name: 'users-webhooks',
        component: () => import('@/components/views/WebhooksView.vue'),
        meta: {
          title: 'Webhooks',
          section: 'users',
          description: 'Send attacks, license and order events to Slack, Discord, Telegram or any HTTPS endpoint.',
        }
      },
      {
        path: 'users/list',
        name: 'users',
        component: () => import('@/components/views/UsersView.vue'),
        meta: {
          title: 'Team',
          section: 'users',
          requiresAdmin: true,
          description: 'Manage operator accounts and roles for this console.',
        }
      },
      {
        path: 'users/history',
        name: 'users-history',
        component: () => import('@/components/views/UsersHistoryView.vue'),
        meta: {
          title: 'Audit log',
          section: 'users',
          requiresAdmin: true,
          description: 'Administrative actions recorded for this account workspace.',
        }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/app'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// Tab / history / screen-reader title: "Sites · Dorian", "Edges · Docs · Dorian".
router.afterEach((to) => {
  const title = to.meta?.title
  if (!title) {
    document.title = 'Dorian'
    return
  }
  const id = to.params?.id ? ` #${to.params.id}` : ''
  const inDocs = to.matched.some((record) => record.path.endsWith('/docs') || record.path === 'docs')
  const docs = inDocs && title !== 'Docs' ? ' · Docs' : ''
  document.title = `${title}${id}${docs} · Dorian`
})

router.beforeEach((to) => {
  auth.hydrate()

  if (auth.isAuthenticated.value && isSessionIdleExpired()) {
    auth.clearSession()
    if (to.name !== 'login') {
      return {
        name: 'login',
        query: { reason: 'idle', redirect: to.fullPath }
      }
    }
  }

  const isLoggedIn = auth.isAuthenticated.value
  const isAdmin = String(auth.state.user?.role || '').toLowerCase() === 'admin'
  const isPublic = to.matched.some((record) => record.meta?.public)
  const requiresAuth = to.matched.some((record) => record.meta?.requiresAuth)
  const requiresAdmin = to.matched.some((record) => record.meta?.requiresAdmin)

  if (to.name === 'login' && isLoggedIn) {
    return { name: 'dashboard' }
  }

  if (isPublic && !requiresAuth) {
    return true
  }

  if (requiresAuth && !isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (requiresAuth && auth.state.mfaSetupRequired && to.name !== 'users-information') {
    return { name: 'users-information', query: { setup2fa: '1' } }
  }

  if (requiresAdmin && !isAdmin) {
    return { name: 'dashboard' }
  }

  return true
})

export default router
