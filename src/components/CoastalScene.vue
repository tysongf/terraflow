<template>
  <div
    ref="container"
    class="coastal-scene"
    :class="{ 'is-interactive': interactive }"
    aria-hidden="true"
  ></div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Water } from 'three/examples/jsm/objects/Water.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { generateArchipelagoGrid } from '../lib/archipelago.js'

const props = defineProps({
  scrollProgress: { type: Number, default: 0 },
  activeSection: { type: Number, default: 0 },
  interactive: { type: Boolean, default: false },
  showGrid: { type: Boolean, default: true },
  showWater: { type: Boolean, default: true },
  showSensors: { type: Boolean, default: true },
  linkMode: { type: String, default: 'nominal' }, // 'nominal' | 'contested' | 'resync'
  seed: { type: Number, default: 4917 }
})

const emit = defineEmits(['telemetry'])

const container = ref(null)

const TARGET_SIZE = 440
const WATER_EXTENT = 48000
const EXAGGERATION = 1.95

// Tactical Maritime Synth hypsometric ramp (submerged cobalt -> cyan shoreline -> violet ridges)
const STOPS = [
  { t: 0.0, c: 0x072664 }, // deep seabed trench
  { t: 0.15, c: 0x0066e6 }, // submerged shelf
  { t: 0.215, c: 0x00f0ff }, // zero-meter littoral shoreline contour (high-signal cyan)
  { t: 0.36, c: 0x1d7dfa }, // lower coastal bluffs
  { t: 0.58, c: 0x6f42ff }, // indigo slopes
  { t: 0.82, c: 0xa855f7 }, // ultraviolet fjord ridges
  { t: 1.0, c: 0x99f6ff } // crisp ice-cyan crests
]

// Cohesive, short-travel tactical camera arc across the 6 sections
// Stays in one consistent viewing hemisphere looking toward the horizon glow (no whip-pans)
const CAMERA_WAYPOINTS = [
  // 0: Hero — sweeping littoral approach
  { pos: [205, 116, 285], target: [-8, 12, -18] },
  // 1: Thesis — gentle elevation gain over the archipelago
  { pos: [228, 144, 264], target: [-3, 10, -12] },
  // 2: Autonomous Perception — subtle glide closer to the strait & shoal
  { pos: [172, 102, 222], target: [-11, 8, -15] },
  // 3: Edge-to-Cloud Intelligence — smooth lateral drift framing both relay ridges
  { pos: [124, 134, 248], target: [-4, 13, -17] },
  // 4: Missions & Proving Grounds — calm mid-altitude flank perspective
  { pos: [152, 112, 266], target: [-9, 11, -22] },
  // 5: Briefing / Contact — quiet night-watch settle toward the horizon
  { pos: [180, 98, 280], target: [-4, 14, -28] }
]

const camPosSpline = new THREE.CatmullRomCurve3(
  CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.pos)),
  false,
  'centripetal',
  0.5
)

const camTargetSpline = new THREE.CatmullRomCurve3(
  CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.target)),
  false,
  'centripetal',
  0.5
)

const cA = new THREE.Color()
const cB = new THREE.Color()
function colorAt(t, out) {
  t = Math.min(1, Math.max(0, t))
  for (let i = 1; i < STOPS.length; i++) {
    if (t <= STOPS[i].t) {
      const a = STOPS[i - 1]
      const b = STOPS[i]
      const f = (t - a.t) / (b.t - a.t)
      return out.copy(cA.setHex(a.c)).lerp(cB.setHex(b.c), f)
    }
  }
  return out.setHex(STOPS[STOPS.length - 1].c)
}

// Deep defense-tech twilight sky backdrop (no loud hot-pink sunset)
function makeTwilightBackdrop() {
  const c = document.createElement('canvas')
  c.width = 16
  c.height = 512
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0.0, '#020309')
  grad.addColorStop(0.38, '#050819')
  grad.addColorStop(0.62, '#0b1230')
  grad.addColorStop(0.79, '#161b48')
  grad.addColorStop(0.91, '#18325e')
  grad.addColorStop(0.97, '#0f4c75')
  grad.addColorStop(1.0, '#1e3a6d')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 16, 512)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// Restrained tactical horizon beacon / eclipse disc (subtle nod to synth horizon without hot pink)
