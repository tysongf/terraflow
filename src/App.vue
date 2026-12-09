<template>
  <div class="site-shell">
    <!-- Lazy-loaded 3D Shift Coastal Seascape -->
    <Suspense>
      <CoastalScene
        v-if="mountScene"
        :scroll-progress="scrollProgress"
        :active-section="activeSection"
        :link-mode="linkMode"
        @telemetry="onTelemetry"
      />
    </Suspense>

    <!-- Subtle atmospheric readability vignette over 3D scene -->
    <div class="vignette-layer" aria-hidden="true"></div>

    <!-- Top Tactical Navigation Bar -->
    <header class="topbar" :class="{ scrolled: isScrolled }">
      <div class="topbar-inner">
        <a href="#hero" class="brand" aria-label="Shift Coastal Technologies home">
          <svg class="brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path
              d="M6 28L20 6L34 28L20 22.5L6 28Z"
              stroke="#58dfff"
              stroke-width="2.2"
              stroke-linejoin="round"
              fill="rgba(88,223,255,0.16)"
            />
            <path
              d="M5 34C10.5 31 15.5 31 20 34C24.5 37 29.5 37 35 34"
              stroke="#177eb8"
              stroke-width="2"
              stroke-linecap="round"
            />
            <circle cx="20" cy="15" r="1.9" fill="#8df3ff" />
          </svg>
          <div class="brand-text">
            <span class="brand-name">SHIFT <em>COASTAL</em></span>
            <span class="brand-sub">TECHNOLOGIES</span>
          </div>
        </a>

        <nav class="nav-links" aria-label="Primary navigation">
          <a href="#thesis">Thesis</a>
          <a href="#perception">Perception</a>
          <a href="#command">Edge // Cloud</a>
          <a href="#missions">Missions</a>
          <a href="#briefing">Talent</a>
        </nav>

        <div class="topbar-right">
          <div class="live-telem" title="Live procedural littoral autonomy telemetry">
            <span class="pulse-dot"></span>
            <span>HDG {{ telemetry.heading }}°</span>
            <span class="sep">·</span>
            <span>{{ telemetry.speedKnots }} KT</span>
            <span class="sep hide-sm">·</span>
            <span class="hide-sm">KEEL {{ telemetry.depthMeters }}M</span>
          </div>
          <a href="#briefing" class="nav-cta">Request Briefing</a>
        </div>
      </div>
    </header>

    <!-- Main Single-Page Narrative -->
    <main class="narrative">
      <!-- 0. HERO -->
      <section id="hero" data-section="0" class="section hero-section">
        <div class="container">
          <div class="hero-content">
            <div class="stealth-pill">
              <span class="pill-pip"></span>
              <span>STEALTH ARCHITECTURE PREVIEW // LITTORAL AUTONOMY &amp; INTELLIGENCE</span>
            </div>

            <h1 class="hero-title">
              FULL-STACK COASTAL AUTONOMY.
              <span>BUILT AS ONE SYSTEM.</span>
            </h1>

            <p class="hero-lead">
              Shift Coastal Technologies builds rugged uncrewed surface vessels, real-time
              multi-sensor maritime perception, and resilient edge-to-cloud command and
              intelligence—engineered as a single vertical architecture for complex, contested, and
              uncharted coastal waters.
            </p>

            <div class="hero-actions">
              <a href="#briefing" class="cta-primary">Request Confidential Briefing ▸</a>
              <a href="#perception" class="cta-ghost">Explore Capabilities</a>
            </div>

            <div class="hero-pillars">
              <div class="mini-pillar synth-card">
                <span class="mp-kicker">01 // ONBOARD AUTONOMY</span>
                <strong>6-Modality Sensor Fusion</strong>
                <p>Radar, 4D Doppler, forward sonar, 3D LiDAR, transponder pairing &amp; cued optics.</p>
              </div>
              <div class="mini-pillar synth-card">
                <span class="mp-kicker">02 // UNIFIED COMMAND</span>
                <strong>Identical Edge &amp; Cloud Core</strong>
                <p>One modern C++ operational engine and API running onboard and across fleet cloud.</p>
              </div>
              <div class="mini-pillar synth-card">
                <span class="mp-kicker">03 // CONTESTED RESILIENCE</span>
                <strong>Disconnected-First Sync</strong>
                <p>Full autonomous &amp; edge authority at 0 kbps with automatic bidirectional delta merge.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 1. THESIS -->
      <section id="thesis" data-section="1" class="section">
        <div class="container">
          <div class="section-head">
            <span class="sec-kicker">01 // THE LITTORAL THESIS</span>
            <h2>Why Legacy Maritime Systems Break Near Shore</h2>
            <p>
              Open-ocean waypoint followers and cloud-tethered dashboards fail the moment a vessel
              enters rocky archipelagos, commercial shipping lanes, and RF-shadowed fjords. We threw
              out bolted-together marine electronics to engineer perception, guidance, and
              command-and-control from a single blueprint.
            </p>
          </div>

          <div class="thesis-grid">
            <article class="thesis-card synth-card hud-corners">
              <span class="th-index">CHALLENGE 01</span>
              <h3>Charts Lie in the Littoral</h3>
              <p>
                Shifting shoals, glacial pinnacles, unlit moorings, and dense small-craft traffic
                cannot be navigated from static hydrographic charts alone.
              </p>
              <div class="th-answer">
                <span>SHIFT ARCHITECTURE</span>
                <b>Volumetric above- and below-water obstacle mapping in real time.</b>
              </div>
            </article>

            <article class="thesis-card synth-card hud-corners">
              <span class="th-index">CHALLENGE 02</span>
              <h3>Coastal Links Sever Without Warning</h3>
              <p>
                Steep headlands, sea-state multipath, and contested spectrum routinely drop shore
                bandwidth to zero right during high-consequence maneuvers.
              </p>
              <div class="th-answer">
                <span>SHIFT ARCHITECTURE</span>
                <b>Zero cloud dependency onboard, with versioned two-way reconciliation on reconnect.</b>
              </div>
            </article>

            <article class="thesis-card synth-card hud-corners">
              <span class="th-index">CHALLENGE 03</span>
              <h3>Stovepiped Sensors Lose the Contact</h3>
              <p>
                Separate vendor boxes for radar, sonar, transponders, and cameras force human
                watchstanders to manually correlate targets under extreme cognitive load.
              </p>
              <div class="th-answer">
                <span>SHIFT ARCHITECTURE</span>
                <b>Automatic dark-target isolation and sub-second gimballed optical cueing.</b>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- 2. AUTONOMOUS PERCEPTION & NAVIGATION TEASER -->
      <section id="perception" data-section="2" class="section">
        <div class="container">
          <div class="section-head">
            <span class="sec-kicker">02 // ONBOARD AUTONOMY &amp; PERCEPTION STACK</span>
            <h2>See Beneath, Across, and Beyond the Clutter</h2>
            <p>
              Our onboard autonomy stack fuses six complementary sensing and guidance layers into a
              deterministic, motion-compensated world model—detecting dark surface targets, mapping
              uncharted underwater hazards, and negotiating traffic autonomously.
            </p>
          </div>

          <SensorFusionMatrix />
        </div>
      </section>

      <!-- 3. UNIFIED EDGE-TO-CLOUD COMMAND & INTELLIGENCE TEASER -->
      <section id="command" data-section="3" class="section">
        <div class="container">
          <div class="section-head">
            <span class="sec-kicker">03 // MARITIME COMMAND &amp; INTELLIGENCE STACK</span>
            <h2>One Engine at the Edge and in the Cloud</h2>
            <p>
              We rebuilt maritime command, telemetry, media streaming, and multi-domain intelligence
              around a unified C++ core and single shared schema. Edge boxes and cloud watchfloors
              speak one native protocol—staying lethal and situationally aware across intermittent
              coastal links.
            </p>
          </div>

          <EdgeCloudArchitecture v-model="linkMode" />
        </div>
      </section>

      <!-- 4. PLATFORMS & OPERATIONAL MISSIONS -->
      <section id="missions" data-section="4" class="section">
        <div class="container">
          <div class="section-head">
            <span class="sec-kicker">04 // PLATFORMS &amp; MISSION PROFILES</span>
            <h2>Uncrewed Vessels Built Around the Intelligence Stack</h2>
            <p>
              Our uncrewed surface platforms are purpose-engineered for rough littoral sea states—yet
              their true unfair advantage lives inside the compute bay. Platform silhouettes and
              hull specifications remain restricted to briefed partners.
            </p>
          </div>

          <div class="stealth-hull-banner synth-card">
            <div class="sh-left">
              <span class="sh-tag">HARDWARE CLASSIFICATION // STEALTH</span>
              <h3>Software-Defined Uncrewed Littoral Fleet</h3>
              <p>
                Tightly coupled hull dynamics, masthead multi-sensor geometry, onboard edge compute,
                and redundant marine bus integration—eliminating the brittle integration seams
                between vessel and autonomy.
              </p>
            </div>
            <div class="sh-metrics">
              <div>
                <span>CONTROL AUTHORITY</span>
                <b>Autonomous · Supervised · Direct Helm</b>
              </div>
              <div>
                <span>PAYLOAD ARCHITECTURE</span>
                <b>Radar · 4D · Sonar · LiDAR · EO/IR · Gas · Acoustic</b>
              </div>
            </div>
          </div>

          <div class="missions-grid">
            <article v-for="m in missions" :key="m.code" class="mission-card synth-card">
              <div class="mc-top">
                <span class="mc-code">{{ m.code }}</span>
                <span class="mc-pill" :class="m.accent">{{ m.domain }}</span>
              </div>
              <h3>{{ m.title }}</h3>
              <p>{{ m.description }}</p>
              <div class="mc-tags">
                <span v-for="tag in m.capabilities" :key="tag">{{ tag }}</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- 5. TALENT & CONFIDENTIAL BRIEFING -->
      <section id="briefing" data-section="5" class="section briefing-section">
        <div class="container">
          <div class="section-head">
            <span class="sec-kicker">05 // INVESTORS · STRATEGIC PARTNERS · BUILDERS</span>
            <h2>Engage With Shift Coastal Technologies</h2>
            <p>
              We are selectively briefing institutional investors, defense and maritime operational
              partners, and exceptional systems engineers ready to define the next era of coastal
              autonomy.
            </p>
          </div>

          <BriefingTerminal />
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="foot-brand">
          <strong>SHIFT COASTAL TECHNOLOGIES</strong>
          <span>Autonomous Maritime Perception &amp; Edge-to-Cloud Coastal Intelligence</span>
        </div>
        <div class="foot-meta">
          <span>Pacific Northwest &amp; Canada</span>
          <span class="sep">·</span>
          <a href="mailto:info@shiftcoastal.com">info@shiftcoastal.com</a>
          <span class="sep">·</span>
          <span>© {{ currentYear }} Shift Coastal Technologies</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { defineAsyncComponent, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import SensorFusionMatrix from './components/SensorFusionMatrix.vue'
import EdgeCloudArchitecture from './components/EdgeCloudArchitecture.vue'
import BriefingTerminal from './components/BriefingTerminal.vue'

// Lazy-load the Three.js WebGL chunk asynchronously so first contentful paint is instant (<40 KB gzipped)
const CoastalScene = defineAsyncComponent(() => import('./components/CoastalScene.vue'))

const mountScene = ref(false)
const scrollProgress = ref(0)
const activeSection = ref(0)
const isScrolled = ref(false)
const linkMode = ref('nominal')

const telemetry = reactive({
  heading: '042',
  speedKnots: '18.4',
  depthMeters: 46
})

const currentYear = new Date().getFullYear()

const missions = [
  {
    code: 'PROFILE 01',
    domain: 'DOMAIN AWARENESS',
    accent: 'alert',
    title: 'Persistent Maritime Domain Awareness',
    description:
      'Continuous littoral surveillance pairing cooperative vessel traffic against marine and 4D radar spokes—isolating dark contacts and auto-cueing stabilized optics for positive visual ID.',
    capabilities: ['Radar + Transponder Pairing', 'Dark-Target Alerting', 'Auto-Cued EO/IR']
  },
  {
    code: 'PROFILE 02',
    domain: 'LITTORAL NAVIGATION',
    accent: 'emerald',
    title: 'Uncharted Littoral & Harbor Navigation',
    description:
      'Confident high-tempo transit through rocky archipelagos, narrow fjords, and unlit harbor basins using forward-looking sonar seabed plots, 3D LiDAR clustering, and COLREGs guidance.',
    capabilities: ['Forward-Looking Sonar', '3D LiDAR Obstacle Grid', 'COLREGs Negotiation']
  },
  {
    code: 'PROFILE 03',
    domain: 'CONTESTED LINKS',
    accent: 'steel',
    title: 'Disconnected & Contested-Link Operations',
    description:
      'Uninterrupted autonomous execution and local edge command inside RF shadows or denied spectrum, followed by automatic versioned bidirectional cloud merge when links recover.',
    capabilities: ['0 kbps Mission Continuity', 'Edge Auth & Recording', 'Versioned Delta Sync']
  },
  {
    code: 'PROFILE 04',
    domain: 'MULTI-DOMAIN ISR',
    accent: 'cyan',
    title: 'Multi-Domain Coastal Intelligence',
    description:
      'Synchronized collection and cataloging of underwater and surface acoustic signatures, atmospheric gas plumes, low-latency multi-camera streams, and versioned geospatial layers.',
    capabilities: ['Acoustic & Gas Collections', 'Low-Latency Video/Audio', 'Geospatial Layer Catalog']
  },
  {
    code: 'PROFILE 05',
    domain: 'RAPID RESPONSE',
    accent: 'cyan',
    title: 'Search & Rescue / Rapid Coastal Response',
    description:
      'All-weather surface search in sea states and visibility conditions unsafe for crewed small craft—combining pre-track radar blob detection, thermal/optical lock, and live watchfloor streaming.',
    capabilities: ['All-Weather Surface Sweep', 'Live Watchfloor Stream', 'Instant Waypoint Retasking']
  }
]

function onTelemetry(data) {
  telemetry.heading = data.heading
  telemetry.speedKnots = data.speedKnots
  telemetry.depthMeters = data.depthMeters
}

function handleScroll() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop || 0
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  scrollProgress.value = Math.min(1, Math.max(0, scrollTop / maxScroll))
  isScrolled.value = scrollTop > 28
}

