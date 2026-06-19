<template>
  <div ref="container" class="viewer"></div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Water } from 'three/examples/jsm/objects/Water.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const container = ref(null)

// Plain (non-reactive) holder for three.js objects.
const g = {
  renderer: null,
  composer: null,
  bloom: null,
  scene: null,
  camera: null,
  controls: null,
  water: null,
  sun: new THREE.Vector3(),
  sunSprite: null,
  bgTex: null,
  terrain: null, // dark solid fill
  grid: null, // glowing neon wireframe
  scale: 1, // world units per meter
  exaggeration: 2,
  gridVisible: true,
  raf: 0,
  last: 0,
  ro: null
}

const TARGET_SIZE = 400 // world units for the terrain's longer horizontal edge
const WATER_EXTENT = 60000

// --- Neon hypsometric ramp (low → high) -------------------------------------
const STOPS = [
  { t: 0.0, c: 0x00eaff }, // cyan
  { t: 0.28, c: 0x2b7bff }, // blue
  { t: 0.52, c: 0x8a3ffb }, // purple
  { t: 0.74, c: 0xff2e97 }, // magenta
  { t: 0.9, c: 0xff7eb6 }, // pink
  { t: 1.0, c: 0xffe066 } // hot yellow peaks
]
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

// --- Synthwave sunset gradient backdrop -------------------------------------
function makeGradientTexture() {
  const c = document.createElement('canvas')
  c.width = 16
  c.height = 512
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0.0, '#050018')
  grad.addColorStop(0.42, '#1b0540')
  grad.addColorStop(0.6, '#5a1066')
  grad.addColorStop(0.72, '#b81e74')
  grad.addColorStop(0.82, '#ff4d6d')
  grad.addColorStop(0.9, '#ff8c42')
  grad.addColorStop(1.0, '#ffd166')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 16, 512)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// --- Retro striped sun sprite -----------------------------------------------
