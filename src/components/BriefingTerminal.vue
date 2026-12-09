<template>
  <div class="briefing-grid">
    <!-- Left: Engineering DNA & Proving Grounds Callout -->
    <div class="dna-card synth-card hud-corners">
      <span class="eyebrow">PROVING GROUNDS &amp; ENGINEERING DNA</span>
      <h3>Forged in Pacific Northwest &amp; Canadian Littoral Waters</h3>
      <p>
        Our systems are not tuned in calm test tanks. They are built and hardened in steep tidal
        narrows, cold-water fjords, heavy sea clutter, and RF-occluded archipelagos along the
        Pacific Northwest and Canadian coast.
      </p>

      <div class="talent-box">
        <div class="talent-head">
          <span class="badge-talent">ENGINEERS WANTED // STEALTH TEAM</span>
          <span class="stack-hint">FIRST-PRINCIPLES SYSTEMS</span>
        </div>
        <p>
          We recruit builders who ship deterministic software where physics, saltwater, and degraded
          spectrum meet:
        </p>
        <ul class="dna-list">
          <li><span>▸</span> Real-time modern C++ &amp; low-latency distributed systems</li>
          <li><span>▸</span> Radar, 4D Doppler, sonar, LiDAR &amp; optical multi-sensor fusion</li>
          <li><span>▸</span> Autonomous marine guidance, COLREGs planning &amp; vessel control</li>
          <li><span>▸</span> Disconnected-first edge/cloud state sync &amp; tactical WebGL interfaces</li>
        </ul>
        <button
          type="button"
          class="select-talent-btn"
          @click="selectedTrack = 'talent'"
        >
          Switch Terminal to Engineering Track →
        </button>
      </div>
    </div>

    <!-- Right: Interactive Request Briefing Terminal -->
    <form class="terminal-card synth-card hud-corners" @submit.prevent="openMailClient">
      <div class="term-header">
        <div>
          <span class="eyebrow">DIRECT CHANNEL // STEALTH INQUIRIES</span>
          <h3>Request a Confidential Briefing</h3>
        </div>
        <button
          type="button"
          class="email-chip"
          title="Copy direct email address"
          @click="copyEmailOnly"
        >
          <span>info@shiftcoastal.com</span>
          <b>{{ copiedEmail ? 'COPIED' : 'COPY' }}</b>
        </button>
      </div>

      <!-- Track Selector -->
      <div class="track-tabs" role="radiogroup" aria-label="Inquiry track">
        <button
          v-for="t in tracks"
          :key="t.id"
          type="button"
          role="radio"
          class="track-btn"
          :class="{ active: selectedTrack === t.id }"
          :aria-checked="selectedTrack === t.id"
          @click="selectedTrack = t.id"
        >
          {{ t.label }}
        </button>
      </div>

      <p class="track-prompt">{{ currentTrack.prompt }}</p>

      <div class="field-row">
        <label class="field">
          <span>Your Name</span>
          <input
            v-model.trim="form.name"
            type="text"
            placeholder="Alex Mercer"
            autocomplete="name"
          />
        </label>
        <label class="field">
          <span>{{ currentTrack.orgLabel }}</span>
          <input
            v-model.trim="form.org"
            type="text"
            :placeholder="currentTrack.orgPlaceholder"
            autocomplete="organization"
          />
        </label>
      </div>

      <label class="field">
        <span>{{ currentTrack.noteLabel }}</span>
        <textarea
          v-model.trim="form.note"
          rows="3"
          :placeholder="currentTrack.notePlaceholder"
        ></textarea>
      </label>

      <div class="term-actions">
        <button type="submit" class="btn-primary">
          Launch Briefing Email ▸
        </button>
        <button type="button" class="btn-secondary" @click="copyFullBriefing">
          {{ copiedPayload ? 'Briefing & Email Copied ✓' : 'Copy Formatted Briefing' }}
        </button>
      </div>

      <p class="term-foot">
        Zero third-party trackers · Composes directly to <b>info@shiftcoastal.com</b>
      </p>
    </form>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'

const CONTACT_EMAIL = 'info@shiftcoastal.com'