let sectionObserver = null

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleScroll, { passive: true })

  // Defer WebGL bundle mount until after first paint so initial UI renders in <1 frame
  requestAnimationFrame(() => {
    mountScene.value = true
  })

  if ('IntersectionObserver' in window) {
    sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-section') || 0)
            activeSection.value = idx
          }
        }
      },
      { threshold: 0.35 }
    )
    document.querySelectorAll('[data-section]').forEach((el) => sectionObserver.observe(el))
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', handleScroll)
  sectionObserver?.disconnect()
})
</script>

<style scoped>
.site-shell {
  position: relative;
  min-height: 100vh;
}

.vignette-layer {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    radial-gradient(circle at 55% 38%, rgba(2, 8, 13, 0.16) 0%, rgba(2, 8, 13, 0.72) 88%),
    linear-gradient(180deg, rgba(2, 8, 13, 0.68) 0%, rgba(2, 8, 13, 0.3) 28%, rgba(2, 8, 13, 0.74) 100%);
}

/* Top Navigation */
.topbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 40;
  padding: 14px 24px;
  transition:
    background 0.22s ease,
    border-color 0.22s ease,
    backdrop-filter 0.22s ease;
  border-bottom: 1px solid transparent;
}

.topbar.scrolled {
  background: rgba(3, 14, 23, 0.84);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom-color: rgba(150, 230, 235, 0.18);
}

