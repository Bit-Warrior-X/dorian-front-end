<template>
  <div class="login-page">
    <div class="login-page__grid" aria-hidden="true" />
    <main class="login-panel">
      <div class="login-panel__inner">
        <div class="login-panel__brand-mobile">
          <DorianBrandMark size="sm" wordmark wordmark-class="login-brand__name--mono" />
        </div>

        <header class="login-panel__header">
          <template v-if="isSetPasswordRoute">
            <h1>{{ linkPurpose === 'invite' ? 'Activate your account' : 'Choose a new password' }}</h1>
            <p v-if="linkPurpose === 'invite'">Set a password to finish joining the Dorian console.</p>
            <p v-else>Your new password replaces the old one and signs out your other sessions.</p>
          </template>
          <template v-else-if="forgotMode">
            <h1>Reset your password</h1>
            <p>We'll send a one-time link to the email address on your account.</p>
          </template>
          <template v-else-if="mfaToken">
            <h1>Two-factor verification</h1>
            <p v-if="useRecoveryCode">Enter one of your unused recovery codes.</p>
            <p v-else>Enter the 6-digit code from your authenticator app.</p>
          </template>
          <template v-else>
            <h1>Sign in to your console</h1>
            <p>Manage domains, edge fleet, and security rules.</p>
          </template>
        </header>

        <p v-if="noticeMessage && !errorMessage" class="login-alert login-alert--info" role="status">
          {{ noticeMessage }}
        </p>

        <template v-if="isSetPasswordRoute">
          <p v-if="linkState === 'loading'" class="login-note">Checking your link…</p>

          <div v-else-if="linkState === 'invalid'" class="login-form">
            <p class="login-alert login-alert--error" role="alert">{{ linkError }}</p>
            <button type="button" class="login-button" @click="goToSignIn()">
              <span class="login-button__label">Back to sign in</span>
            </button>
          </div>

          <div v-else-if="linkState === 'done'" class="login-form">
            <p class="login-alert login-alert--success" role="status">
              {{ linkPurpose === 'invite' ? 'Your account is active.' : 'Your password was changed.' }}
              Sign in with your new password.
            </p>
            <button type="button" class="login-button" @click="goToSignIn(linkInfo?.email)">
              <span class="login-button__label">Continue to sign in</span>
            </button>
          </div>

          <form v-else class="login-form" @submit.prevent="handleSetPassword">
            <div class="form-field">
              <label for="link-email">Account</label>
              <div class="input-wrap">
                <input id="link-email" :value="linkInfo?.email || ''" type="email" autocomplete="username" readonly class="form-input form-input--plain" />
              </div>
            </div>
            <div class="form-field">
              <label for="new-password">New password</label>
              <div class="input-wrap">
                <input
                  id="new-password"
                  v-model="newPassword"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  minlength="8"
                  maxlength="72"
                  required
                  class="form-input form-input--plain"
                />
              </div>
              <span class="login-field-hint">At least 8 characters.</span>
            </div>
            <div class="form-field">
              <label for="confirm-password">Confirm password</label>
              <div class="input-wrap">
                <input
                  id="confirm-password"
                  v-model="confirmPassword"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  required
                  class="form-input form-input--plain"
                />
              </div>
            </div>
            <label class="remember-row">
              <input v-model="showPassword" type="checkbox" />
              <span>Show passwords</span>
            </label>
            <button
              type="submit"
              class="login-button"
              :class="{ 'login-button--loading': isLoading }"
              :disabled="isLoading"
            >
              <span class="login-button__spinner" aria-hidden="true" />
              <span class="login-button__label">
                {{ isLoading ? 'Saving…' : linkPurpose === 'invite' ? 'Activate account' : 'Save new password' }}
              </span>
            </button>
          </form>
        </template>

        <template v-else-if="forgotMode">
          <div v-if="emailDelivery === false" class="login-form">
            <p class="login-note">
              Email isn't set up on this console yet. Ask an administrator to create a password reset
              link for you from <strong>Team</strong>. The link works once and expires after 24 hours.
            </p>
            <button type="button" class="login-button" @click="closeForgot">
              <span class="login-button__label">Back to sign in</span>
            </button>
          </div>

          <div v-else-if="forgotSent" class="login-form">
            <p class="login-alert login-alert--success" role="status">
              If an account exists for {{ forgotEmail }}, a reset link is on its way. It expires in 1 hour.
            </p>
            <button type="button" class="login-button" @click="closeForgot">
              <span class="login-button__label">Back to sign in</span>
            </button>
          </div>

          <form v-else class="login-form" @submit.prevent="handleForgot">
            <div class="form-field">
              <label for="forgot-email">Email address</label>
              <div class="input-wrap">
                <svg class="input-icon" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 6h18v12H3z" />
                  <path d="M3 7l9 6 9-6" />
                </svg>
                <input
                  id="forgot-email"
                  v-model="forgotEmail"
                  type="email"
                  autocomplete="username"
                  placeholder="you@company.com"
                  required
                  class="form-input"
                />
              </div>
            </div>
            <button
              type="submit"
              class="login-button"
              :class="{ 'login-button--loading': isLoading }"
              :disabled="isLoading"
            >
              <span class="login-button__spinner" aria-hidden="true" />
              <span class="login-button__label">{{ isLoading ? 'Sending…' : 'Send reset link' }}</span>
            </button>
            <p class="login-help">
              <a href="#" class="forgot-link" @click.prevent="closeForgot">Back to sign in</a>
            </p>
          </form>
        </template>

        <form v-else-if="mfaToken" class="login-form" @submit.prevent="handleMFA">
          <div class="form-field">
            <label for="mfa-code">{{ useRecoveryCode ? 'Recovery code' : 'Authentication code' }}</label>
            <div class="input-wrap">
              <svg class="input-icon" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <input
                id="mfa-code"
                ref="mfaInput"
                v-model="mfaCode"
                type="text"
                :inputmode="useRecoveryCode ? 'text' : 'numeric'"
                :autocomplete="useRecoveryCode ? 'off' : 'one-time-code'"
                :placeholder="useRecoveryCode ? 'xxxxx-xxxxx' : '123456'"
                :maxlength="useRecoveryCode ? 16 : 6"
                required
                class="form-input"
              />
            </div>
          </div>

          <button
            type="submit"
            class="login-button"
            :class="{ 'login-button--loading': isLoading }"
            :disabled="isLoading"
          >
            <span class="login-button__spinner" aria-hidden="true" />
            <span class="login-button__label">{{ isLoading ? 'Verifying…' : 'Verify' }}</span>
          </button>

          <p class="login-help">
            <a href="#" class="forgot-link" @click.prevent="toggleRecoveryCode">
              {{ useRecoveryCode ? 'Use authenticator app instead' : 'Use a recovery code' }}
            </a>
            ·
            <a href="#" class="forgot-link" @click.prevent="cancelMFA">Back to sign in</a>
          </p>
        </form>

        <form v-else class="login-form" @submit.prevent="handleLogin">
          <div class="form-field">
            <label for="email">Email address</label>
            <div class="input-wrap">
              <svg class="input-icon" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 6h18v12H3z" />
                <path d="M3 7l9 6 9-6" />
              </svg>
              <input
                id="email"
                v-model="email"
                type="email"
                autocomplete="username"
                placeholder="you@company.com"
                required
                class="form-input"
              />
            </div>
          </div>

          <div class="form-field">
            <div class="form-field__row">
              <label for="password">Password</label>
              <a href="#" class="forgot-link" @click.prevent="openForgot">Forgot password?</a>
            </div>
            <div class="input-wrap">
              <svg class="input-icon" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="••••••••"
                required
                class="form-input form-input--password"
              />
              <button
                type="button"
                class="toggle-visibility"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                @click="showPassword = !showPassword"
              >
                <svg v-if="showPassword" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19" />
                  <path d="M1 1l22 22" />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                </svg>
                <svg v-else viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <label class="remember-row">
            <input v-model="rememberMe" type="checkbox" />
            <span>Keep me signed in for {{ rememberDays }} days</span>
          </label>

          <button
            type="submit"
            class="login-button"
            :class="{ 'login-button--loading': isLoading }"
            :disabled="isLoading"
          >
            <span class="login-button__spinner" aria-hidden="true" />
            <span class="login-button__label">{{ isLoading ? 'Signing in…' : 'Sign in' }}</span>
          </button>
        </form>

        <p v-if="errorMessage" class="login-alert login-alert--error" role="alert">
          {{ errorMessage }}
        </p>

        <div v-if="showSignInExtras" class="login-divider" aria-hidden="true">OR CONTINUE WITH</div>

        <div v-if="showSignInExtras" class="login-sso">
          <button
            type="button"
            class="login-sso__btn"
            :disabled="!providers.google || oauthBusy"
            :title="providers.google ? 'Continue with Google' : 'Google sign-in is not configured'"
            :aria-disabled="String(!providers.google || oauthBusy)"
            @click="startGoogleSignIn"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.24 1.4-1.7 4.1-5.4 4.1-3.25 0-5.9-2.7-5.9-6s2.65-6 5.9-6c1.85 0 3.1.79 3.8 1.47l2.6-2.5C16.94 3.6 14.7 2.6 12 2.6 6.9 2.6 2.7 6.8 2.7 12s4.2 9.4 9.3 9.4c5.37 0 8.93-3.77 8.93-9.08 0-.61-.07-1.08-.15-1.55H12z" /></svg>
            {{ googleLoading ? 'Redirecting…' : 'Google' }}
          </button>
          <button
            type="button"
            class="login-sso__btn"
            :disabled="!providers.github || oauthBusy"
            :title="providers.github ? 'Continue with GitHub' : 'GitHub sign-in is not configured'"
            :aria-disabled="String(!providers.github || oauthBusy)"
            @click="startGitHubSignIn"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.5c.5.1.68-.22.68-.48v-1.7c-2.8.6-3.4-1.35-3.4-1.35-.46-1.18-1.12-1.5-1.12-1.5-.9-.63.07-.62.07-.62 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.36 1.1 2.93.84.09-.65.35-1.1.63-1.35-2.23-.25-4.56-1.12-4.56-4.96 0-1.1.39-2 1.03-2.7-.1-.26-.45-1.3.1-2.7 0 0 .85-.27 2.77 1.03a9.6 9.6 0 0 1 5.04 0c1.92-1.3 2.77-1.03 2.77-1.03.55 1.4.2 2.44.1 2.7.64.7 1.03 1.6 1.03 2.7 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .26.18.58.69.48A10 10 0 0 0 12 2z" /></svg>
            {{ githubLoading ? 'Redirecting…' : 'GitHub' }}
          </button>
          <button
            type="button"
            class="login-sso__btn"
            :disabled="!providers.sso || oauthBusy"
            :title="providers.sso ? 'Continue with SSO' : 'Enterprise SSO is not configured'"
            :aria-disabled="String(!providers.sso || oauthBusy)"
            @click="startSSOSignIn"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="11" width="18" height="10" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            {{ ssoLoading ? 'Redirecting…' : 'SSO' }}
          </button>
        </div>
        <p v-if="ssoHint && showSignInExtras" class="login-sso-hint">{{ ssoHint }}</p>

        <p v-if="showSignInExtras" class="login-help">
          New to Dorian? Accounts are created by an administrator. Ask yours to send you an invite.
        </p>
      </div>

      <footer class="login-legal">
        <span>© {{ currentYear }} Dorian</span>
      </footer>
    </main>

    <aside class="login-showcase" aria-hidden="false">
      <canvas ref="scopeCanvas" class="login-showcase__scope" aria-hidden="true" />
      <div class="login-showcase__glow" aria-hidden="true" />

      <div class="showcase-layout">
        <div class="showcase-copy">
          <div class="showcase-brand">
            <DorianBrandMark wordmark wordmark-class="showcase-brand__name" />
          </div>

          <h2 class="showcase-copy__headline">
            Protect any service<br />at the edge
          </h2>
          <p class="showcase-copy__text">
            Websites, APIs, streams and game servers behind one console: L4 flood filtering, WAF, Proxy Shield and live analytics.
          </p>

          <div class="showcase-pills">
            <span v-for="tag in capabilityTags" :key="tag">{{ tag }}</span>
          </div>

          <ul class="showcase-features">
            <li v-for="feature in showcaseFeatures" :key="feature.label">
              <div class="showcase-features__icon" :class="feature.tone" aria-hidden="true">
                <svg aria-hidden="true" focusable="false"
                  v-if="feature.tone === 'tone-edge'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.75"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <rect x="2" y="4" width="20" height="14" rx="2" />
                  <path d="M8 20h8M12 18v2" />
                </svg>
                <svg aria-hidden="true" focusable="false"
                  v-else-if="feature.tone === 'tone-shield'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.75"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <svg aria-hidden="true" focusable="false"
                  v-else-if="feature.tone === 'tone-analytics'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.75"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M3 3v18h18" />
                  <path d="M7 16v-5M12 16V8M17 16v-8" />
                </svg>
                <svg aria-hidden="true" focusable="false"
                  v-else
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.75"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12 3 14.5 8.5 20 9l-4 4.5L17 20l-5-2.5L7 20l1-6.5L4 9l5.5-.5L12 3z" />
                </svg>
              </div>
              <div class="showcase-features__body">
                <strong>{{ feature.label }}</strong>
                <span class="showcase-features__desc">{{ feature.desc }}</span>
              </div>
            </li>
          </ul>

          <div class="showcase-stats">
            <div v-for="stat in showcaseStats" :key="stat.label" class="showcase-stat">
              <span class="showcase-stat__label">{{ stat.label }}</span>
              <span class="showcase-stat__value num">{{ stat.key ? liveMetrics[stat.key] : stat.value }}</span>
            </div>
          </div>
        </div>

        <div class="showcase-hero" aria-hidden="true">
          <div class="showcase-console">
            <aside class="showcase-console__sidebar">
              <div class="showcase-console__brand">
                <DorianBrandMark size="sm" />
                <div>
                  <strong>DORIAN</strong>
                  <span>Operator console</span>
                </div>
              </div>
              <nav class="showcase-console__nav">
                <span v-for="item in consoleNav" :key="item.label" class="showcase-console__nav-item" :class="{ active: item.active }">
                  <span class="showcase-console__nav-icon" v-html="item.icon" />
                  {{ item.label }}
                </span>
              </nav>
              <div class="showcase-console__status">
                <span class="showcase-console__status-dot" />
                {{ liveMetrics.nodes }} edges online
              </div>
            </aside>

            <div class="showcase-console__main">
              <div class="showcase-console__topbar">
                <div>
                  <strong>Fleet overview</strong>
                  <span>Live traffic · {{ liveMetrics.nodes }} edge nodes</span>
                </div>
                <span class="showcase-console__live">PREVIEW</span>
              </div>

              <div class="showcase-console__kpis">
                <div v-for="kpi in consoleKpis" :key="kpi.label" class="showcase-console__kpi">
                  <span>{{ kpi.label }}</span>
                  <strong class="num">{{ kpi.key ? liveMetrics[kpi.key] : kpi.value }}</strong>
                  <em v-if="kpi.delta" :class="kpi.deltaClass">{{ kpi.delta }}</em>
                </div>
              </div>

              <div class="showcase-console__scope-wrap">
                <canvas ref="dashCanvas" class="showcase-console__scope" aria-hidden="true" />
                <div class="showcase-console__scope-label">
                  <span>Traffic waveform</span>
                  <em class="num">{{ liveMetrics.rps }} req/s</em>
                </div>
              </div>

              <div class="showcase-console__traffic">
                <div class="showcase-console__bars">
                  <span
                    v-for="(bar, i) in trafficBars"
                    :key="i"
                    class="showcase-console__bar"
                    :style="{ '--h': `${bar}%`, '--d': `${i * 0.07}s` }"
                  />
                </div>
                <div class="showcase-console__traffic-foot">
                  <span>Live throughput</span>
                  <em class="num">{{ liveMetrics.threats }} blocked</em>
                </div>
              </div>

              <div class="showcase-console__mesh">
                <svg viewBox="0 0 400 140" class="showcase-console__mesh-svg" aria-hidden="true">
                  <defs>
                    <linearGradient id="mesh-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stop-color="rgba(63,189,133,0.15)" />
                      <stop offset="50%" stop-color="rgba(63,189,133,0.6)" />
                      <stop offset="100%" stop-color="rgba(91,157,240,0.15)" />
                    </linearGradient>
                  </defs>
                  <path class="showcase-mesh-line" d="M200 70 L80 28 M200 70 L320 28 M200 70 L60 112 M200 70 L340 112 M200 70 L200 12" stroke="url(#mesh-grad)" stroke-width="1.5" stroke-dasharray="4 4" />
                  <g class="showcase-node showcase-node--hub">
                    <circle cx="200" cy="70" r="14" fill="rgba(63,189,133,0.15)" stroke="#3FBD85" stroke-width="1.5">
                      <animate attributeName="r" values="14;19;14" dur="2.8s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="1;0.55;1" dur="2.8s" repeatCount="indefinite" />
                    </circle>
                  </g>
                  <g v-for="(node, i) in meshNodes" :key="i" class="showcase-node" :class="`showcase-node--${i + 1}`">
                    <rect :x="node.x" :y="node.y - 20" width="32" height="22" rx="4" :fill="node.fill" :stroke="node.stroke" stroke-width="1" />
                  </g>
                  <circle v-for="(path, i) in meshPaths" :key="`pkt-${i}`" r="3" fill="#3FBD85" opacity="0.9">
                    <animateMotion :dur="`${path.dur}s`" repeatCount="indefinite" :path="path.d" />
                  </circle>
                </svg>
              </div>

              <div class="showcase-console__log">
                <div class="showcase-console__log-head">
                  <strong>Threat feed</strong>
                  <span class="showcase-console__live showcase-console__live--sm">AI WAF</span>
                </div>
                <div class="showcase-console__log-scroll">
                  <TransitionGroup name="showcase-log" tag="div" class="showcase-console__log-list">
                    <div v-for="entry in liveThreatFeed" :key="entry.id" class="showcase-console__log-line">
                      <span class="num">{{ entry.time }}</span>
                      <span class="showcase-console__log-tag" :class="entry.tagClass">{{ entry.tag }}</span>
                      <span>{{ entry.msg }}</span>
                    </div>
                  </TransitionGroup>
                </div>
              </div>
            </div>
          </div>

          <div class="showcase-float-card showcase-float-card--waf">
            <div class="showcase-float-card__head">
              <span class="showcase-dash__pulse" />
              <strong>WAF rule</strong>
              <em>AUTO</em>
            </div>
            <Transition name="showcase-rule" mode="out-in">
              <div :key="activeWafRule.code" class="showcase-float-card__body">
                <code>{{ activeWafRule.code }}</code>
                <span>{{ activeWafRule.conf }} confidence · Deploy</span>
              </div>
            </Transition>
          </div>

          <div class="showcase-float showcase-float--owasp">
            <strong>OWASP</strong>
            <span>Top 10</span>
          </div>
          <div class="showcase-float showcase-float--l4">
            <strong>L4</strong>
            <span>DDoS active</span>
          </div>
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  completePasswordLink,
  fetchAuthOptions,
  login,
  loginWithMFA,
  peekPasswordLink,
  requestPasswordReset,
} from '@/api/auth'
import { buildGitHubOAuthStartURL, buildGoogleOAuthStartURL, buildSSOOAuthStartURL, fetchOAuthProviders } from '@/api/oauth'
import { useAuth } from '@/stores/auth'
import { takeMFAHandoff } from '@/stores/mfaHandoff'
import DorianBrandMark from '@/components/DorianBrandMark.vue'
import { safeRedirect } from '@/utils/safeRedirect'

