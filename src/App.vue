<template>
  <div class="app">
    <TerrainViewer ref="viewer" />

    <div class="panel">
      <header class="head">
        <h1>Terra<span>Flow</span></h1>
        <p class="sub">Elevation Grid · Neo-Tokyo Synth</p>
      </header>

      <section class="block">
        <label class="lbl">Preset location</label>
        <select v-model="presetIndex" @change="applyPreset" class="select">
          <option v-for="(p, i) in presets" :key="i" :value="i">{{ p.name }}</option>
        </select>
      </section>

      <section class="block">
        <label class="lbl">Extent (degrees)</label>
        <div class="grid">
          <div class="field">
            <span>West</span>
            <input type="number" step="0.0001" v-model.number="extent.west" />
          </div>
          <div class="field">
            <span>East</span>
            <input type="number" step="0.0001" v-model.number="extent.east" />
          </div>
          <div class="field">
            <span>South</span>
            <input type="number" step="0.0001" v-model.number="extent.south" />
          </div>
          <div class="field">
            <span>North</span>
            <input type="number" step="0.0001" v-model.number="extent.north" />
          </div>
        </div>
      </section>

      <section class="block">
        <label class="lbl">Detail</label>
        <select v-model.number="detail" class="select">
          <option :value="128">Low (faster)</option>
          <option :value="256">Medium</option>
          <option :value="384">High (slower)</option>
        </select>
      </section>

      <button class="generate" :disabled="loading" @click="generate">
        <span v-if="!loading">Generate terrain</span>
        <span v-else>Loading… {{ progress }}</span>
      </button>

      <p v-if="error" class="error">{{ error }}</p>

      <section v-if="info" class="block stats">
        <div><span>Elevation</span><b>{{ info.min }} – {{ info.max }} m</b></div>
        <div><span>Zoom / tiles</span><b>z{{ info.zoom }} · {{ info.tiles }}</b></div>
        <div><span>Grid</span><b>{{ info.width }} × {{ info.height }}</b></div>
        <div><span>Size</span><b>{{ info.km }} km</b></div>
      </section>

      <section v-if="info" class="block">
        <label class="lbl">
          Water level <b class="val">{{ Math.round(waterLevel) }} m</b>
        </label>
        <input
          type="range"
          :min="waterRange.min"
          :max="waterRange.max"
          :step="waterRange.step"
          v-model.number="waterLevel"
        />
        <label class="check">
          <input type="checkbox" v-model="waterVisible" /> Show water
        </label>
      </section>

      <section v-if="info" class="block">
        <label class="lbl">
          Vertical exaggeration <b class="val">{{ exaggeration.toFixed(1) }}×</b>
        </label>
        <input type="range" min="1" max="8" step="0.1" v-model.number="exaggeration" />
        <label class="check">
          <input type="checkbox" v-model="wireframe" /> Neon grid
        </label>
      </section>

      <footer class="foot">
        Drag to orbit · scroll to zoom · right-drag to pan<br />
        Elevation: AWS Terrarium tiles (Mapzen/SRTM, open data)
      </footer>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch, onMounted } from 'vue'
import TerrainViewer from './components/TerrainViewer.vue'
import { fetchElevationGrid } from './lib/elevation.js'

const presets = [
  { name: 'Santorini caldera, Greece', west: 25.32, south: 36.33, east: 25.5, north: 36.49 },
  { name: 'Mount Fuji, Japan', west: 138.66, south: 35.3, east: 138.81, north: 35.42 },
  { name: 'Grand Canyon, USA', west: -112.2, south: 36.0, east: -112.0, north: 36.15 },
  { name: 'Mont Blanc, Alps', west: 6.79, south: 45.78, east: 6.95, north: 45.88 },
  { name: 'Yosemite Valley, USA', west: -119.66, south: 37.69, east: -119.5, north: 37.78 },
  { name: 'Crater Lake, USA', west: -122.21, south: 42.86, east: -122.03, north: 42.99 },
  { name: 'Lake Tahoe, USA', west: -120.18, south: 38.92, east: -119.9, north: 39.18 },
  { name: 'Big Island, Hawaiʻi', west: -156.1, south: 19.3, east: -155.2, north: 20.05 }
]

const viewer = ref(null)
const presetIndex = ref(0)
const extent = reactive({ ...stripName(presets[0]) })
const detail = ref(256)

const loading = ref(false)
const progress = ref('')
const error = ref('')
const info = ref(null)

const waterLevel = ref(0)
const waterVisible = ref(true)
const waterRange = reactive({ min: 0, max: 1000, step: 1 })
const exaggeration = ref(2)
const wireframe = ref(true)

function stripName(p) {
  return { west: p.west, south: p.south, east: p.east, north: p.north }
}

function applyPreset() {
  Object.assign(extent, stripName(presets[presetIndex.value]))
}