.topbar-inner {
  max-width: 1220px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
}

.brand-mark {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  filter: drop-shadow(0 0 8px rgba(88, 223, 255, 0.42));
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.brand-name {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 900;
  letter-spacing: 2.4px;
  color: var(--text);
}

.brand-name em {
  font-style: normal;
  color: var(--shift-cyan);
  text-shadow: 0 0 12px rgba(88, 223, 255, 0.48);
}

.brand-sub {
  font-family: var(--font-mono);
  font-size: 8.5px;
  letter-spacing: 3.1px;
  color: var(--muted);
  margin-top: 2px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 22px;
}

.nav-links a {
  font-family: var(--font-mono);
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: var(--text-soft);
  transition: color 0.16s ease;
}

.nav-links a:hover {
  color: var(--shift-cyan);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.live-telem {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border-radius: 999px;
  background: rgba(3, 16, 26, 0.8);
  border: 1px solid rgba(150, 230, 235, 0.22);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.7px;
  color: var(--shift-cyan);
  font-variant-numeric: tabular-nums;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--neon-emerald);
  box-shadow: 0 0 8px var(--neon-emerald);
  animation: pulseOp 1.8s ease-in-out infinite;
}

@keyframes pulseOp {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.35;
  }
}

.sep {
  color: rgba(150, 210, 220, 0.42);
}

