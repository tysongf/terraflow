<template>
  <div class="c2-wrapper">
    <!-- Interactive Link-Condition Simulator Header -->
    <div class="sim-bar synth-card">
      <div class="sim-label">
        <span class="mono-kicker">LIVE ARCHITECTURE STATE //</span>
        <strong>SIMULATE MARITIME LINK CONDITION</strong>
      </div>
      <div class="mode-pills" role="group" aria-label="Simulate maritime link state">
        <button
          v-for="m in modes"
          :key="m.id"
          type="button"
          class="mode-btn"
          :class="[m.id, { active: modelValue === m.id }]"
          @click="$emit('update:modelValue', m.id)"
        >
          <span class="pip"></span>
          {{ m.label }}
        </button>
      </div>
    </div>

    <!-- Edge <-> Transport <-> Cloud Interactive Topology -->
    <div class="topology-grid">
      <!-- Ruggedized Edge Node -->
      <div class="node-card synth-card hud-corners">
        <div class="node-head">
          <span class="node-badge cyan">EDGE COMPUTE NODE</span>
          <span class="node-state emerald">100% OPERATIONAL</span>
        </div>
        <h3>Onboard &amp; Forward-Edge Command</h3>
        <p>
          Runs the complete command, telemetry, media, and mission store locally in deterministic
          modern C++—never a stripped-down proxy waiting on shore connectivity.
        </p>
        <ul class="cap-list">
          <li>
            <b>Live Tactical Picture</b>
            <span>Direct vessel bus ingest pushing live telemetry, radar spokes, and paired contacts</span>
          </li>
          <li>
            <b>Edge Media &amp; Recording</b>
            <span>Zero-copy multi-camera &amp; acoustic capture, local recording, and adaptive streaming</span>
          </li>
          <li>
            <b>Disconnected Authority</b>
            <span>Local cryptographic auth, mission planning, retasking, and operator helm handoff</span>
          </li>
        </ul>
      </div>

      <!-- Center: Dynamic Link & Sync Conduit -->
      <div class="link-conduit synth-card" :class="modelValue">
        <div class="conduit-top">
          <span class="conduit-title">{{ activeMode.banner }}</span>
          <span class="conduit-sub">{{ activeMode.latency }}</span>
        </div>

        <div class="packet-track" aria-hidden="true">
          <div class="track-line">
            <span class="packet p-forward"></span>
            <span class="packet p-reverse"></span>
          </div>
          <div v-if="modelValue === 'contested'" class="sever-badge">RF OCCLUSION // BUFFERING DELTAS</div>
          <div v-else-if="modelValue === 'resync'" class="resync-badge">VERSIONED BI-DIRECTIONAL MERGE</div>
          <div v-else class="nominal-badge">FULL-DUPLEX STREAM + RPC</div>
        </div>

        <p class="conduit-desc">{{ activeMode.description }}</p>

        <div class="shared-schema">
          <span>ONE SHARED SCHEMA &amp; API</span>
          <div class="schema-tags">
            <i>Missions</i>
            <i>Telemetry</i>
            <i>Layer Catalog</i>
            <i>Acoustic &amp; Gas</i>
            <i>Media &amp; Snapshots</i>
          </div>
        </div>
      </div>

      <!-- Cloud Fleet Command Node -->
      <div class="node-card synth-card hud-corners">
        <div class="node-head">
          <span class="node-badge steel">CLOUD FLEET COMMAND</span>
          <span class="node-state" :class="modelValue === 'contested' ? 'amber' : 'cyan'">
            {{
              modelValue === 'contested'
                ? 'LAST KNOWN + QUEUED TASKS'
                : modelValue === 'resync'
                  ? 'RECONCILING DELTAS'
                  : 'LIVE FLEET SYNC'
            }}
          </span>
        </div>
        <h3>Multi-Theater Maritime Intelligence</h3>
        <p>
          Built from the exact same shared model library and single typed RPC contract as the edge—eliminating
          translation drift between deployed vessels and headquarters.
        </p>
        <ul class="cap-list">
          <li>
            <b>Multi-Domain Collections</b>
            <span>Versioned geospatial layer groups, feature catalogs, gas &amp; acoustic intelligence</span>
          </li>
          <li>
            <b>Low-Latency Watchfloor</b>
            <span>Real-time WebSocket push, synchronized live video/audio rooms, and fleet replay</span>
          </li>
          <li>
            <b>Cryptographic Zero-Trust</b>
            <span>Ed25519-signed session tokens, scoped API keys, and role-enforced dispatch</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: 'nominal' }
})

