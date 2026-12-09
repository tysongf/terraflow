<template>
  <div class="fusion-layout">
    <!-- Left: Interactive Modality Selector -->
    <div class="modality-list" role="tablist" aria-label="Onboard perception modalities">
      <button
        v-for="(mod, idx) in modalities"
        :key="mod.id"
        type="button"
        role="tab"
        class="modality-btn synth-card"
        :class="{ active: selectedIndex === idx, 'is-alert': mod.accent === 'alert' }"
        :aria-selected="selectedIndex === idx"
        @click="selectedIndex = idx"
      >
        <div class="mod-top">
          <span class="mod-code">{{ mod.code }}</span>
          <span class="mod-tag" :class="mod.accent">{{ mod.badge }}</span>
        </div>
        <h3 class="mod-title">{{ mod.title }}</h3>
        <p class="mod-summary">{{ mod.summary }}</p>
      </button>
    </div>

    <!-- Right: Tactical Multi-Sensor Scope & Deep-Tech Readout -->
    <div class="scope-panel synth-card hud-corners">
      <div class="scope-header">
        <div>
          <span class="eyebrow">REAL-TIME FUSION ENGINE // ONBOARD COMPUTE</span>
          <h4 class="scope-title">{{ current.title }}</h4>
        </div>
        <span class="status-pill" :class="current.accent">
          <i class="dot"></i> {{ current.telemetryTag }}
        </span>
      </div>

      <!-- Interactive SVG Tactical PPI / Multi-Sensor Scope -->
      <div class="scope-stage">
        <svg viewBox="0 0 420 290" class="scope-svg" aria-label="Tactical sensor fusion visualization">
          <defs>
            <radialGradient id="scopeGlow" cx="50%" cy="56%" r="52%">
              <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.14" />
              <stop offset="65%" stop-color="#8b5cf6" stop-opacity="0.05" />
              <stop offset="100%" stop-color="#040610" stop-opacity="0" />
            </radialGradient>
            <linearGradient id="sonarGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#10f5a0" stop-opacity="0.34" />
              <stop offset="100%" stop-color="#00f0ff" stop-opacity="0.02" />
            </linearGradient>
            <linearGradient id="radarCone" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.32" />
              <stop offset="100%" stop-color="#00f0ff" stop-opacity="0" />
            </linearGradient>
          </defs>

          <rect width="420" height="290" fill="url(#scopeGlow)" />

          <!-- Range rings & bearing crosshairs centered on ownship (210, 175) -->
          <g stroke="rgba(0, 240, 255, 0.16)" stroke-width="1" fill="none">
            <circle cx="210" cy="175" r="46" />
            <circle cx="210" cy="175" r="92" />
            <circle cx="210" cy="175" r="138" stroke-dasharray="3 4" />
            <line x1="30" y1="175" x2="390" y2="175" />
            <line x1="210" y1="20" x2="210" y2="275" />
          </g>

          <!-- LiDAR shoreline & quay contour clusters (left & right littoral walls) -->
          <g
            class="layer-group"
            :class="{ emphasized: current.id === 'lidar' || current.id === 'colregs' }"
          >
            <path
              d="M 38 62 Q 86 98 78 152 T 62 248"
              fill="none"
              stroke="#8b5cf6"
              stroke-width="2"
              stroke-dasharray="2 5"
            />
            <g fill="#a855f7">
              <circle cx="52" cy="76" r="2.2" />
              <circle cx="66" cy="92" r="2.4" />
              <circle cx="77" cy="114" r="2.2" />
              <circle cx="80" cy="136" r="2.6" />
              <circle cx="75" cy="160" r="2.2" />
              <circle cx="69" cy="188" r="2.4" />
              <circle cx="356" cy="70" r="2.3" />
              <circle cx="344" cy="96" r="2.5" />
              <circle cx="338" cy="126" r="2.3" />
              <circle cx="345" cy="156" r="2.5" />
            </g>
            <text x="44" y="52" class="svg-lbl violet">3D SHORELINE CLUSTERS</text>
          </g>

          <!-- Forward-looking sonar cone + uncharted submerged rock pinnacle -->
          <g
            class="layer-group"
            :class="{ emphasized: current.id === 'sonar' || current.id === 'colregs' }"
          >
            <path d="M 210 175 L 166 72 A 112 112 0 0 1 254 72 Z" fill="url(#sonarGrad)" />
            <!-- Submerged rock return -->
            <polygon
              points="196,98 206,90 215,99 205,107"
              fill="rgba(255, 224, 102, 0.25)"
              stroke="#ffe066"
              stroke-width="1.6"
            />
            <circle cx="205" cy="99" r="13" fill="none" stroke="#ffe066" stroke-width="1" stroke-dasharray="2 2" />
            <text x="128" y="64" class="svg-lbl amber">SUB-SURFACE PINNACLE (-5.4M)</text>
          </g>

          <!-- Dynamic COLREGs & obstacle avoidance trajectory spline -->
          <g class="layer-group" :class="{ emphasized: current.id === 'colregs' }">
            <path
              d="M 210 250 L 210 175 C 210 136, 244 122, 242 84 C 240 54, 222 36, 218 22"
              fill="none"
              stroke="#10f5a0"
              stroke-width="2.2"
              stroke-dasharray="5 4"
            />
            <text x="248" y="42" class="svg-lbl emerald">AVOIDANCE VECTOR</text>
          </g>

          <!-- Rotating radar sweep & 4D Doppler velocity vectors -->
          <g
            class="layer-group"
            :class="{ emphasized: current.id === 'radar' || current.id === 'ais' }"
          >
            <g class="radar-rotor">
              <path d="M 210 175 L 210 37 A 138 138 0 0 1 312 82 Z" fill="url(#radarCone)" />
              <line x1="210" y1="175" x2="210" y2="37" stroke="#00f0ff" stroke-width="1.4" stroke-opacity="0.7" />
            </g>
            <!-- Cooperative AIS-paired target (top-left) -->
            <g transform="translate(132, 114)">
              <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" fill="none" stroke="#10f5a0" stroke-width="1.7" />
              <line x1="0" y1="0" x2="18" y2="14" stroke="#10f5a0" stroke-width="1.5" />
              <text x="-42" y="-12" class="svg-lbl emerald">PAIRED AIS // 11.2 KT</text>
            </g>
          </g>

          <!-- Unidentified "Dark Contact" (no AIS) + Auto-Cued Optical Slew line -->
          <g
            class="layer-group"
            :class="{
              emphasized: current.id === 'ais' || current.id === 'optics' || current.id === 'radar'
            }"
          >
            <line
              x1="210"
              y1="175"
              x2="294"
              y2="118"
              stroke="#ff2e97"
              stroke-width="1.5"
              stroke-dasharray="4 3"
            />
            <g transform="translate(294, 118)">
              <circle cx="0" cy="0" r="12" fill="rgba(255, 46, 151, 0.14)" stroke="#ff2e97" stroke-width="1" />
              <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" fill="#ff2e97" fill-opacity="0.35" stroke="#ff2e97" stroke-width="1.8" />
              <!-- Radial velocity vector from 4D imaging radar -->
              <line x1="0" y1="0" x2="-20" y2="12" stroke="#00f0ff" stroke-width="1.6" />
              <text x="-48" y="-16" class="svg-lbl alert">DARK RETURN // OPTICS CUED</text>
            </g>
          </g>

          <!-- Ownship chevron at center -->
          <g transform="translate(210, 175)">
            <polygon points="0,-10 -7,8 0,4 7,8" fill="#00f0ff" />
            <circle cx="0" cy="0" r="16" fill="none" stroke="#00f0ff" stroke-opacity="0.45" />
          </g>
        </svg>
      </div>

      <p class="scope-detail">{{ current.detail }}</p>

      <div class="spec-strip">
        <div v-for="spec in current.metrics" :key="spec.label" class="spec-cell">
          <span>{{ spec.label }}</span>
          <b>{{ spec.value }}</b>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const selectedIndex = ref(0)