.nav-cta {
  padding: 8px 15px;
  border-radius: 8px;
  background: rgba(88, 223, 255, 0.12);
  border: 1px solid rgba(88, 223, 255, 0.46);
  color: var(--shift-cyan);
  font-family: var(--font-display);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 1.3px;
  text-transform: uppercase;
  transition: all 0.18s ease;
}

.nav-cta:hover {
  background: var(--shift-cyan);
  color: var(--shift-ink);
  box-shadow: 0 0 18px rgba(88, 223, 255, 0.42);
}

/* Narrative Sections */
.narrative {
  position: relative;
  z-index: 5;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.section {
  padding: 104px 0;
  scroll-margin-top: 74px;
}

.hero-section {
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding-top: 122px;
  padding-bottom: 72px;
}

.hero-content {
  max-width: 1080px;
}

.stealth-pill {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 6px 13px;
  border-radius: 999px;
  background: rgba(4, 17, 28, 0.84);
  border: 1px solid rgba(88, 223, 255, 0.32);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 1.4px;
  color: var(--shift-cyan);
  margin-bottom: 22px;
}

.pill-pip {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--shift-cyan);
  box-shadow: 0 0 10px var(--shift-cyan);
}

.hero-title {
  margin: 0 0 20px;
  font-family: var(--font-display);
  font-size: clamp(32px, 5.2vw, 62px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  color: var(--text);
  text-shadow: 0 8px 34px rgba(0, 0, 0, 0.72);
}

.hero-title span {
  display: block;
  margin-top: 4px;
  background: linear-gradient(90deg, var(--shift-cyan-bright) 0%, var(--shift-cyan) 50%, var(--shift-sky) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 22px rgba(88, 223, 255, 0.24));
}

.hero-lead {
  margin: 0 0 30px;
  max-width: 760px;
  font-size: clamp(16px, 1.8vw, 19.5px);
  color: var(--text-soft);
  line-height: 1.62;
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.85);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 46px;
}