function makeHorizonDiscTexture() {
  const s = 256
  const c = document.createElement('canvas')
  c.width = c.height = s
  const ctx = c.getContext('2d')
  const grad = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  grad.addColorStop(0.0, 'rgba(160, 244, 255, 0.36)')
  grad.addColorStop(0.35, 'rgba(0, 224, 255, 0.22)')
  grad.addColorStop(0.68, 'rgba(124, 58, 237, 0.14)')
  grad.addColorStop(1.0, 'rgba(124, 58, 237, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2)
  ctx.fill()

  // Ultra-fine tactical elevation scan bands across lower half
  ctx.globalCompositeOperation = 'destination-out'
  const bands = [
    [152, 3],
    [166, 4],
    [182, 5],
    [200, 7],
    [220, 10],
    [243, 14]
  ]
  for (const [y, h] of bands) ctx.fillRect(0, y, s, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// Procedural tiling water normal map (zero external PNG assets)
function generateWaterNormals(size = 256) {
  const N = size
  const h = new Float32Array(N * N)
  const waves = [
    { fx: 2, fy: 1, a: 1.0, p: 0.0 },
    { fx: 1, fy: 3, a: 0.6, p: 1.7 },
    { fx: 4, fy: 2, a: 0.35, p: 3.1 },
    { fx: 3, fy: 5, a: 0.22, p: 0.5 },
    { fx: 6, fy: 4, a: 0.15, p: 2.2 }
  ]
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = (x / N) * Math.PI * 2
      const v = (y / N) * Math.PI * 2
      let s = 0
      for (const w of waves) s += w.a * Math.sin(w.fx * u + w.p) * Math.sin(w.fy * v + w.p * 0.5)
      h[y * N + x] = s
    }
  }
  const data = new Uint8Array(N * N * 4)
  const idx = (x, y) => ((y + N) % N) * N + ((x + N) % N)
  const strength = 1.85
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = (h[idx(x + 1, y)] - h[idx(x - 1, y)]) * strength
      const dy = (h[idx(x, y + 1)] - h[idx(x, y - 1)]) * strength
      let nx = -dx
      let ny = -dy
      let nz = 1
      const len = Math.hypot(nx, ny, nz)
      nx /= len
      ny /= len
      nz /= len
      const o = (y * N + x) * 4
      data[o] = (nx * 0.5 + 0.5) * 255
      data[o + 1] = (ny * 0.5 + 0.5) * 255
      data[o + 2] = (nz * 0.5 + 0.5) * 255
      data[o + 3] = 255
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

const g = {
  renderer: null,
  composer: null,
  bloom: null,
  scene: null,
  camera: null,
  controls: null,
  water: null,
  bgTex: null,
  horizonSprite: null,
  terrain: null,
  grid: null,
  overlayGroup: null,
  vesselGroup: null,
  radarSweep: null,
  sonarCone: null,
  hazardPing: null,
  darkContact: null,
  opticalCueLine: null,
  aisContact: null,
  syncArcs: [],
  wakeLine: null,
  wakePoints: [],
  patrolCurve: null,
  gridData: null,
  scale: 1,
  planeWidth: TARGET_SIZE,
  planeDepth: TARGET_SIZE,
  camCurrentPos: new THREE.Vector3(205, 116, 285),
  camCurrentTarget: new THREE.Vector3(-8, 12, -18),
  camGoalPos: new THREE.Vector3(205, 116, 285),
  camGoalTarget: new THREE.Vector3(-8, 12, -18),
  smoothScroll: 0,
  scrollVelocity: 0,
  clockTime: 0,
  telemetryTimer: 0,
  paused: false,
  raf: 0,
  last: 0,
  ro: null
}

function normToWorld(xn, zn, yMeters = 0) {
  return new THREE.Vector3(
    xn * (g.planeWidth * 0.5),
    yMeters * g.scale * EXAGGERATION,
    zn * (g.planeDepth * 0.5)
  )
}

function sampleHeightAtNorm(xn, zn) {
  if (!g.gridData) return 0
  const { heights, width, height } = g.gridData
  const fx = Math.min(width - 1, Math.max(0, ((xn + 1) * 0.5) * (width - 1)))
  const fz = Math.min(height - 1, Math.max(0, ((zn + 1) * 0.5) * (height - 1)))
  const ix = Math.round(fx)
  const iz = Math.round(fz)
  return heights[iz * width + ix]
}

function disposeOverlays() {
  if (!g.overlayGroup) return
  g.overlayGroup.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose()
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
      else obj.material.dispose()
    }
  })
  g.scene.remove(g.overlayGroup)
  g.overlayGroup = null
  g.syncArcs = []
}

