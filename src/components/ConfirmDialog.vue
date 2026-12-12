<template>
  <Teleport to="body">
    <div v-modal="handleCancel" v-if="modelValue" class="confirm-backdrop" @click.self="handleCancel">
      <div class="confirm-card" role="alertdialog" aria-modal="true" :aria-labelledby="titleId" @click.stop>
        <div class="confirm-header">
          <h3 :id="titleId">{{ title }}</h3>
          <button class="confirm-close" type="button" aria-label="Close" @click="handleCancel">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p class="confirm-message">{{ message }}</p>
        <div class="confirm-actions">
          <button ref="cancelBtn" class="secondary-btn" type="button" @click="handleCancel">
            {{ cancelText }}
          </button>
          <button
            ref="confirmBtn"
            class="primary-btn"
            :class="{ 'primary-btn--danger': isDanger }"
            type="button"
            @click="handleConfirm"
          >
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Confirm action'
  },
  message: {
    type: String,
    default: 'Are you sure you want to continue?'
  },
  confirmText: {
    type: String,
    default: 'Confirm'
  },
  cancelText: {
    type: String,
    default: 'Cancel'
  },
  danger: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

const titleId = `confirm-title-${Math.random().toString(36).slice(2, 9)}`
const confirmBtn = ref(null)
const cancelBtn = ref(null)

// Destructive verbs get the red button even when a caller forgot `danger`
// (several callers pass a computed label such as "Delete" or "Flush").
const DESTRUCTIVE = /^(delete|remove|flush|purge|revoke|reset|restore|disable|stop|clear|uninstall)\b/i
const isDanger = computed(() => props.danger || DESTRUCTIVE.test(String(props.confirmText || '').trim()))

const handleCancel = () => {
  emit('update:modelValue', false)
  emit('cancel')
}

const handleConfirm = () => {
  emit('update:modelValue', false)
  emit('confirm')
}

const onKey = (event) => {
  if (event.key === 'Escape') handleCancel()
}

watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      window.addEventListener('keydown', onKey)
      await nextTick()
      // Destructive confirms start on Cancel so a stray Enter does no harm.
      ;(isDanger.value ? cancelBtn.value : confirmBtn.value)?.focus()
    } else {
      window.removeEventListener('keydown', onKey)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.confirm-backdrop {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(8, 12, 10, 0.55);
  backdrop-filter: blur(2px);
  z-index: 1200;
}

.confirm-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 440px;
  overflow: hidden;
  border-radius: var(--radius-xl, 14px);
  border: 0.5px solid var(--app-border-strong, var(--app-border));
  background: var(--app-surface-solid, var(--app-surface));
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}

.confirm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 14px 20px;
  border-bottom: 0.5px solid var(--app-border);
}

.confirm-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
  line-height: 1.3;
  color: var(--app-heading);
}

.confirm-close {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: var(--radius-md, 8px);
  background: transparent;
  color: var(--app-text-muted);
  cursor: pointer;
}

.confirm-close svg {
  width: 15px;
  height: 15px;
}

.confirm-close:hover {
  background: color-mix(in srgb, var(--app-text) 8%, transparent);
  color: var(--app-heading);
}

.confirm-message {
  margin: 0;
  padding: 18px 20px 20px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--app-text-secondary, var(--app-text));
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 0.5px solid var(--app-border);
  background: var(--app-surface-muted);
}

.primary-btn,
.secondary-btn {
  cursor: pointer;
}

.secondary-btn:hover {
  border-color: var(--app-accent);
  color: var(--app-accent);
  background: var(--app-accent-soft);
}

.primary-btn--danger {
  background: var(--dorian-danger, #dc2626) !important;
  border-color: var(--dorian-danger, #dc2626) !important;
  color: #fff !important;
}

.primary-btn--danger:hover {
  filter: brightness(0.92);
}
</style>
