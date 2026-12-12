<template>
  <div class="compress-panel">
    <div class="waf-section-header">
      <div>
        <h4 class="info-hint-heading">
          <span>Compress</span>
          <InfoHint
            text="Gzip compress settings. Compress the resource based on its MIME Type using Gzip before responding to the user, saving client-side bandwidth."
            aria-label="Compress help"
          />
        </h4>
      </div>
      <div class="header-actions">
        <button
          class="primary-btn"
          type="button"
          :disabled="!siteId || saving || loading"
          @click="saveSettings"
        >
          {{ saving ? "Saving..." : "Save" }}
        </button>
      </div>
    </div>

    <div class="content-card">
      <h5 class="card-title">MIME Types</h5>
      <p class="helper-text">
        Select which response MIME type categories should be Gzip-compressed.
      </p>
      <div class="mime-checkbox-grid" :class="{ disabled: loading || !siteId }">
        <div
          v-for="option in mimeOptions"
          :key="option.key"
          class="checkbox-option"
          :class="{ selected: form[option.key] }"
        >
          <label class="checkbox-option-label" :for="`compress-${option.key}`">
            <input
              :id="`compress-${option.key}`"
              v-model="form[option.key]"
              type="checkbox"
              :disabled="loading || saving || !siteId"
            />
            <span class="checkbox-mark" aria-hidden="true">
              <svg aria-hidden="true" focusable="false"
                v-if="form[option.key]"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
            <span class="checkbox-label-text">{{ option.label }}</span>
          </label>
          <div class="help-wrap">
            <button
              type="button"
              class="help-icon"
              :aria-label="`${option.label} MIME types`"
            >
              ?
            </button>
            <div class="help-tooltip" role="tooltip">
              <div class="help-tooltip-title">{{ option.label }}</div>
              <ul class="help-tooltip-list">
                <li v-for="mime in option.mimeTypes" :key="mime">{{ mime }}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <p v-if="!siteId" class="helper-text load-hint">Select a site to configure compress settings.</p>
      <p v-else-if="loading" class="helper-text load-hint">Loading compress settings…</p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch, onMounted } from "vue";
import { fetchCompressSettings, updateCompressSettings } from "@/api/compress";
import { notifyError, notifySuccess } from "@/utils/notify";
import InfoHint from "../InfoHint.vue";

const COMPRESS_TITLE = "Compress";

const props = defineProps({
  siteId: {
    type: [Number, String],
    default: null
  }
});

const mimeOptions = [
  {
    key: "css",
    label: "CSS",
    mimeTypes: ["text/css", "application/css"]
  },
  {
    key: "html",
    label: "HTML",
    mimeTypes: ["text/html", "application/xhtml+xml", "application/xml"]
  },
  {
    key: "js",
    label: "JS",
    mimeTypes: [
      "application/javascript",
      "application/ecmascript",
      "text/javascript"
    ]
  },
  {
    key: "audio",
    label: "AUDIO",
    mimeTypes: [
      "audio/wav",
      "audio/midi",
      "audio/vnd.wave",
      "audio/wave",
      "audio/3gpp"
    ]
  },
  {
    key: "font",
    label: "FONT",
    mimeTypes: [
      "application/x-font-ttf",
      "application/x-font-otf",
      "font/otf",
      "font/woff",
      "font/woff2"
    ]
  },
  {
    key: "applications",
    label: "APPLICATIONS",
    mimeTypes: [
      "application/pdf",
      "application/java-archive",
      "application/octet-stream",
      "application/x-msdownload",
      "application/vnd.debian.binary-package",
      "application/mac-binhex40",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/postscript",
      "application/rtf",
      "application/vnd.ms-fontobject",
      "application/x-rpm",
      "text/plain",
      "application/json",
      "application/json; charset=utf-8"
    ]
  }
];

const defaultForm = () => ({
  css: true,
  html: true,
  js: true,
  audio: false,
  font: false,
  applications: false
});

const form = reactive(defaultForm());
const loading = ref(false);
const saving = ref(false);

const applySettings = (data) => {
  const next = defaultForm();
  if (data && typeof data === "object") {
    for (const option of mimeOptions) {
      if (typeof data[option.key] === "boolean") {
        next[option.key] = data[option.key];
      }
    }
  }
  Object.assign(form, next);
};

const loadSettings = async () => {
  if (!props.siteId) {
    applySettings(defaultForm());
    return;
  }
  loading.value = true;
  try {
    const data = await fetchCompressSettings(props.siteId);
    applySettings(data);
  } catch {
    applySettings(defaultForm());
  } finally {
    loading.value = false;
  }
};

const saveSettings = async () => {
  if (!props.siteId || saving.value) {
    return;
  }
  saving.value = true;
  try {
    const payload = {
      css: Boolean(form.css),
      html: Boolean(form.html),
      js: Boolean(form.js),
      audio: Boolean(form.audio),
      font: Boolean(form.font),
      applications: Boolean(form.applications)
    };
    const data = await updateCompressSettings(props.siteId, payload);
    applySettings(data);
    notifySuccess(COMPRESS_TITLE, "Compress settings were saved successfully.");
  } catch (error) {
    notifyError(COMPRESS_TITLE, error?.message || "Compress settings could not be saved.");
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  void loadSettings();
});