function buildTacticalOverlays() {
  disposeOverlays()
  const group = new THREE.Group()
  group.visible = props.showSensors

  // 1. Patrol spline for the autonomous surface vessel
  const pts = g.gridData.patrolWaypoints.map((p) => normToWorld(p.xn, p.zn, 0.7))
  g.patrolCurve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5)

  // 2. Autonomous Surface Vessel marker (sleek stealth chevron + sensor rings)
  const vesselGroup = new THREE.Group()
  const hullShape = new THREE.BufferGeometry()
  const hullVerts = new Float32Array([
    0, 0.6, 5.2, // bow
    -2.2, 0.3, -3.4, // port stern
    0, 0.4, -1.8, // transom notch
    0, 0.6, 5.2,
    0, 0.4, -1.8,
    2.2, 0.3, -3.4 // starboard stern
  ])
  hullShape.setAttribute('position', new THREE.BufferAttribute(hullVerts, 3))
  hullShape.computeVertexNormals()
  const hullMesh = new THREE.Mesh(
    hullShape,
    new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    })
  )
  vesselGroup.add(hullMesh)

  // Radar range rings around ownship
  for (const radius of [18, 36]) {
    const ringGeo = new THREE.RingGeometry(radius - 0.32, radius, 64)
    ringGeo.rotateX(-Math.PI / 2)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: radius === 18 ? 0.32 : 0.16,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
    vesselGroup.add(new THREE.Mesh(ringGeo, ringMat))
  }

  // Rotating radar sweep sector
  const sweepGeo = new THREE.CircleGeometry(36, 28, 0, Math.PI * 0.28)
  sweepGeo.rotateX(-Math.PI / 2)
  const sweepMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const radarSweep = new THREE.Mesh(sweepGeo, sweepMat)
  radarSweep.position.y = 0.25
  vesselGroup.add(radarSweep)
  g.radarSweep = radarSweep

  // Forward-looking sonar cone ahead of bow (+Z in local vessel space)
  const sonarGeo = new THREE.CircleGeometry(24, 24, Math.PI * 0.34, Math.PI * 0.32)
  sonarGeo.rotateX(-Math.PI / 2)
  const sonarMat = new THREE.MeshBasicMaterial({
    color: 0x10f5a0,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const sonarCone = new THREE.Mesh(sonarGeo, sonarMat)
  sonarCone.position.y = 0.2
  vesselGroup.add(sonarCone)
  g.sonarCone = sonarCone

  group.add(vesselGroup)
  g.vesselGroup = vesselGroup

  // Fading neon wake trail
  const wakeMax = 38
  g.wakePoints = Array.from({ length: wakeMax }, () => pts[0].clone())
  const wakeGeo = new THREE.BufferGeometry().setFromPoints(g.wakePoints)
  const wakeMat = new THREE.LineBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending
  })
  const wakeLine = new THREE.Line(wakeGeo, wakeMat)
  group.add(wakeLine)
  g.wakeLine = wakeLine

  // 3. Submerged uncharted hazard sonar ping ring
  const hz = g.gridData.markers.submergedHazard
  const hzPos = normToWorld(hz.xn, hz.zn, 0.35)
  const hzGeo = new THREE.RingGeometry(3.2, 4.2, 32)
  hzGeo.rotateX(-Math.PI / 2)
  const hzMat = new THREE.MeshBasicMaterial({
    color: 0xffe066,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const hazardPing = new THREE.Mesh(hzGeo, hzMat)
  hazardPing.position.copy(hzPos)
  group.add(hazardPing)
  g.hazardPing = hazardPing

  // 4. Cooperative AIS-paired vessel contact (emerald/cyan diamond)
  const aisGeo = new THREE.RingGeometry(2.0, 2.8, 4)
  aisGeo.rotateX(-Math.PI / 2)
  const aisMesh = new THREE.Mesh(
    aisGeo,
    new THREE.MeshBasicMaterial({
      color: 0x10f5a0,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    })
  )
  group.add(aisMesh)
  g.aisContact = aisMesh

  // 5. Unidentified "Dark Contact" (radar-only, non-AIS) in signature alert magenta + auto-cued optical lock line
  const darkGeo = new THREE.RingGeometry(2.4, 3.3, 4)
  darkGeo.rotateX(-Math.PI / 2)
  const darkMesh = new THREE.Mesh(
    darkGeo,
    new THREE.MeshBasicMaterial({
      color: 0xff2e97,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    })
  )
  group.add(darkMesh)
  g.darkContact = darkMesh

  const cueGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(),
    new THREE.Vector3()
  ])
  const cueMat = new THREE.LineBasicMaterial({
    color: 0xff2e97,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending
  })
  const cueLine = new THREE.Line(cueGeo, cueMat)
  group.add(cueLine)
  g.opticalCueLine = cueLine

  // 6. Coastal edge-to-cloud relay beacons & elevated data-sync arcs
  for (const relay of g.gridData.markers.edgeRelays) {
    const hMeters = Math.max(12, sampleHeightAtNorm(relay.xn, relay.zn))
    const rPos = normToWorld(relay.xn, relay.zn, hMeters + 4)

    // Vertical beacon spire
    const spireGeo = new THREE.BufferGeometry().setFromPoints([
      normToWorld(relay.xn, relay.zn, hMeters),
      rPos
    ])
    group.add(
      new THREE.Line(
        spireGeo,
        new THREE.LineBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.85 })
      )
    )

    // Beacon halo
    const nodeGeo = new THREE.RingGeometry(2.0, 2.9, 6)
    nodeGeo.rotateX(-Math.PI / 2)
    const nodeMesh = new THREE.Mesh(
      nodeGeo,
      new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      })
    )
    nodeMesh.position.copy(rPos)
    group.add(nodeMesh)

    // Dynamic sync arc between moving vessel and coastal edge/cloud relay
    const arcPts = Array.from({ length: 24 }, () => rPos.clone())
    const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts)
    const arcMat = new THREE.LineBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending
    })
    const arcLine = new THREE.Line(arcGeo, arcMat)
    group.add(arcLine)
    g.syncArcs.push({ line: arcLine, anchor: rPos })
  }

  g.scene.add(group)
  g.overlayGroup = group
}