defineEmits(['update:modelValue'])

const modes = [
  {
    id: 'nominal',
    label: 'LINK NOMINAL',
    banner: 'REAL-TIME BI-DIRECTIONAL LINK',
    latency: 'HTTP + WEBSOCKET // SUB-SECOND MEDIA',
    description:
      'Live telemetry, fused radar and AIS tracks, multi-camera video, acoustic feeds, and mission edits stream seamlessly between forward vessels and cloud command.'
  },
  {
    id: 'contested',
    label: 'CONTESTED / BLACKOUT',
    banner: 'INTERMITTENT OR DENIED SPECTRUM',
    latency: '0 KBPS SHORE LINK // EDGE AUTONOMOUS',
    description:
      'Coastal fjords, horizon occlusion, or contested RF sever the link. Onboard autonomy and local edge operators continue executing, recording, and versioning every change locally.'
  },
  {
    id: 'resync',
    label: 'RECONNECTED — DELTA SYNC',
    banner: 'AUTOMATIC BI-DIRECTIONAL RECONCILIATION',
    latency: 'VERSIONED DELTA MERGE // ZERO DATA LOSS',
    description:
      'The instant bandwidth returns, edge and cloud reconcile versioned missions, geospatial layers, gas & acoustic collections, recordings, and telemetry in both directions.'
  }
]

const activeMode = computed(() => modes.find((m) => m.id === props.modelValue) || modes[0])
</script>

<style scoped>
.c2-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.sim-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  padding: 14px 20px;
}