watch(
  () => props.siteId,
  () => {
    void loadSettings();
  }
);
</script>

<style scoped>
.compress-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.content-card {
  background: var(--app-surface-muted);
  border-radius: var(--radius-md);
  padding: 18px;
  border: 1px solid var(--app-border-strong);
  overflow: visible;
}

.card-title {
  margin: 0 0 8px 0;
  font-size: var(--type-base);
  font-weight: 600;
  color: var(--app-heading);
}

.waf-section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 0;
}

.waf-section-header h4 {
  margin: 0 0 4px;
  font-size: 1.05rem;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--app-heading);
}

.waf-section-desc {
  margin: 0;
  color: var(--app-text-muted);
  font-size: 13px;
  line-height: 1.45;
  max-width: 44rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.helper-text {
  margin: 0 0 14px 0;
  color: var(--app-text-muted);
  font-size: var(--type-base);
}

.load-hint {
  margin: 14px 0 0 0;
}

.mime-checkbox-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 10px;
  overflow: visible;
}

.mime-checkbox-grid.disabled {
  opacity: 0.65;
}

.checkbox-option {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 44px;
  padding: 10px 12px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--app-border-strong);
  background: var(--app-surface-elevated);
  color: var(--app-text-secondary);
  box-shadow: none;
  transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
  overflow: visible;
}

.checkbox-option:hover {
  border-color: #94a3b8;
  background: var(--app-surface-hover);
  color: var(--app-text);
}

.checkbox-option.selected {
  border-color: rgba(30, 58, 138, 0.45);
  background: rgba(30, 58, 138, 0.08);
  color: #1e3a8a;
  box-shadow: inset 0 0 0 1px rgba(30, 58, 138, 0.08);
}

.checkbox-option.selected:hover {
  border-color: rgba(30, 58, 138, 0.65);
  background: rgba(30, 58, 138, 0.12);
}

.checkbox-option-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  min-width: 0;
  flex: 1;
}

.checkbox-option input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  margin: 0;
  pointer-events: none;
}

.checkbox-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: var(--radius-sm);
  border: 1.5px solid #94a3b8;
  background: var(--app-surface-solid);
  color: transparent;
  flex-shrink: 0;
  transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
}

.checkbox-mark svg {
  width: 12px;
  height: 12px;
}

.checkbox-option.selected .checkbox-mark {
  border-color: #1e3a8a;
  background: #1e3a8a;
  color: #fff;
}

.checkbox-label-text {
  font-size: var(--type-base);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.2;
}

.checkbox-option input:disabled + .checkbox-mark,
.checkbox-option:has(input:disabled) .checkbox-option-label {
  cursor: not-allowed;
}

.help-wrap {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
}

.help-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: var(--app-surface-solid);
  color: var(--app-text-muted);
  font-size: var(--type-caption);
  font-weight: 700;
  cursor: help;
  padding: 0;
  line-height: 1;
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
}

.checkbox-option.selected .help-icon {
  border-color: rgba(30, 58, 138, 0.35);
  color: #1e3a8a;
}

.help-icon:hover {
  border-color: #1e3a8a;
  color: #1e3a8a;
  background: rgba(30, 58, 138, 0.08);
}

.help-tooltip {
  position: absolute;
  right: 0;
  bottom: calc(100% + 8px);
  z-index: 20;
  min-width: 220px;
  max-width: min(420px, 70vw);
  max-height: 280px;
  overflow: auto;
  padding: 10px 12px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--app-border-strong);
  background: var(--app-surface-solid);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.16);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(4px);
  transition: opacity 0.15s ease, transform 0.15s ease, visibility 0.15s ease;
}

.help-wrap:hover .help-tooltip,
.help-wrap:focus-within .help-tooltip {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
}

.help-tooltip-title {
  margin: 0 0 8px 0;
  font-size: var(--type-caption);
  font-weight: 700;
  color: var(--app-heading);
  letter-spacing: 0.02em;
}

.help-tooltip-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.help-tooltip-list li {
  font-size: var(--type-caption);
  line-height: 1.35;
  color: var(--app-text-secondary);
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  word-break: break-all;
}

:global([data-theme='dark']) .checkbox-option.selected {
  border-color: rgba(96, 165, 250, 0.45);
  background: rgba(30, 64, 175, 0.28);
  color: #bfdbfe;
  box-shadow: none;
}

:global([data-theme='dark']) .checkbox-option.selected:hover {
  border-color: rgba(147, 197, 253, 0.55);
  background: rgba(30, 64, 175, 0.36);
}

:global([data-theme='dark']) .checkbox-option.selected .checkbox-mark {
  border-color: #60a5fa;
  background: #2563eb;
  color: #fff;
}

:global([data-theme='dark']) .checkbox-option.selected .help-icon,
:global([data-theme='dark']) .help-icon:hover {
  border-color: rgba(96, 165, 250, 0.45);
  color: #bfdbfe;
  background: rgba(37, 99, 235, 0.18);
}
</style>
