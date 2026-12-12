import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@/assets/styles/index.css'
import { initTheme } from '@/stores/theme'
import { auth } from '@/stores/auth'
import { logout } from '@/api/auth'
import { initSessionIdle, isSessionIdleExpired } from '@/stores/sessionIdle'
import { tableLabels } from '@/directives/tableLabels'
import modal from '@/directives/modal'
import { installArrowKeys } from '@/a11y/arrowKeys'

initTheme()
auth.hydrate()

initSessionIdle({
  isAuthenticated: () => auth.isAuthenticated.value,
  onExpire: async () => {
    await logout('idle')
    auth.clearSession()
    const current = router.currentRoute.value
    if (current.name === 'login') return
    await router.replace({
      name: 'login',
      query: { reason: 'idle', redirect: current.fullPath }
    })
  }
})

if (auth.isAuthenticated.value && isSessionIdleExpired()) {
  auth.clearSession()
}

const app = createApp(App)
app.directive('table-labels', tableLabels)
app.directive('modal', modal)
installArrowKeys()
app.use(router).mount('#app')