const modalities = [
  {
    id: 'radar',
    code: '01 // SURFACE & 4D DOPPLER',
    badge: 'RADAR + 4D IMAGING',
    accent: 'cyan',
    telemetryTag: 'SPOKE + VELOCITY LOCK',
    title: 'Marine & 4D Imaging Radar Fusion',
    summary: 'Extracts persistent surface returns directly from raw spokes alongside 4D Doppler point clouds.',
    detail:
      'Rather than waiting for legacy marine radar trackers to promote a slow target, our perception pipeline extracts every persistent blob of energy across raw radar spokes and fuses 4D imaging radar point clouds carrying instantaneous radial velocity per return.',
    metrics: [
      { label: 'Detection', value: 'Pre-track persistent blobs' },
      { label: '4D Vector', value: 'Per-point radial velocity' },
      { label: 'Weather', value: 'Zero-visibility / sea clutter' }
    ]
  },
  {
    id: 'sonar',
    code: '02 // SUB-SURFACE',
    badge: 'FORWARD SONAR',
    accent: 'emerald',
    telemetryTag: 'BATHYMETRIC GUARD',
    title: 'Forward-Looking Sonar Hazard Mapping',
    summary: 'Clusters in-water and seabed returns ahead of the bow to expose uncharted rocks and shoals.',
    detail:
      'Coastal charts routinely miss glacial boulders, shifting bars, and submerged debris. Each forward-looking sonar ping resolves volumetric coverage, seabed geometry, and grouped in-water object plots directly into the navigation obstacle grid.',
    metrics: [
      { label: 'Returns', value: 'Seabed + in-water object plots' },
      { label: 'Protection', value: 'Uncharted shoal & rock avoidance' },
      { label: 'Integration', value: 'Live odom obstacle grid' }
    ]
  },
  {
    id: 'lidar',
    code: '03 // NEAR-FIELD 3D',
    badge: '3D LIDAR',
    accent: 'violet',
    telemetryTag: 'POINT-CLOUD CLUSTERING',
    title: '3D LiDAR Shoreline & Structure Resolution',
    summary: 'Resolves unlit quays, pilings, narrow channels, and close-in traffic with centimeter precision.',
    detail:
      'High-density 3D LiDAR scans are transformed into the vessel reference frame and segmented into structured object and landmass plots—enabling confident autonomous maneuvering through tight harbor basins, rocky narrows, and unlit infrastructure.',
    metrics: [
      { label: 'Segmentation', value: 'Vessels, buoys, quays & land' },
      { label: 'Frame Sync', value: 'Full 6-DOF vessel motion comp' },
      { label: 'Regime', value: 'Harbor & fjord close quarters' }
    ]
  },
  {
    id: 'ais',
    code: '04 // CORRELATION',
    badge: 'DARK-TARGET ISOLATION',
    accent: 'alert',
    telemetryTag: 'ANOMALY ISOLATED',
    title: 'Cooperative Pairing & Dark-Contact Detection',
    summary: 'Continuously correlates cooperative vessel reports against multi-sensor physical returns.',
    detail:
      'Cooperative transponder traffic is merged and kinematic-paired against radar, 4D radar, and LiDAR plots in real time. Any physical surface return lacking a matching broadcast is immediately flagged as an uncooperative dark contact.',
    metrics: [
      { label: 'Correlation', value: 'Multi-hypothesis kinematic pair' },
      { label: 'Anomaly Flag', value: 'Instant non-cooperative alert' },
      { label: 'Backbone', value: 'Direct marine bus + RF ingest' }
    ]
  },
  {
    id: 'optics',
    code: '05 // VISUAL VERIFICATION',
    badge: 'AUTO-CUED OPTICS',
    accent: 'cyan',
    telemetryTag: 'GIMBAL SLEW LOCKED',
    title: 'Sensor-to-Shooter Optical Auto-Cueing',
    summary: 'Automatically slews stabilized pan-tilt optics onto persistent radar and sonar detections.',
    detail:
      'Operators never waste critical seconds hunting the horizon with a joystick. Stabilized pan-tilt electro-optical payloads are automatically cued onto persistent radar and multi-sensor plots—tracked or untracked—streaming zero-decode H.264 video straight to command.',
    metrics: [
      { label: 'Trigger', value: 'Tracked or untracked blob cue' },
      { label: 'Stabilization', value: 'Mount-compensated PTZ vector' },
      { label: 'Media Path', value: 'Zero-copy low-latency stream' }
    ]
  },
  {
    id: 'colregs',
    code: '06 // GUIDANCE & CONTROL',
    badge: 'AUTONOMY + OVERRIDE',
    accent: 'emerald',
    telemetryTag: 'COLREGS NEGOTIATION',
    title: 'COLREGs Navigation & Instant Operator Handoff',
    summary: 'Negotiates commercial traffic and coastal hazards autonomously with zero-latency human override.',
    detail:
      'All sensor plots feed a unified local obstacle map driving rules-of-the-road vessel negotiation, dynamic stand-off defense, and failsafe behaviors—while allowing an operator at the edge or in the cloud to assume or release helm authority instantaneously.',
    metrics: [
      { label: 'Traffic Rules', value: 'Dynamic COLREGs compliance' },
      { label: 'Authority', value: 'Seamless autonomy / helm handoff' },
      { label: 'Resilience', value: 'Onboard failsafe without link' }
    ]
  }
]

