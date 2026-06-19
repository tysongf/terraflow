# TerraFlow ▸ Neo-Tokyo Elevation Synth

Turn any lon/lat extent into an interactive 3D elevation model with animated water,
wrapped in a **synthwave / neo-Tokyo** aesthetic — neon grid terrain, a striped retro
sun, reflective neon water, and a bloom glow. Built with **Vue 3 + Vite + three.js**.

![stack](https://img.shields.io/badge/Vue-3-42b883) ![stack](https://img.shields.io/badge/Vite-6-646cff) ![stack](https://img.shields.io/badge/three.js-r171-000)

## What it does

1. You give it a bounding box in degrees (`west, south, east, north`) — or pick a preset.
2. It fetches **free, no-API-key elevation tiles** and decodes them into a heightfield.
3. It builds a displaced mesh in three.js with a hypsometric colour ramp, sky-based
   image lighting, a sun key light, and a reflective animated **water surface** whose
   level you can raise to flood the terrain.

## Elevation source

[AWS Terrarium terrain tiles](https://registry.opendata.aws/terrain-tiles/) —
`s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`. These are the open
Mapzen/Nextzen DEM tiles (SRTM, ASTER, NED, …) hosted on the AWS Open Data registry.
They're free, need no API key, and serve with `Access-Control-Allow-Origin: *` so the
browser can read the pixels directly. Elevation is encoded per-pixel as
`R*256 + G + B/256 - 32768` metres.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
```

## Controls

- **Drag** to orbit · **scroll** to zoom · **right-drag** to pan
- **Water level** slider — flood the terrain (defaults to sea level for coastal areas)
- **Vertical exaggeration** — amplify relief 1×–8×
- **Detail** — grid resolution / tile budget
- **Show water** / **Neon grid** toggles

## How it's wired

| File | Responsibility |
|------|----------------|
| `src/lib/elevation.js` | Web-Mercator tile math, auto zoom selection, tile fetch + stitch, RGB→metres decode, grid resampling |
| `src/components/TerrainViewer.vue` | three.js scene: terrain mesh, colour ramp, `Sky` + PMREM environment, `Water`, `OrbitControls` |
| `src/App.vue` | Control panel, presets, state, and wiring to the viewer |

### Notes

- Zoom is auto-selected to keep the request within a tile budget, so large extents come
  back at lower resolution rather than failing.
- Horizontal scale is real (metres → world units preserving aspect); the vertical
  exaggeration is applied on top so relief is readable.
- Water is a single flat plane, so "water level" floods everything below it — great for
  coastlines and calderas, approximate for inland basins.