const router = useRouter()
const route = useRoute()
const auth = useAuth()

const email = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const isLoading = ref(false)
const googleLoading = ref(false)
const githubLoading = ref(false)
const ssoLoading = ref(false)
const errorMessage = ref('')
const mfaToken = ref('')
const mfaCode = ref('')
const mfaInput = ref(null)
const useRecoveryCode = ref(false)
const mfaRedirect = ref('')
const providers = reactive({
  google: false,
  github: false,
  sso: false,
})

const oauthBusy = computed(
  () => isLoading.value || googleLoading.value || githubLoading.value || ssoLoading.value
)

const rememberDays = ref(30)
const emailDelivery = ref(null)
const forgotMode = ref(false)
const forgotEmail = ref('')
const forgotSent = ref(false)

const isSetPasswordRoute = computed(() => route.name === 'set-password')
const linkToken = ref('')
const linkPurpose = ref('reset')
const linkInfo = ref(null)
const linkState = ref('loading')
const linkError = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

const showSignInExtras = computed(() => !mfaToken.value && !forgotMode.value && !isSetPasswordRoute.value)

const NOTICES = {
  idle: 'You were signed out after 15 minutes without activity.',
  ended: 'Your session has ended. Please sign in again.',
  inactive: 'Your account is no longer active. Contact an administrator.',
}
const noticeMessage = computed(() => {
  if (isSetPasswordRoute.value || forgotMode.value || mfaToken.value) return ''
  return NOTICES[String(route.query.reason || '')] || ''
})