function disposeTerrain() {
  if (g.terrain) {
    g.scene.remove(g.terrain)
    g.terrain.material.dispose()
  }
  if (g.grid) {
    g.scene.remove(g.grid)
    g.grid.material.dispose()
  }
  if (g.terrain) g.terrain.geometry.dispose()
  g.terrain = null
  g.grid = null
}

function buildArchipelago(seedValue) {
  disposeTerrain()
  const grid = generateArchipelagoGrid({ seed: seedValue, segments: 184 })
  g.gridData = grid

  const { heights, width: gw, height: gh, min, max, widthMeters, heightMeters } = grid
  const scale = TARGET_SIZE / Math.max(widthMeters, heightMeters)
  g.scale = scale
  g.planeWidth = widthMeters * scale
  g.planeDepth = heightMeters * scale

  const geo = new THREE.PlaneGeometry(g.planeWidth, g.planeDepth, gw - 1, gh - 1)
  const pos = geo.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const col = new THREE.Color()

  // Map 0 m shoreline consistently near t = 0.215 so the cyan littoral contour always aligns with water
  for (let v = 0; v < pos.count; v++) {
    const hMeters = heights[v]
    pos.setZ(v, hMeters * scale)
    let t
    if (hMeters <= 0) {
      t = 0.215 * (1 - Math.min(1, Math.abs(hMeters) / Math.max(1, Math.abs(min))))
    } else {
      t = 0.215 + 0.785 * Math.min(1, hMeters / Math.max(1, max))
    }
    colorAt(t, col)
    colors[v * 3] = col.r
    colors[v * 3 + 1] = col.g
    colors[v * 3 + 2] = col.b
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.rotateX(-Math.PI / 2)
  geo.computeVertexNormals()

  // Dark metallic-slate terrain silhouette catching cyan & violet rim light
  const fillMat = new THREE.MeshStandardMaterial({
    color: 0x060919,
    roughness: 0.58,
    metalness: 0.28,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  })
  const fill = new THREE.Mesh(geo, fillMat)
  fill.scale.y = EXAGGERATION
  g.scene.add(fill)
  g.terrain = fill

  // Glowing additive hypsometric wireframe grid
  const gridMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    wireframe: true,
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const gridMesh = new THREE.Mesh(geo, gridMat)
  gridMesh.scale.y = EXAGGERATION
  gridMesh.visible = props.showGrid
  g.scene.add(gridMesh)
  g.grid = gridMesh

  if (g.water) g.water.position.y = 0
  buildTacticalOverlays()
}

function sampleCameraSpline(u) {
  const clamped = Math.min(1, Math.max(0, u))
  camPosSpline.getPoint(clamped, g.camGoalPos)
  camTargetSpline.getPoint(clamped, g.camGoalTarget)
}

function init() {
  const el = container.value
  if (!el) return
  const w = el.clientWidth || window.innerWidth
  const h = el.clientHeight || window.innerHeight

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  } catch {
    // Graceful fallback to CSS tactical synth backdrop if WebGL is disabled
    return
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.setSize(w, h)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.94
  el.appendChild(renderer.domElement)
  g.renderer = renderer

  const scene = new THREE.Scene()
  g.bgTex = makeTwilightBackdrop()
  scene.background = g.bgTex
  scene.fog = new THREE.FogExp2(0x060a1c, 0.00042)
  g.scene = scene

  const camera = new THREE.PerspectiveCamera(52, w / h, 0.5, 60000)
  camera.position.copy(g.camCurrentPos)
  g.camera = camera

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.07
  controls.minDistance = 45
  controls.maxDistance = 1200
  controls.maxPolarAngle = Math.PI * 0.485
  controls.target.copy(g.camCurrentTarget)
  controls.enabled = props.interactive
  g.controls = controls

  const sunDir = new THREE.Vector3(0.22, 0.09, -1).normalize()

  // Understated tactical horizon glow disc
  const horizonMat = new THREE.SpriteMaterial({
    map: makeHorizonDiscTexture(),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const horizonSprite = new THREE.Sprite(horizonMat)
  horizonSprite.scale.set(2200, 2200, 1)
  horizonSprite.position.copy(sunDir).multiplyScalar(7200)
  scene.add(horizonSprite)
  g.horizonSprite = horizonSprite

  // Reflective dark ocean water with electric cyan-indigo highlights
  const water = new Water(new THREE.PlaneGeometry(WATER_EXTENT, WATER_EXTENT), {
    textureWidth: 512,
    textureHeight: 512,
    waterNormals: generateWaterNormals(256),
    sunDirection: sunDir.clone(),
    sunColor: 0x00d8ff,
    waterColor: 0x030b1c,
    distortionScale: 3.1,
    fog: true
  })
  water.rotation.x = -Math.PI / 2
  water.position.y = 0
  water.visible = props.showWater
  scene.add(water)
  g.water = water

  // Tactical rim lighting: electric cyan primary + deep ultraviolet counter-rim
  const cyanKey = new THREE.DirectionalLight(0x00f0ff, 2.0)
  cyanKey.position.set(-680, 440, -480)
  scene.add(cyanKey)

  const violetRim = new THREE.DirectionalLight(0x8b5cf6, 1.85)
  violetRim.position.set(760, 480, 400)
  scene.add(violetRim)

  scene.add(new THREE.AmbientLight(0x141e46, 0.85))

  // Subtle bloom for crisp neon grid & sensor vectors
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(Math.floor(w * 0.65), Math.floor(h * 0.65)),
    0.46,
    0.45,
    0.22
  )
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  g.composer = composer
  g.bloom = bloom

  buildArchipelago(props.seed)
  g.smoothScroll = Math.min(1, Math.max(0, props.scrollProgress))
  sampleCameraSpline(g.smoothScroll)
  g.camCurrentPos.copy(g.camGoalPos)
  g.camCurrentTarget.copy(g.camGoalTarget)
  camera.position.copy(g.camCurrentPos)
  camera.lookAt(g.camCurrentTarget)

  g.last = performance.now()
  g.ro = new ResizeObserver(onResize)
  g.ro.observe(el)
  document.addEventListener('visibilitychange', onVisibilityChange)

  animate()
}

function onVisibilityChange() {
  g.paused = document.hidden
  if (!g.paused) {
    g.last = performance.now()
  }
}

function onResize() {
  const el = container.value
  if (!el || !g.renderer) return
  const w = el.clientWidth || window.innerWidth
  const h = el.clientHeight || window.innerHeight
  g.renderer.setSize(w, h)
  g.composer.setSize(w, h)
  g.camera.aspect = w / h
  g.camera.updateProjectionMatrix()
}

const tmpPos = new THREE.Vector3()
const tmpAhead = new THREE.Vector3()
const tmpMid = new THREE.Vector3()

function updateTacticalOverlays(delta) {
  if (!g.overlayGroup || !g.patrolCurve) return

  g.clockTime += delta
  const t = (g.clockTime * 0.018) % 1
  const tAhead = (t + 0.008) % 1

  g.patrolCurve.getPointAt(t, tmpPos)
  g.patrolCurve.getPointAt(tAhead, tmpAhead)

  // Move & orient autonomous ownship along channel spline
  g.vesselGroup.position.copy(tmpPos)
  g.vesselGroup.lookAt(tmpAhead.x, tmpPos.y, tmpAhead.z)
  g.radarSweep.rotation.y -= delta * 2.2

  // Shift wake ribbon points smoothly
  g.wakePoints.pop()
  g.wakePoints.unshift(tmpPos.clone().setY(0.22))
  g.wakeLine.geometry.setFromPoints(g.wakePoints)

  // Pulse submerged hazard sonar detection ring
  if (g.hazardPing) {
    const pulse = 0.85 + 0.32 * Math.sin(g.clockTime * 3.4)
    g.hazardPing.scale.set(pulse, pulse, 1)
  }

  // Move cooperative AIS vessel along outer transit lane
  if (g.aisContact) {
    const m = g.gridData.markers
    const laneT = (g.clockTime * 0.025) % 1
    const ax = m.aisLaneStart.xn + (m.aisLaneEnd.xn - m.aisLaneStart.xn) * laneT
    const az = m.aisLaneStart.zn + (m.aisLaneEnd.zn - m.aisLaneStart.zn) * laneT
    g.aisContact.position.copy(normToWorld(ax, az, 0.5))
    g.aisContact.rotation.y = g.clockTime * 0.6
  }

  // Move non-AIS "Dark Contact" & update auto-cued optical lock line
  if (g.darkContact && g.opticalCueLine) {
    const dc = g.gridData.markers.darkContactLoop
    const ang = g.clockTime * 0.35
    const dx = dc.xn + Math.cos(ang) * dc.rx
    const dz = dc.zn + Math.sin(ang) * dc.rz
    const dWorld = normToWorld(dx, dz, 0.55)
    g.darkContact.position.copy(dWorld)
    g.darkContact.scale.setScalar(0.92 + 0.16 * Math.sin(g.clockTime * 5.0))

    const dist = tmpPos.distanceTo(dWorld)
    const cued = dist < 175
    g.opticalCueLine.visible = cued
    if (cued) {
      g.opticalCueLine.geometry.setFromPoints([
        tmpPos.clone().setY(1.2),
        dWorld.clone().setY(0.8)
      ])
    }
  }

  // Update parabolic edge-to-cloud sync arcs based on linkMode
  const isContested = props.linkMode === 'contested'
  const isResync = props.linkMode === 'resync'
  for (let idx = 0; idx < g.syncArcs.length; idx++) {
    const { line, anchor } = g.syncArcs[idx]
    line.visible = !isContested || idx === 0
    const mat = line.material
    if (isContested) {
      mat.color.setHex(0xffe066)
      mat.opacity = 0.12 + 0.08 * Math.sin(g.clockTime * 7.0)
    } else if (isResync) {
      mat.color.setHex(0x00f0ff)
      mat.opacity = 0.58 + 0.2 * Math.sin(g.clockTime * 6.0)
    } else {
      mat.color.setHex(0xa855f7)
      mat.opacity = 0.3
    }

    const arcPositions = line.geometry.attributes.position
    const count = arcPositions.count
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1)
      tmpMid.lerpVectors(tmpPos, anchor, u)
      tmpMid.y += Math.sin(u * Math.PI) * 28
      arcPositions.setXYZ(i, tmpMid.x, tmpMid.y, tmpMid.z)
    }
    arcPositions.needsUpdate = true
  }

  // Emit lightweight HUD telemetry snapshot ~4x/sec
  g.telemetryTimer += delta
  if (g.telemetryTimer > 0.25) {
    g.telemetryTimer = 0
    const headingRad = Math.atan2(tmpAhead.x - tmpPos.x, -(tmpAhead.z - tmpPos.z))
    const headingDeg = Math.round(((headingRad * 180) / Math.PI + 360) % 360)
    const keelDepth = Math.abs(
      Math.min(-3, Math.round(sampleHeightAtNorm(tmpPos.x / (g.planeWidth * 0.5), tmpPos.z / (g.planeDepth * 0.5))))
    )
    emit('telemetry', {
      heading: String(headingDeg).padStart(3, '0'),
      speedKnots: (18.4 + Math.sin(g.clockTime * 0.7) * 1.3).toFixed(1),
      depthMeters: keelDepth
    })
  }
}