.sim-label {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.mono-kicker {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 1.4px;
  color: var(--shift-cyan);
}

.sim-label strong {
  font-family: var(--font-display);
  font-size: 12.5px;
  letter-spacing: 1.2px;
}

.mode-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mode-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 9px;
  border: 1px solid rgba(150, 230, 235, 0.22);
  background: rgba(3, 14, 24, 0.84);
  color: var(--text-soft);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.9px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.mode-btn:hover {
  border-color: rgba(88, 223, 255, 0.45);
  color: var(--text);
}

.mode-btn .pip {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.mode-btn.nominal.active {
  border-color: var(--neon-emerald);
  color: var(--neon-emerald);
  background: rgba(62, 224, 138, 0.1);
  box-shadow: 0 0 18px rgba(62, 224, 138, 0.16);
}

.mode-btn.contested.active {
  border-color: var(--neon-amber);
  color: var(--neon-amber);
  background: rgba(255, 193, 77, 0.1);
  box-shadow: 0 0 18px rgba(255, 193, 77, 0.16);
}

.mode-btn.resync.active {
  border-color: var(--shift-cyan);
  color: var(--shift-cyan);
  background: rgba(88, 223, 255, 0.12);
  box-shadow: 0 0 20px rgba(88, 223, 255, 0.22);
}

.topology-grid {
  display: grid;
  grid-template-columns: 1.05fr 0.9fr 1.05fr;
  gap: 18px;
  align-items: stretch;
}

.node-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
}

.node-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.node-badge {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.1px;
  padding: 3px 9px;
  border-radius: 6px;
}

.node-badge.cyan {
  color: var(--shift-cyan);
  border: 1px solid rgba(88, 223, 255, 0.36);
  background: rgba(88, 223, 255, 0.08);
}

.node-badge.steel {
  color: var(--shift-sky);
  border: 1px solid rgba(86, 175, 222, 0.42);
  background: rgba(86, 175, 222, 0.14);
}

.node-state {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.9px;
}
.node-state.emerald {
  color: var(--neon-emerald);
}
.node-state.cyan {
  color: var(--shift-cyan);
}
.node-state.amber {
  color: var(--neon-amber);
}

.node-card h3 {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: 17px;
  letter-spacing: 0.7px;
}

.node-card > p {
  margin: 0 0 16px;
  font-size: 13.5px;
  color: var(--text-soft);
}

.cap-list {
  list-style: none;
  padding: 0;
  margin: auto 0 0;
  display: grid;
  gap: 11px;
}

.cap-list li {
  padding: 10px 12px;
  border-radius: 9px;
  background: rgba(2, 10, 17, 0.76);
  border: 1px solid rgba(150, 230, 235, 0.14);
}

.cap-list b {
  display: block;
  font-size: 12.5px;
  color: var(--text);
  margin-bottom: 2px;
}

.cap-list span {
  display: block;
  font-size: 12px;
  color: var(--muted);
  line-height: 1.45;
}

.link-conduit {
  padding: 22px 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  text-align: center;
  border-color: rgba(86, 175, 222, 0.34);
}

.link-conduit.contested {
  border-color: rgba(255, 193, 77, 0.45);
}

.link-conduit.resync {
  border-color: rgba(88, 223, 255, 0.55);
}

.conduit-title {
  display: block;
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1.1px;
  color: var(--shift-cyan);
  margin-bottom: 4px;
}

.link-conduit.contested .conduit-title {
  color: var(--neon-amber);
}

.conduit-sub {
  display: block;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 1px;
  color: var(--muted);
}

.packet-track {
  margin: 22px 0;
  position: relative;
  padding: 18px 0;
}

.track-line {
  position: relative;
  height: 2px;
  width: 100%;
  background: linear-gradient(90deg, var(--shift-cyan), var(--shift-blue));
  overflow: hidden;
}

.link-conduit.contested .track-line {
  background: repeating-linear-gradient(
    90deg,
    rgba(255, 193, 77, 0.45) 0 6px,
    transparent 6px 14px
  );
}

.packet {
  position: absolute;
  top: -3px;
  width: 28px;
  height: 8px;
  border-radius: 99px;
  background: var(--shift-cyan);
  box-shadow: 0 0 12px var(--shift-cyan);
}

.p-forward {
  animation: slideRight 2s linear infinite;
}

.p-reverse {
  background: var(--shift-sky);
  box-shadow: 0 0 12px var(--shift-sky);
  animation: slideLeft 2.2s linear infinite;
}

.link-conduit.contested .packet {
  opacity: 0;
}

.link-conduit.resync .p-forward {
  width: 52px;
  animation-duration: 0.95s;
}
.link-conduit.resync .p-reverse {
  width: 52px;
  animation-duration: 1.05s;
}

@keyframes slideRight {
  0% {
    left: -15%;
  }
  100% {
    left: 105%;
  }
}

@keyframes slideLeft {
  0% {
    left: 105%;
  }
  100% {
    left: -15%;
  }
}

.nominal-badge,
.sever-badge,
.resync-badge {
  display: inline-block;
  margin-top: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.9px;
}

.nominal-badge {
  color: var(--neon-emerald);
  background: rgba(62, 224, 138, 0.1);
  border: 1px solid rgba(62, 224, 138, 0.35);
}

.sever-badge {
  color: var(--neon-amber);
  background: rgba(255, 193, 77, 0.1);
  border: 1px solid rgba(255, 193, 77, 0.4);
}

.resync-badge {
  color: var(--shift-cyan);
  background: rgba(88, 223, 255, 0.12);
  border: 1px solid rgba(88, 223, 255, 0.45);
}

.conduit-desc {
  margin: 0 0 18px;
  font-size: 13px;
  color: var(--text-soft);
  line-height: 1.55;
}

.shared-schema {
  padding-top: 14px;
  border-top: 1px solid rgba(150, 230, 235, 0.16);
}

.shared-schema > span {
  display: block;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 1.2px;
  color: var(--muted);
  margin-bottom: 8px;
}

.schema-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.schema-tags i {
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 5px;
  background: rgba(86, 175, 222, 0.14);
  border: 1px solid rgba(86, 175, 222, 0.32);
  color: var(--text-ice);
}

@media (max-width: 1060px) {
  .topology-grid {
    grid-template-columns: 1fr;
  }
}
</style>