const openForgot = () => {
  errorMessage.value = ''
  forgotEmail.value = email.value
  forgotSent.value = false
  forgotMode.value = true
}

const closeForgot = () => {
  errorMessage.value = ''
  forgotMode.value = false
}

const handleForgot = async () => {
  errorMessage.value = ''
  const value = forgotEmail.value.trim()
  if (!value) {
    errorMessage.value = 'Enter your email address.'
    return
  }
  isLoading.value = true
  try {
    const result = await requestPasswordReset(value)
    if (result && result.emailDelivery === false) {
      emailDelivery.value = false
      return
    }
    forgotSent.value = true
  } catch (error) {
    errorMessage.value = error?.message || 'Could not send a reset link. Please try again.'
  } finally {
    isLoading.value = false
  }
}

const LINK_INVALID = 'This link has expired or was already used. Ask an administrator for a new one.'

const loadPasswordLink = async () => {
  errorMessage.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  linkPurpose.value = route.query.purpose === 'invite' ? 'invite' : 'reset'
  const hash = new URLSearchParams(String(window.location.hash || '').replace(/^#/, ''))
  const fromHash = hash.get('token')
  if (fromHash) {
    linkToken.value = fromHash
    window.history.replaceState(window.history.state, document.title, `${window.location.pathname}${window.location.search}`)
  }
  if (!linkToken.value) {
    linkState.value = 'invalid'
    linkError.value = LINK_INVALID
    return
  }
  linkState.value = 'loading'
  try {
    linkInfo.value = await peekPasswordLink({ token: linkToken.value, purpose: linkPurpose.value })
    linkState.value = 'ready'
  } catch (error) {
    linkState.value = 'invalid'
    linkError.value = error?.status === 410 ? LINK_INVALID : error?.message || LINK_INVALID
  }
}

const handleSetPassword = async () => {
  errorMessage.value = ''
  if (newPassword.value.trim().length < 8) {
    errorMessage.value = 'Use at least 8 characters.'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'The two passwords do not match.'
    return
  }
  isLoading.value = true
  try {
    await completePasswordLink({ token: linkToken.value, purpose: linkPurpose.value, password: newPassword.value })
    linkToken.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    linkState.value = 'done'
  } catch (error) {
    if (error?.status === 410) {
      linkState.value = 'invalid'
      linkError.value = LINK_INVALID
    } else {
      errorMessage.value = error?.message || 'Could not save your password.'
    }
  } finally {
    isLoading.value = false
  }
}

const goToSignIn = async (prefillEmail) => {
  if (prefillEmail) email.value = prefillEmail
  errorMessage.value = ''
  await router.replace({ name: 'login' })
}

watch(isSetPasswordRoute, (value) => {
  if (value) void loadPasswordLink()
})

const ssoHint = computed(() => {
  if (providers.sso) return ''
  if (providers.google || providers.github) return 'Enterprise SSO available when configured'
  return 'SSO coming soon'
})

const currentYear = new Date().getFullYear()

const scopeCanvas = ref(null)
const dashCanvas = ref(null)

const capabilityTags = ['HTTP · TCP · UDP', 'L4 + L7', 'Proxy Shield', 'OWASP Top 10']

const showcaseFeatures = [
  {
    label: 'Your own edge fleet',
    desc: 'Deploy Linux edges over SSH and route sites through them.',
    tone: 'tone-edge',
  },
  {
    label: 'L4 + L7 protection',
    desc: 'XDP flood filtering plus WAF rules for every protocol you serve.',
    tone: 'tone-shield',
  },
  {
    label: 'Live analytics',
    desc: 'Traffic, cache, attacks and access logs per site and edge.',
    tone: 'tone-analytics',
  },
  {
    label: 'Proxy Shield',
    desc: 'Per-visitor rate, concurrency and account-sharing limits.',
    tone: 'tone-ai',
  },
]

const showcaseStats = [
  { label: 'Protocols', value: 'HTTP · TCP · UDP' },
  { label: 'Layers', value: 'L4 + L7' },
  { label: 'Deploy', value: 'SSH, minutes' },
]

const meshNodes = [
  { x: 68, y: 28, fill: 'rgba(91,157,240,0.14)', stroke: 'rgba(91,157,240,0.45)' },
  { x: 300, y: 28, fill: 'rgba(63,189,133,0.12)', stroke: 'rgba(63,189,133,0.4)' },
  { x: 48, y: 112, fill: 'rgba(63,189,133,0.1)', stroke: 'rgba(63,189,133,0.35)' },
  { x: 320, y: 112, fill: 'rgba(240,172,63,0.1)', stroke: 'rgba(240,172,63,0.4)' },
  { x: 184, y: 12, fill: 'rgba(176,140,240,0.1)', stroke: 'rgba(176,140,240,0.4)' },
]

const meshPaths = [
  { d: 'M200 70 L80 28', dur: 2.2 },
  { d: 'M200 70 L320 28', dur: 1.8 },
  { d: 'M200 70 L60 112', dur: 2.6 },
  { d: 'M200 70 L340 112', dur: 2.0 },
  { d: 'M200 70 L200 12', dur: 1.5 },
]

const consoleNav = [
  { label: 'Dashboard', active: true, icon: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>' },
  { label: 'WAF rules', active: false, icon: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' },
  { label: 'Edge fleet', active: false, icon: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 20h8M12 18v2"/></svg>' },
]

const consoleKpis = ref([
  { label: 'Requests/s', key: 'rps', delta: '+12%', deltaClass: 'up' },
  { label: 'Threats blocked', key: 'threats', delta: '-4%', deltaClass: 'down' },
  { label: 'Edge health', value: 'Healthy' },
])

const threatPool = [
  { tag: 'L7', tagClass: 'l7', msg: 'Blocked XSS on /api/user' },
  { tag: 'L4', tagClass: 'l4', msg: 'SYN flood mitigated · 14.2 Gbps' },
  { tag: 'AI', tagClass: 'ai', msg: 'New rule: block sql_injection OWASP A03' },
  { tag: 'L7', tagClass: 'l7', msg: 'Rate limit /wp-admin/* triggered' },
  { tag: 'SYS', tagClass: 'sys', msg: 'edge-eu-01 cache hit 94.2%' },
  { tag: 'L4', tagClass: 'l4', msg: 'UDP reflection attack dropped' },
  { tag: 'L7', tagClass: 'l7', msg: 'Path traversal blocked · OWASP A01' },
  { tag: 'AI', tagClass: 'ai', msg: 'Anomaly score 0.94 · auto-mitigate' },
]

let threatFeedId = 0

const formatThreatTime = () => {
  const now = new Date()
  return now.toTimeString().slice(0, 8)
}

const liveThreatFeed = ref(
  threatPool.slice(0, 5).map((entry) => ({
    id: ++threatFeedId,
    time: formatThreatTime(),
    ...entry,
  })),
)

const trafficBars = ref([38, 55, 72, 48, 88, 62, 94, 71, 58, 83, 66, 79, 52, 90, 67, 74])

const wafRules = [
  { code: 'block sql_injection — OWASP A03', conf: '97%' },
  { code: 'rate_limit /wp-admin/* — OWASP A05', conf: '89%' },
  { code: 'deny xss payload — OWASP A03', conf: '94%' },
]

const liveMetrics = ref({
  rps: '84,214',
  threats: '18.2K',
  nodes: '312',
})

const wafRuleIndex = ref(0)
const activeWafRule = computed(() => wafRules[wafRuleIndex.value % wafRules.length])

let liveInterval = null
let wafInterval = null
let threatInterval = null

const startCanvasAnimation = (canvasRef, options = {}) => {
  const canvas = canvasRef.value
  if (!canvas) return null

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const { midRatio = 0.62, opacity = 0.28, amplitude = 22, dual = false } = options
  let tick = 0

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  resize()
  window.addEventListener('resize', resize)

  const drawWave = (phase, waveOpacity, waveAmplitude, color) => {
    const rect = canvas.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mid = height * midRatio

    ctx.strokeStyle = color.replace('OPACITY', String(waveOpacity))
    ctx.lineWidth = dual ? 1.2 : 1.4
    ctx.beginPath()

    for (let x = 0; x <= width; x += 4) {
      const y = mid - (Math.sin(x * 0.012 + phase) * waveAmplitude + Math.sin(x * 0.03 + phase * 1.6) * (waveAmplitude * 0.45))
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }

    ctx.stroke()
  }

  const draw = () => {
    const rect = canvas.getBoundingClientRect()
    ctx.clearRect(0, 0, rect.width, rect.height)
    drawWave(tick, opacity, amplitude, `rgba(63,189,133,OPACITY)`)
    if (dual) {
      drawWave(tick * 1.35 + 1.2, opacity * 0.55, amplitude * 0.72, `rgba(91,157,240,OPACITY)`)
    }
    if (!reduceMotion) tick += 0.03
  }

  if (reduceMotion) {
    draw()
    return () => window.removeEventListener('resize', resize)
  }

  let frame = null
  const loop = () => {
    draw()
    frame = requestAnimationFrame(loop)
  }

  loop()
  return () => {
    window.removeEventListener('resize', resize)
    if (frame) cancelAnimationFrame(frame)
  }
}

const startScopeAnimation = () =>
  startCanvasAnimation(scopeCanvas, { midRatio: 0.52, opacity: 0.4, amplitude: 42, dual: true })

const startDashAnimation = () =>
  startCanvasAnimation(dashCanvas, { midRatio: 0.52, opacity: 0.65, amplitude: 22, dual: true })

let stopScopeAnimation = null
let stopDashAnimation = null

onMounted(async () => {
  if (route.query.oauth_error) {
    errorMessage.value = String(route.query.oauth_error)
  }

  const handoff = takeMFAHandoff()
  if (handoff) {
    rememberMe.value = handoff.remember
    mfaRedirect.value = handoff.redirect || ''
    void beginMFA(handoff.mfaToken)
  }

  if (isSetPasswordRoute.value) void loadPasswordLink()

  void fetchAuthOptions()
    .then((options) => {
      emailDelivery.value = Boolean(options?.emailDelivery)
      if (Number(options?.rememberMeDays) > 0) rememberDays.value = Number(options.rememberMeDays)
    })
    .catch(() => {})

  void fetchOAuthProviders().then((result) => {
    providers.google = Boolean(result?.google)
    providers.github = Boolean(result?.github)
    providers.sso = Boolean(result?.sso)
  })

  stopScopeAnimation = startScopeAnimation()
  await nextTick()
  stopDashAnimation = startDashAnimation()

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduceMotion) {
    liveInterval = setInterval(() => {
      const base = 84214 + Math.round((Math.random() - 0.5) * 1800)
      liveMetrics.value.rps = base.toLocaleString()
      liveMetrics.value.threats = `${(18.1 + Math.random() * 0.4).toFixed(1)}K`

      trafficBars.value = trafficBars.value.map(() => 30 + Math.round(Math.random() * 65))

      const rpsDelta = (8 + Math.random() * 10).toFixed(0)
      const threatDelta = (2 + Math.random() * 6).toFixed(0)
      consoleKpis.value[0].delta = `+${rpsDelta}%`
      consoleKpis.value[1].delta = `-${threatDelta}%`
    }, 2000)

    wafInterval = setInterval(() => {
      wafRuleIndex.value = (wafRuleIndex.value + 1) % wafRules.length
    }, 3500)

    threatInterval = setInterval(() => {
      const entry = threatPool[Math.floor(Math.random() * threatPool.length)]
      liveThreatFeed.value.unshift({
        id: ++threatFeedId,
        time: formatThreatTime(),
        ...entry,
      })
      if (liveThreatFeed.value.length > 6) {
        liveThreatFeed.value.pop()
      }
    }, 2800)
  }
})

onUnmounted(() => {
  if (stopScopeAnimation) stopScopeAnimation()
  if (stopDashAnimation) stopDashAnimation()
  if (liveInterval) clearInterval(liveInterval)
  if (wafInterval) clearInterval(wafInterval)
  if (threatInterval) clearInterval(threatInterval)
})

const startGoogleSignIn = async () => {
  if (!providers.google || oauthBusy.value) return
  errorMessage.value = ''
  googleLoading.value = true
  try {
    const redirectTo = safeRedirect(route.query.redirect) || '/app'
    const url = await buildGoogleOAuthStartURL({
      redirect: redirectTo,
      remember: rememberMe.value,
    })
    window.location.assign(url)
  } catch (error) {
    googleLoading.value = false
    errorMessage.value = error?.message || 'Could not start Google sign-in.'
  }
}

const startGitHubSignIn = async () => {
  if (!providers.github || oauthBusy.value) return
  errorMessage.value = ''
  githubLoading.value = true
  try {
    const redirectTo = safeRedirect(route.query.redirect) || '/app'
    const url = await buildGitHubOAuthStartURL({
      redirect: redirectTo,
      remember: rememberMe.value,
    })
    window.location.assign(url)
  } catch (error) {
    githubLoading.value = false
    errorMessage.value = error?.message || 'Could not start GitHub sign-in.'
  }
}

const startSSOSignIn = async () => {
  if (!providers.sso || oauthBusy.value) return
  errorMessage.value = ''
  ssoLoading.value = true
  try {
    const redirectTo = safeRedirect(route.query.redirect) || '/app'
    const url = await buildSSOOAuthStartURL({
      redirect: redirectTo,
      remember: rememberMe.value,
    })
    window.location.assign(url)
  } catch (error) {
    ssoLoading.value = false
    errorMessage.value = error?.message || 'Could not start SSO sign-in.'
  }
}

const handleLogin = async () => {
  errorMessage.value = ''
  isLoading.value = true

  try {
    if (!email.value || !password.value) {
      throw new Error('Please enter your email and password.')
    }

    const result = await login({
      email: email.value,
      password: password.value,
      rememberMe: rememberMe.value,
    })

    password.value = ''
    if (result?.mfaRequired) {
      await beginMFA(result.mfaToken)
      return
    }

    const user = result?.user || {
      name: email.value.split('@')[0],
      email: result?.email || email.value,
    }
    await completeSignIn(user, result?.token || null, result)
  } catch (error) {
    errorMessage.value = error?.message || 'Sign in failed. Check your credentials and try again.'
  } finally {
    isLoading.value = false
  }
}

const completeSignIn = async (user, token, result = {}) => {
  auth.setSession({
    user,
    token,
    rememberMe: typeof result?.remember === 'boolean' ? result.remember : rememberMe.value,
    expiresAt: result?.expiresAt || null,
    mfaSetupRequired: Boolean(result?.mfaSetupRequired),
  })

  if (result?.mfaSetupRequired) {
    await router.replace({ name: 'users-information', query: { setup2fa: '1' } })
  } else {
    const fallback = safeRedirect(mfaRedirect.value) || '/app'
    const redirectTo = safeRedirect(route.query.redirect) || fallback
    await router.replace(redirectTo)
  }

  email.value = ''
  password.value = ''
  rememberMe.value = false
  resetMFA()
}

const beginMFA = async (token) => {
  mfaToken.value = token
  mfaCode.value = ''
  useRecoveryCode.value = false
  errorMessage.value = ''
  await nextTick()
  mfaInput.value?.focus()
}

const resetMFA = () => {
  mfaToken.value = ''
  mfaCode.value = ''
  useRecoveryCode.value = false
  mfaRedirect.value = ''
}

const cancelMFA = () => {
  resetMFA()
  errorMessage.value = ''
}

const toggleRecoveryCode = async () => {
  useRecoveryCode.value = !useRecoveryCode.value
  mfaCode.value = ''
  await nextTick()
  mfaInput.value?.focus()
}

const handleMFA = async () => {
  errorMessage.value = ''
  const code = mfaCode.value.trim()
  if (!code) {
    errorMessage.value = useRecoveryCode.value ? 'Enter a recovery code.' : 'Enter the 6-digit code.'
    return
  }
  isLoading.value = true
  try {
    const result = await loginWithMFA({ mfaToken: mfaToken.value, code })
    await completeSignIn(result.user, result.token, result)
  } catch (error) {
    mfaCode.value = ''
    if (error?.payload?.error === 'mfa_challenge_expired') {
      resetMFA()
    }
    errorMessage.value = error?.message || 'Verification failed. Please try again.'
  } finally {
    isLoading.value = false
  }
}
</script>