.cta-primary {
  display: inline-flex;
  align-items: center;
  padding: 14px 24px;
  border-radius: 10px;
  background: linear-gradient(90deg, var(--shift-cyan-bright), var(--shift-cyan), var(--shift-steel));
  color: var(--shift-ink);
  font-family: var(--font-display);
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  box-shadow:
    0 0 24px rgba(88, 223, 255, 0.3),
    0 0 24px rgba(23, 126, 184, 0.22);
  transition:
    transform 0.16s ease,
    filter 0.16s ease;
}

.cta-primary:hover {
  transform: translateY(-2px);
  filter: brightness(1.08);
}

.cta-ghost {
  display: inline-flex;
  align-items: center;
  padding: 14px 22px;
  border-radius: 10px;
  background: rgba(4, 17, 28, 0.78);
  border: 1px solid rgba(88, 223, 255, 0.36);
  color: var(--text);
  font-family: var(--font-display);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  backdrop-filter: blur(10px);
  transition:
    border-color 0.16s ease,
    background 0.16s ease;
}

.cta-ghost:hover {
  border-color: var(--shift-cyan);
  background: rgba(88, 223, 255, 0.12);
}

.hero-pillars {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.mini-pillar {
  padding: 18px 20px;
}

.mp-kicker {
  display: block;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 1.2px;
  color: var(--shift-cyan);
  margin-bottom: 6px;
}

.mini-pillar strong {
  display: block;
  font-family: var(--font-display);
  font-size: 14.5px;
  letter-spacing: 0.6px;
  margin-bottom: 6px;
}

.mini-pillar p {
  margin: 0;
  font-size: 13px;
  color: var(--text-soft);
  line-height: 1.48;
}

/* Section Headers */
.section-head {
  max-width: 780px;
  margin-bottom: 36px;
}

.sec-kicker {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 1.8px;
  color: var(--shift-cyan);
  margin-bottom: 8px;
}

.section-head h2 {
  margin: 0 0 12px;
  font-family: var(--font-display);
  font-size: clamp(24px, 3.3vw, 38px);
  font-weight: 800;
  letter-spacing: 1px;
  line-height: 1.18;
}

.section-head p {
  margin: 0;
  font-size: 16px;
  color: var(--text-soft);
  line-height: 1.62;
}

/* Thesis Grid */
.thesis-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.thesis-card {
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.th-index {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 1.3px;
  color: var(--shift-sky);
  margin-bottom: 8px;
}

.thesis-card h3 {
  margin: 0 0 10px;
  font-family: var(--font-display);
  font-size: 17px;
  letter-spacing: 0.6px;
}

.thesis-card > p {
  margin: 0 0 18px;
  font-size: 14px;
  color: var(--text-soft);
  line-height: 1.58;
}

.th-answer {
  margin-top: auto;
  padding: 12px 14px;
  border-radius: 9px;
  background: rgba(88, 223, 255, 0.06);
  border: 1px solid rgba(88, 223, 255, 0.22);
}

.th-answer span {
  display: block;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 1.2px;
  color: var(--shift-cyan);
  margin-bottom: 3px;
}

.th-answer b {
  font-size: 13px;
  color: var(--text);
  font-weight: 600;
  line-height: 1.4;
}

/* Stealth Hull Banner & Missions Grid */
.stealth-hull-banner {
  padding: 24px 26px;
  margin-bottom: 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  border-color: rgba(86, 175, 222, 0.36);
}

.sh-left {
  max-width: 650px;
}

.sh-tag {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 1.3px;
  padding: 3px 9px;
  border-radius: 5px;
  color: var(--text-ice);
  background: rgba(86, 175, 222, 0.16);
  border: 1px solid rgba(86, 175, 222, 0.42);
  margin-bottom: 8px;
}

.sh-left h3 {
  margin: 0 0 6px;
  font-family: var(--font-display);
  font-size: 19px;
  letter-spacing: 0.7px;
}

.sh-left p {
  margin: 0;
  font-size: 14px;
  color: var(--text-soft);
}

.sh-metrics {
  display: grid;
  gap: 12px;
  min-width: 280px;
}

.sh-metrics div {
  padding: 10px 14px;
  border-radius: 9px;
  background: rgba(2, 10, 17, 0.8);
  border: 1px solid rgba(150, 230, 235, 0.16);
}

.sh-metrics span {
  display: block;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 1.1px;
  color: var(--muted);
  margin-bottom: 3px;
}

.sh-metrics b {
  font-size: 12.5px;
  color: var(--shift-cyan);
}

.missions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}

.mission-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
  transition:
    transform 0.18s ease,
    border-color 0.18s ease;
}