function makeSunTexture() {
  const s = 256
  const c = document.createElement('canvas')
  c.width = c.height = s
  const ctx = c.getContext('2d')
  const grad = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  grad.addColorStop(0.0, 'rgba(255,247,204,1)')
  grad.addColorStop(0.32, 'rgba(255,224,102,1)')
  grad.addColorStop(0.58, 'rgba(255,94,156,1)')
  grad.addColorStop(0.82, 'rgba(255,46,151,0.85)')
  grad.addColorStop(1.0, 'rgba(255,46,151,0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2)
  ctx.fill()
  // carve the iconic horizontal bands across the lower half
  ctx.globalCompositeOperation = 'destination-out'
  const bands = [
    [150, 4],
    [161, 5],
    [174, 6],
    [189, 8],
    [207, 10],
    [228, 13],
    [252, 18]
  ]
  for (const [y, h] of bands) ctx.fillRect(0, y, s, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// --- Procedural tiling water-normal map -------------------------------------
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
  const strength = 2.0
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

function init() {
  const el = container.value
  const w = el.clientWidth
  const h = el.clientHeight

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(w, h)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95
  el.appendChild(renderer.domElement)
  g.renderer = renderer

  const scene = new THREE.Scene()
  g.bgTex = makeGradientTexture()
  scene.background = g.bgTex
  scene.fog = new THREE.FogExp2(0x240a44, 0.00026)
  g.scene = scene

  const camera = new THREE.PerspectiveCamera(55, w / h, 0.5, 80000)
  camera.position.set(320, 260, 420)
  g.camera = camera

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.minDistance = 30
  controls.maxDistance = 9000
  controls.maxPolarAngle = Math.PI * 0.495 // stay above the horizon
  controls.target.set(0, 20, 0)
  g.controls = controls

  // --- Sun direction (drives the retro sun + water highlight) ---
  g.sun.set(0.28, 0.12, -1).normalize()

  // Retro striped sun on the horizon.
  const sunMat = new THREE.SpriteMaterial({
    map: makeSunTexture(),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const sunSprite = new THREE.Sprite(sunMat)
  sunSprite.scale.set(2600, 2600, 1)
  sunSprite.position.copy(g.sun).multiplyScalar(7000)
  scene.add(sunSprite)
  g.sunSprite = sunSprite

  // --- Reflective neon water ---
  const water = new Water(new THREE.PlaneGeometry(WATER_EXTENT, WATER_EXTENT), {
    textureWidth: 512,
    textureHeight: 512,
    waterNormals: generateWaterNormals(256),
    sunDirection: g.sun.clone(),
    sunColor: 0xff2e97,
    waterColor: 0x12043a,
    distortionScale: 4.0,
    fog: true
  })
  water.rotation.x = -Math.PI / 2
  water.position.y = 0
  scene.add(water)
  g.water = water

  // --- Neon rim lighting (magenta key, cyan fill) ---
  const key = new THREE.DirectionalLight(0xff2e97, 2.2)
  key.position.set(800, 520, 420)
  scene.add(key)
  const fill = new THREE.DirectionalLight(0x00f0ff, 1.7)
  fill.position.set(-720, 340, -520)
  scene.add(fill)
  scene.add(new THREE.AmbientLight(0x2a1450, 0.7))

  // --- Post-processing: bloom for the neon glow ---
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.55, 0.5, 0.18)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  g.composer = composer
  g.bloom = bloom

  g.last = performance.now()
  g.ro = new ResizeObserver(onResize)
  g.ro.observe(el)

  animate()
}

function onResize() {
  const el = container.value
  if (!el || !g.renderer) return
  const w = el.clientWidth
  const h = el.clientHeight
  g.renderer.setSize(w, h)
  g.composer.setSize(w, h)
  g.camera.aspect = w / h
  g.camera.updateProjectionMatrix()
}

function animate() {
  g.raf = requestAnimationFrame(animate)
  const now = performance.now()
  const delta = (now - g.last) / 1000
  g.last = now
  if (g.water) g.water.material.uniforms['time'].value += delta
  g.controls.update()
  g.composer.render()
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
  // geometry is shared between fill + grid; dispose once
  if (g.terrain) g.terrain.geometry.dispose()
  g.terrain = null
  g.grid = null
}

/** Build the terrain (dark fill + neon grid) from an elevation grid. */
function buildTerrain(grid, exaggeration, waterLevelMeters) {
  disposeTerrain()

  const { heights, width: gw, height: gh, min, max, widthMeters, heightMeters } = grid
  const scale = TARGET_SIZE / Math.max(widthMeters, heightMeters)
  g.scale = scale
  g.exaggeration = exaggeration

  const planeWidth = widthMeters * scale
  const planeDepth = heightMeters * scale

  const geo = new THREE.PlaneGeometry(planeWidth, planeDepth, gw - 1, gh - 1)
  const pos = geo.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const range = max - min || 1
  const col = new THREE.Color()

  for (let v = 0; v < pos.count; v++) {
    const hMeters = heights[v]
    pos.setZ(v, hMeters * scale) // displaced before the plane is laid flat
    colorAt((hMeters - min) / range, col)
    colors[v * 3] = col.r
    colors[v * 3 + 1] = col.g
    colors[v * 3 + 2] = col.b
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.rotateX(-Math.PI / 2) // lay flat: +Z displacement becomes +Y up
  geo.computeVertexNormals()

  // Dark solid fill — reads the silhouette and catches neon rim light.
  const fillMat = new THREE.MeshStandardMaterial({
    color: 0x0b0820,
    roughness: 0.55,
    metalness: 0.25,
    flatShading: false,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  })
  const fill = new THREE.Mesh(geo, fillMat)
  fill.scale.y = exaggeration
  g.scene.add(fill)
  g.terrain = fill

  // Glowing neon wireframe grid (vertex-coloured, additive → blooms).
  const gridMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    wireframe: true,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const gridMesh = new THREE.Mesh(geo, gridMat)
  gridMesh.scale.y = exaggeration
  gridMesh.visible = g.gridVisible
  g.scene.add(gridMesh)
  g.grid = gridMesh

  setWaterLevel(waterLevelMeters)
  frameCamera(planeWidth, planeDepth, min, max)
}

function frameCamera(planeWidth, planeDepth, min, max) {
  const size = Math.max(planeWidth, planeDepth)
  const midY = (((min + max) / 2) * g.scale) * g.exaggeration
  g.controls.target.set(0, Math.max(midY, 0), 0)
  g.camera.position.set(size * 0.7, size * 0.55 + 80, size * 0.9)
  g.controls.update()
}

function setWaterLevel(meters) {
  if (g.water) g.water.position.y = meters * g.scale * g.exaggeration
}

function setExaggeration(exaggeration) {
  g.exaggeration = exaggeration
  if (g.terrain) g.terrain.scale.y = exaggeration
  if (g.grid) g.grid.scale.y = exaggeration
}

function setWaterVisible(visible) {
  if (g.water) g.water.visible = visible
}

function setWireframe(on) {
  g.gridVisible = on
  if (g.grid) g.grid.visible = on
}

onMounted(init)

onBeforeUnmount(() => {
  cancelAnimationFrame(g.raf)
  g.ro?.disconnect()
  disposeTerrain()
  g.water?.geometry.dispose()
  g.water?.material.dispose()
  g.sunSprite?.material.map?.dispose()
  g.sunSprite?.material.dispose()
  g.bgTex?.dispose()
  g.composer?.dispose?.()
  g.renderer?.dispose()
  if (g.renderer?.domElement?.parentNode) {
    g.renderer.domElement.parentNode.removeChild(g.renderer.domElement)
  }
})

defineExpose({ buildTerrain, setWaterLevel, setExaggeration, setWaterVisible, setWireframe })
</script>

<style scoped>
.viewer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.viewer :deep(canvas) {
  display: block;
}
</style>