async function generate() {
  error.value = ''
  loading.value = true
  progress.value = '0%'
  try {
    const grid = await fetchElevationGrid(
      {
        west: extent.west,
        south: extent.south,
        east: extent.east,
        north: extent.north
      },
      {
        maxSegments: detail.value,
        onProgress: (done, total) => {
          progress.value = Math.round((done / total) * 100) + '%'
        }
      }
    )

    const min = Math.floor(grid.min)
    const max = Math.ceil(grid.max)
    const range = max - min || 1

    // Sensible default water level: sea level for coastal terrain,
    // otherwise flood the lowest valleys a little so water is visible.
    waterLevel.value = min < 0 ? 0 : Math.round(min + range * 0.12)
    waterRange.min = min
    waterRange.max = max
    waterRange.step = Math.max(1, Math.round(range / 200))

    info.value = {
      min,
      max,
      zoom: grid.zoom,
      tiles: grid.tiles,
      width: grid.width,
      height: grid.height,
      km: (Math.max(grid.widthMeters, grid.heightMeters) / 1000).toFixed(1)
    }

    viewer.value.buildTerrain(grid, exaggeration.value, waterLevel.value)
    viewer.value.setWaterVisible(waterVisible.value)
    viewer.value.setWireframe(wireframe.value)
  } catch (e) {
    console.error(e)
    error.value =
      e.message?.includes('tile')
        ? 'Could not load elevation tiles. Check the extent or your connection.'
        : e.message || 'Something went wrong.'
  } finally {
    loading.value = false
  }
}

watch(waterLevel, (v) => viewer.value?.setWaterLevel(v))
watch(waterVisible, (v) => viewer.value?.setWaterVisible(v))
watch(exaggeration, (v) => {
  viewer.value?.setExaggeration(v)
  viewer.value?.setWaterLevel(waterLevel.value)
})
watch(wireframe, (v) => viewer.value?.setWireframe(v))

onMounted(() => {
  // Build the default scene on first load.
  generate()
})
</script>

<style scoped>
.app {
  position: relative;
  width: 100%;
  height: 100%;
}

.panel {
  position: absolute;
  top: 16px;
  left: 16px;
  width: 300px;
  max-height: calc(100% - 32px);
  overflow-y: auto;
  padding: 18px;
  background:
    repeating-linear-gradient(
      0deg,
      rgba(0, 240, 255, 0.035) 0px,
      rgba(0, 240, 255, 0.035) 1px,
      transparent 1px,
      transparent 3px
    ),
    var(--panel);
  border: 1px solid rgba(255, 46, 151, 0.4);
  border-radius: 14px;
  backdrop-filter: blur(12px);
  box-shadow:
    0 0 0 1px rgba(0, 240, 255, 0.08),
    0 10px 40px rgba(0, 0, 0, 0.6),
    0 0 34px rgba(177, 75, 255, 0.22),
    inset 0 0 30px rgba(0, 240, 255, 0.05);
}

.head h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 25px;
  font-weight: 900;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: var(--neon-cyan);
  text-shadow: 0 0 8px rgba(0, 240, 255, 0.7), 0 0 20px rgba(0, 240, 255, 0.35);
}
.head h1 span {
  color: var(--neon-pink);
  text-shadow: 0 0 8px rgba(255, 46, 151, 0.85), 0 0 22px rgba(255, 46, 151, 0.4);
}
.sub {
  margin: 5px 0 16px;
  font-size: 10px;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: var(--neon-purple);
}

.block {
  margin-bottom: 14px;
}
.lbl {
  display: block;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--muted);
  margin-bottom: 6px;
}
.val {
  color: var(--neon-cyan);
  float: right;
  text-transform: none;
  letter-spacing: 0;
  text-shadow: 0 0 8px rgba(0, 240, 255, 0.5);
}

.select,
input[type='number'] {
  width: 100%;
  padding: 8px 10px;
  background: #120726;
  border: 1px solid rgba(177, 75, 255, 0.28);
  border-radius: 8px;
  color: var(--text);
  font-family: var(--font-ui);
  font-size: 13px;
  outline: none;
}
.select:focus,
input:focus {
  border-color: var(--neon-cyan);
  box-shadow: 0 0 0 1px var(--neon-cyan), 0 0 12px rgba(0, 240, 255, 0.35);
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.field span {
  display: block;
  font-size: 11px;
  color: var(--muted);
  margin-bottom: 3px;
}

input[type='range'] {
  width: 100%;
  accent-color: var(--accent);
}

.check {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  font-size: 13px;
  color: var(--text);
}
.check input {
  accent-color: var(--accent);
}

.generate {
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  background: linear-gradient(90deg, var(--neon-cyan), var(--neon-purple), var(--neon-pink));
  color: #0a0118;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 2px;
  text-transform: uppercase;
  border: none;
  border-radius: 9px;
  cursor: pointer;
  transition: filter 0.15s, box-shadow 0.15s;
  box-shadow: 0 0 18px rgba(255, 46, 151, 0.45), 0 0 18px rgba(0, 240, 255, 0.25);
}
.generate:hover {
  filter: brightness(1.12);
  box-shadow: 0 0 28px rgba(255, 46, 151, 0.7), 0 0 28px rgba(0, 240, 255, 0.45);
}
.generate:disabled {
  opacity: 0.7;
  cursor: progress;
}

.error {
  margin: 0 0 12px;
  padding: 8px 10px;
  background: rgba(220, 60, 60, 0.15);
  border: 1px solid rgba(220, 60, 60, 0.4);
  border-radius: 8px;
  color: #ff9b9b;
  font-size: 12px;
}

.stats {
  display: grid;
  gap: 5px;
  padding: 10px 12px;
  background: #120726;
  border: 1px solid rgba(0, 240, 255, 0.18);
  border-radius: 9px;
}
.stats div {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
}
.stats span {
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-size: 11px;
}
.stats b {
  color: var(--neon-cyan);
  font-weight: 600;
}

.foot {
  margin-top: 8px;
  font-size: 10px;
  line-height: 1.6;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  color: var(--muted);
}
</style>