.mission-card:hover {
  transform: translateY(-2px);
  border-color: rgba(88, 223, 255, 0.42);
}

.mc-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.mc-code {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--muted);
  letter-spacing: 1px;
}

.mc-pill {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.9px;
  padding: 3px 8px;
  border-radius: 999px;
  border: 1px solid rgba(88, 223, 255, 0.36);
  color: var(--shift-cyan);
  background: rgba(88, 223, 255, 0.08);
}

.mc-pill.alert {
  border-color: rgba(255, 93, 93, 0.45);
  color: var(--neon-alert);
  background: rgba(255, 93, 93, 0.1);
}

.mc-pill.emerald {
  border-color: rgba(62, 224, 138, 0.4);
  color: var(--neon-emerald);
  background: rgba(62, 224, 138, 0.08);
}

.mc-pill.steel {
  border-color: rgba(86, 175, 222, 0.45);
  color: var(--shift-sky);
  background: rgba(86, 175, 222, 0.12);
}

.mission-card h3 {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: 16.5px;
  letter-spacing: 0.5px;
}

.mission-card p {
  margin: 0 0 16px;
  font-size: 13.5px;
  color: var(--text-soft);
  line-height: 1.56;
}

.mc-tags {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mc-tags span {
  font-family: var(--font-mono);
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 5px;
  background: rgba(2, 11, 18, 0.88);
  border: 1px solid rgba(150, 230, 235, 0.15);
  color: var(--text-soft);
}

/* Footer */
.site-footer {
  position: relative;
  z-index: 5;
  padding: 28px 0 42px;
  border-top: 1px solid rgba(150, 230, 235, 0.15);
  background: rgba(2, 7, 12, 0.86);
  backdrop-filter: blur(10px);
}

.footer-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.foot-brand {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.foot-brand strong {
  font-family: var(--font-display);
  font-size: 12.5px;
  letter-spacing: 1.8px;
  color: var(--text);
}

.foot-brand span {
  font-size: 12px;
  color: var(--muted);
}

.foot-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.foot-meta a {
  color: var(--shift-cyan);
}

@media (max-width: 1024px) {
  .nav-links {
    display: none;
  }
  .hero-pillars,
  .thesis-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .topbar {
    padding: 12px 16px;
  }
  .live-telem .hide-sm {
    display: none;
  }
  .live-telem {
    display: none;
  }
  .section {
    padding: 76px 0;
  }
}
</style>