const current = computed(() => modalities[selectedIndex.value])
</script>

<style scoped>
.fusion-layout {
  display: grid;
  grid-template-columns: 1.05fr 1.15fr;
  gap: 22px;
  align-items: stretch;
}

.modality-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.modality-btn {
  text-align: left;
  padding: 15px 16px;
  cursor: pointer;
  color: var(--text);
  transition:
    transform 0.18s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.modality-btn:hover {
  transform: translateY(-2px);
  border-color: rgba(0, 240, 255, 0.45);
}

.modality-btn.active {
  border-color: var(--neon-cyan);
  box-shadow:
    0 0 0 1px rgba(0, 240, 255, 0.3),
    0 12px 32px rgba(0, 0, 0, 0.65),
    0 0 26px rgba(0, 240, 255, 0.18),
    inset 0 0 24px rgba(0, 240, 255, 0.08);
}

.modality-btn.active.is-alert {
  border-color: var(--neon-alert);
  box-shadow:
    0 0 0 1px rgba(255, 46, 151, 0.34),
    0 12px 32px rgba(0, 0, 0, 0.65),
    0 0 26px rgba(255, 46, 151, 0.2),
    inset 0 0 24px rgba(255, 46, 151, 0.08);
}

.mod-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.mod-code {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.8px;
  color: var(--muted);
}

.mod-tag {
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  letter-spacing: 0.7px;
  border: 1px solid rgba(0, 240, 255, 0.35);
  color: var(--neon-cyan);
  background: rgba(0, 240, 255, 0.08);
}

.mod-tag.emerald {
  border-color: rgba(16, 245, 160, 0.38);
  color: var(--neon-emerald);
  background: rgba(16, 245, 160, 0.08);
}

.mod-tag.violet {
  border-color: rgba(168, 85, 247, 0.42);
  color: #c4b5fd;
  background: rgba(168, 85, 247, 0.1);
}

.mod-tag.alert {
  border-color: rgba(255, 46, 151, 0.48);
  color: var(--neon-alert);
  background: rgba(255, 46, 151, 0.1);
}

.mod-title {
  margin: 0 0 6px;
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.6px;
  line-height: 1.35;
}

.mod-summary {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-soft);
  line-height: 1.45;
}