function animate() {
  g.raf = requestAnimationFrame(animate)
  if (g.paused) return

  const now = performance.now()
  const delta = Math.min(0.05, (now - g.last) / 1000)
  g.last = now

  if (g.water && props.showWater) {
    g.water.material.uniforms['time'].value += delta * 0.75
  }

  updateTacticalOverlays(delta)

  if (props.interactive) {
    g.controls.update()
  } else {
    // Stage 1: Critically-damped spring on scroll progress (absorbs wheel ticks & anchor jumps)
    const omega = 3.2
    const targetScroll = Math.min(1, Math.max(0, props.scrollProgress))
    const accel = (targetScroll - g.smoothScroll) * (omega * omega) - 2 * omega * g.scrollVelocity
    g.scrollVelocity += accel * delta
    // Cap peak scroll-chase velocity so even full-page nav jumps glide calmly
    g.scrollVelocity = Math.max(-0.55, Math.min(0.55, g.scrollVelocity))
    g.smoothScroll = Math.min(1, Math.max(0, g.smoothScroll + g.scrollVelocity * delta))

    sampleCameraSpline(g.smoothScroll)

    // Stage 2: Gentle exponential camera settle + zero-offset subtle ambient breathe
    const damp = 1 - Math.exp(-delta * 2.1)
    const swayX = Math.sin(g.clockTime * 0.13) * 3.0
    const swayZ = Math.sin(g.clockTime * 0.09) * 2.6

    g.camCurrentPos.x += (g.camGoalPos.x + swayX - g.camCurrentPos.x) * damp
    g.camCurrentPos.y += (g.camGoalPos.y - g.camCurrentPos.y) * damp
    g.camCurrentPos.z += (g.camGoalPos.z + swayZ - g.camCurrentPos.z) * damp
    g.camCurrentTarget.lerp(g.camGoalTarget, damp)

    g.camera.position.copy(g.camCurrentPos)
    g.camera.lookAt(g.camCurrentTarget)
  }

  g.composer.render()
}