const tracks = [
  {
    id: 'investor',
    label: 'Investor',
    subjectPrefix: '[Investor Briefing]',
    prompt:
      'Request an executive overview of our full-stack maritime autonomy architecture, technical roadmap, and coastal demonstration milestones.',
    orgLabel: 'Fund / Firm',
    orgPlaceholder: 'Firm or Family Office',
    noteLabel: 'Investment Focus / Context',
    notePlaceholder: 'Stage focus, thesis alignment, or preferred window for an intro call…'
  },
  {
    id: 'partner',
    label: 'Strategic Partner',
    subjectPrefix: '[Strategic Partnership]',
    prompt:
      'Explore operational pilots, defense & maritime security collaborations, sensor integration, or joint coastal deployments.',
    orgLabel: 'Organization / Agency',
    orgPlaceholder: 'Organization or Program Office',
    noteLabel: 'Operational Domain / Objectives',
    notePlaceholder: 'Target maritime environment, mission profile, or integration scope…'
  },
  {
    id: 'talent',
    label: 'Engineering Talent',
    subjectPrefix: '[Engineering Talent]',
    prompt:
      'Introduce yourself directly to the engineering team. Share the hardest real-time, robotics, perception, or distributed system you have shipped.',
    orgLabel: 'Primary Discipline / Links',
    orgPlaceholder: 'C++ / Perception / Autonomy · GitHub or LinkedIn',
    noteLabel: 'What You Have Built',
    notePlaceholder: 'Brief note on systems you have built from scratch…'
  }
]

const selectedTrack = ref('investor')
const copiedEmail = ref(false)
const copiedPayload = ref(false)

const form = reactive({
  name: '',
  org: '',
  note: ''
})

const currentTrack = computed(() => tracks.find((t) => t.id === selectedTrack.value) || tracks[0])

function buildComposedMessage() {
  const sender = form.name || 'Prospective Contact'
  const orgPart = form.org ? ` (${form.org})` : ''
  const subject = `${currentTrack.value.subjectPrefix} Shift Coastal Technologies — ${sender}${orgPart}`
  const lines = [
    `Track: ${currentTrack.value.label}`,
    `Name: ${form.name || '—'}`,
    `${currentTrack.value.orgLabel}: ${form.org || '—'}`,
    '',
    form.note || '(Requesting a confidential briefing with Shift Coastal Technologies.)'
  ]
  return { subject, body: lines.join('\n') }
}

function openMailClient() {
  const { subject, body } = buildComposedMessage()
  const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  window.location.href = href
}

async function copyEmailOnly() {
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL)
    copiedEmail.value = true
    setTimeout(() => {
      copiedEmail.value = false
    }, 2200)
  } catch {
    // ignore clipboard restriction fallback
  }
}

async function copyFullBriefing() {
  const { subject, body } = buildComposedMessage()
  const payload = `To: ${CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`
  try {
    await navigator.clipboard.writeText(payload)
    copiedPayload.value = true
    setTimeout(() => {
      copiedPayload.value = false
    }, 2400)
  } catch {
    // ignore clipboard restriction fallback
  }
}
</script>

<style scoped>
.briefing-grid {
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  gap: 22px;
  align-items: stretch;
}

.dna-card,
.terminal-card {
  padding: 26px;
  display: flex;
  flex-direction: column;
}

.eyebrow {
  display: block;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 1.5px;
  color: var(--shift-cyan);
  margin-bottom: 6px;
}

.dna-card h3,
.terminal-card h3 {
  margin: 0 0 10px;
  font-family: var(--font-display);
  font-size: 19px;
  letter-spacing: 0.7px;
  line-height: 1.3;
}

.dna-card > p {
  margin: 0 0 20px;
  font-size: 14px;
  color: var(--text-soft);
  line-height: 1.6;
}

.talent-box {
  margin-top: auto;
  padding: 18px;
  border-radius: 11px;
  background: rgba(2, 11, 18, 0.82);
  border: 1px solid rgba(86, 175, 222, 0.3);
}

.talent-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.badge-talent {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1px;
  padding: 3px 8px;
  border-radius: 5px;
  color: var(--shift-cyan);
  background: rgba(88, 223, 255, 0.1);
  border: 1px solid rgba(88, 223, 255, 0.35);
}