.scope-panel {
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.scope-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}

.eyebrow {
  display: block;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 1.6px;
  color: var(--neon-cyan);
  margin-bottom: 4px;
}

.scope-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 18px;
  letter-spacing: 0.8px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 1px;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid rgba(0, 240, 255, 0.35);
  color: var(--neon-cyan);
  background: rgba(0, 240, 255, 0.08);
}

.status-pill.emerald {
  border-color: rgba(16, 245, 160, 0.4);
  color: var(--neon-emerald);
  background: rgba(16, 245, 160, 0.08);
}

.status-pill.violet {
  border-color: rgba(168, 85, 247, 0.45);
  color: #d8b4fe;
  background: rgba(168, 85, 247, 0.1);
}

.status-pill.alert {
  border-color: rgba(255, 46, 151, 0.5);
  color: var(--neon-alert);
  background: rgba(255, 46, 151, 0.12);
}

.status-pill .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
}

.scope-stage {
  margin: 14px 0;
  border-radius: 10px;
  background: rgba(3, 5, 14, 0.85);
  border: 1px solid rgba(0, 240, 255, 0.16);
  overflow: hidden;
}

.scope-svg {
  display: block;
  width: 100%;
  height: auto;
}

.layer-group {
  opacity: 0.36;
  transition: opacity 0.28s ease;
}

.layer-group.emphasized {
  opacity: 1;
}

.radar-rotor {
  transform-origin: 210px 175px;
  animation: sweepSpin 7s linear infinite;
}

@keyframes sweepSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.svg-lbl {
  font-family: var(--font-mono);
  font-size: 8.5px;
  letter-spacing: 0.8px;
  fill: var(--neon-cyan);
}
.svg-lbl.violet {
  fill: #c4b5fd;
}
.svg-lbl.amber {
  fill: var(--neon-amber);
}
.svg-lbl.emerald {
  fill: var(--neon-emerald);
}
.svg-lbl.alert {
  fill: var(--neon-alert);
}

.scope-detail {
  margin: 0 0 16px;
  font-size: 14px;
  color: var(--text-soft);
  line-height: 1.6;
}

.spec-strip {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid rgba(0, 240, 255, 0.14);
}

.spec-cell span {
  display: block;
  font-family: var(--font-mono);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--muted);
  margin-bottom: 3px;
}

.spec-cell b {
  font-size: 12.5px;
  color: var(--text);
  font-weight: 600;
}

@media (max-width: 1024px) {
  .fusion-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .modality-list {
    grid-template-columns: 1fr;
  }
  .spec-strip {
    grid-template-columns: 1fr;
  }
}
</style>