watch(
  () => props.interactive,
  (on) => {
    if (!g.controls) return
    g.controls.enabled = on
    if (on) {
      g.controls.target.copy(g.camCurrentTarget)
      g.controls.update()
    } else {
      g.camCurrentPos.copy(g.camera.position)
      g.camCurrentTarget.copy(g.controls.target)
      g.scrollVelocity = 0
      g.smoothScroll = Math.min(1, Math.max(0, props.scrollProgress))
      sampleCameraSpline(g.smoothScroll)
    }
  }
)

watch(
  () => props.showGrid,
  (v) => {
    if (g.grid) g.grid.visible = v
  }
)

watch(
  () => props.showWater,
  (v) => {
    if (g.water) g.water.visible = v
  }
)

watch(
  () => props.showSensors,
  (v) => {
    if (g.overlayGroup) g.overlayGroup.visible = v
  }
)

watch(
  () => props.seed,
  (s) => {
    if (g.scene) buildArchipelago(s)
  }
)

onMounted(init)

onBeforeUnmount(() => {
  cancelAnimationFrame(g.raf)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  g.ro?.disconnect()
  disposeOverlays()
  disposeTerrain()
  g.water?.geometry.dispose()
  g.water?.material.dispose()
  g.horizonSprite?.material.map?.dispose()
  g.horizonSprite?.material.dispose()
  g.bgTex?.dispose()
  g.composer?.dispose?.()
  g.renderer?.dispose()
  if (g.renderer?.domElement?.parentNode) {
    g.renderer.domElement.parentNode.removeChild(g.renderer.domElement)
  }
})
</script>

<style scoped>
.coastal-scene {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}

.coastal-scene.is-interactive {
  pointer-events: auto;
  cursor: grab;
}

.coastal-scene.is-interactive:active {
  cursor: grabbing;
}

.coastal-scene :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
}
</style>