.stack-hint {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--muted);
  letter-spacing: 0.8px;
}

.talent-box > p {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--text-soft);
}

.dna-list {
  list-style: none;
  padding: 0;
  margin: 0 0 14px;
  display: grid;
  gap: 7px;
  font-size: 13px;
  color: var(--text);
}

.dna-list li {
  display: flex;
  gap: 8px;
  align-items: baseline;
}

.dna-list span {
  color: var(--shift-cyan);
  font-family: var(--font-mono);
}

.select-talent-btn {
  background: transparent;
  border: 1px solid rgba(88, 223, 255, 0.36);
  color: var(--shift-cyan);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.8px;
  padding: 7px 12px;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.select-talent-btn:hover {
  background: rgba(88, 223, 255, 0.12);
  box-shadow: 0 0 14px rgba(88, 223, 255, 0.2);
}

.term-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.email-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 11px;
  border-radius: 8px;
  background: rgba(2, 11, 18, 0.88);
  border: 1px solid rgba(150, 230, 235, 0.26);
  color: var(--text);
  font-family: var(--font-mono);
  font-size: 11.5px;
  cursor: pointer;
  transition: border-color 0.18s ease;
}

.email-chip:hover {
  border-color: var(--shift-cyan);
}

.email-chip b {
  font-size: 9.5px;
  letter-spacing: 0.8px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(88, 223, 255, 0.14);
  color: var(--shift-cyan);
}

.track-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.track-btn {
  padding: 9px 10px;
  border-radius: 8px;
  background: rgba(3, 13, 22, 0.88);
  border: 1px solid rgba(86, 175, 222, 0.28);
  color: var(--text-soft);
  font-family: var(--font-display);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.9px;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.16s ease;
}

.track-btn:hover {
  border-color: rgba(88, 223, 255, 0.45);
  color: var(--text);
}

.track-btn.active {
  border-color: var(--shift-cyan);
  color: var(--shift-ink);
  background: linear-gradient(90deg, var(--shift-cyan-bright), var(--shift-cyan));
  box-shadow: 0 0 18px rgba(88, 223, 255, 0.32);
}

.track-prompt {
  margin: 0 0 14px;
  font-size: 13px;
  color: var(--muted);
  line-height: 1.5;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.field {
  display: block;
  margin-bottom: 12px;
}

.field-row .field {
  margin-bottom: 0;
}

.field span {
  display: block;
  font-family: var(--font-mono);
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.9px;
  color: var(--muted);
  margin-bottom: 5px;
}

.field input,
.field textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(2, 10, 17, 0.92);
  border: 1px solid rgba(86, 175, 222, 0.3);
  color: var(--text);
  font-size: 13.5px;
  outline: none;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}

.field textarea {
  resize: vertical;
  min-height: 76px;
}

.field input:focus,
.field textarea:focus {
  border-color: var(--shift-cyan);
  box-shadow:
    0 0 0 1px var(--shift-cyan),
    0 0 14px rgba(88, 223, 255, 0.22);
}

.term-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}

.btn-primary {
  flex: 1 1 200px;
  padding: 12px 18px;
  border: none;
  border-radius: 9px;
  background: linear-gradient(90deg, var(--shift-cyan-bright), var(--shift-cyan), var(--shift-steel));
  color: var(--shift-ink);
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow:
    0 0 20px rgba(88, 223, 255, 0.28),
    0 0 20px rgba(23, 126, 184, 0.22);
  transition:
    filter 0.15s ease,
    transform 0.15s ease;
}

.btn-primary:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
}

.btn-secondary {
  flex: 0 1 auto;
  padding: 12px 15px;
  border-radius: 9px;
  background: rgba(3, 14, 24, 0.88);
  border: 1px solid rgba(88, 223, 255, 0.36);
  color: var(--shift-cyan);
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.6px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.btn-secondary:hover {
  background: rgba(88, 223, 255, 0.1);
}

.term-foot {
  margin: 12px 0 0;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--muted);
  letter-spacing: 0.4px;
}

.term-foot b {
  color: var(--text-soft);
  font-weight: 500;
}

@media (max-width: 980px) {
  .briefing-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .track-tabs,
  .field-row {
    grid-template-columns: 1fr;
  }
}
</style>
