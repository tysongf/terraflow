// Elevation data via AWS "Terrarium" terrain tiles (free, no API key, CORS-enabled).
// These are the same tiles used by deck.gl's TerrainLayer:
//   https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png
// Elevation (meters) is encoded in the RGB channels of each pixel.
//
// Source: Mapzen / Nextzen terrain tiles, hosted on the AWS Open Data registry.
// Underlying data: SRTM, ASTER, NED and other open DEMs.

const TILE_SIZE = 256
const TERRARIUM_URL = (z, x, y) =>
  `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`

// --- Web Mercator tile math (fractional tile coordinates) ---
function lon2tileX(lon, z) {
  return ((lon + 180) / 360) * 2 ** z
}
function lat2tileY(lat, z) {
  const r = (lat * Math.PI) / 180
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z
}

// Decode a single terrarium pixel to meters above sea level.
function decode(data, idx) {
  return data[idx] * 256 + data[idx + 1] + data[idx + 2] / 256 - 32768
}

// Pick the highest zoom whose tile span stays within the tile budget.
function chooseZoom(extent, maxTiles, maxZoom) {
  const { west, south, east, north } = extent
  for (let z = maxZoom; z >= 1; z--) {
    const x0 = Math.floor(lon2tileX(west, z))
    const x1 = Math.floor(lon2tileX(east, z))
    const y0 = Math.floor(lat2tileY(north, z))
    const y1 = Math.floor(lat2tileY(south, z))
    const nx = x1 - x0 + 1
    const ny = y1 - y0 + 1
    if (nx * ny <= maxTiles) return z
  }
  return 1
}

function loadTile(z, x, y) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load tile ${z}/${x}/${y}`))
    img.src = TERRARIUM_URL(z, x, y)
  })
}

/**
 * Fetch an elevation grid for a lon/lat extent.
 *
 * @param {{west:number, south:number, east:number, north:number}} extent
 * @param {object} [opts]
 * @param {number} [opts.maxTiles=16]   tile request budget
 * @param {number} [opts.maxZoom=14]    cap on zoom level
 * @param {number} [opts.maxSegments=256] target grid resolution (long edge)
 * @param {(done:number,total:number)=>void} [opts.onProgress]
 * @returns {Promise<{heights:Float32Array,width:number,height:number,min:number,max:number,widthMeters:number,heightMeters:number,zoom:number,tiles:number}>}
 */
export async function fetchElevationGrid(extent, opts = {}) {
  const { maxTiles = 16, maxZoom = 14, maxSegments = 256, onProgress } = opts
  const { west, south, east, north } = extent

  if (!(east > west) || !(north > south)) {
    throw new Error('Invalid extent: east must be > west and north must be > south.')
  }

  const z = chooseZoom(extent, maxTiles, maxZoom)

  // Fractional tile coordinates of the extent corners.
  const fx0 = lon2tileX(west, z)
  const fx1 = lon2tileX(east, z)
  const fy0 = lat2tileY(north, z) // top edge (north -> smaller y)
  const fy1 = lat2tileY(south, z) // bottom edge

  const x0 = Math.floor(fx0)
  const x1 = Math.floor(fx1)
  const y0 = Math.floor(fy0)
  const y1 = Math.floor(fy1)
  const nx = x1 - x0 + 1
  const ny = y1 - y0 + 1

  // Stitch all covering tiles onto one canvas.
  const canvas = document.createElement('canvas')
  canvas.width = nx * TILE_SIZE
  canvas.height = ny * TILE_SIZE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })

  const total = nx * ny
  let done = 0
  onProgress?.(0, total)

  const tasks = []
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      tasks.push(
        loadTile(z, tx, ty).then((img) => {
          ctx.drawImage(img, (tx - x0) * TILE_SIZE, (ty - y0) * TILE_SIZE)
          onProgress?.(++done, total)
        })
      )
    }
  }
  await Promise.all(tasks)

  // Crop to the exact extent (in stitched pixel space).
  const cropX = (fx0 - x0) * TILE_SIZE
  const cropY = (fy0 - y0) * TILE_SIZE
  const cropW = (fx1 - fx0) * TILE_SIZE
  const cropH = (fy1 - fy0) * TILE_SIZE

  const ix = Math.max(0, Math.floor(cropX))
  const iy = Math.max(0, Math.floor(cropY))
  const iw = Math.min(canvas.width - ix, Math.max(1, Math.ceil(cropW)))
  const ih = Math.min(canvas.height - iy, Math.max(1, Math.ceil(cropH)))
  const { data } = ctx.getImageData(ix, iy, iw, ih)

  // Target grid keeps the crop's aspect ratio, capped at maxSegments on long edge.
  const aspect = iw / ih
  let gw, gh
  if (aspect >= 1) {
    gw = maxSegments
    gh = Math.max(2, Math.round(maxSegments / aspect))
  } else {
    gh = maxSegments
    gw = Math.max(2, Math.round(maxSegments * aspect))
  }

  // Sample the decoded heightfield onto the grid (row 0 = north).
  const heights = new Float32Array(gw * gh)
  let min = Infinity
  let max = -Infinity
  for (let j = 0; j < gh; j++) {
    const py = Math.min(ih - 1, Math.round((j / (gh - 1)) * (ih - 1)))
    for (let i = 0; i < gw; i++) {
      const px = Math.min(iw - 1, Math.round((i / (gw - 1)) * (iw - 1)))
      const h = decode(data, (py * iw + px) * 4)
      heights[j * gw + i] = h
      if (h < min) min = h
      if (h > max) max = h
    }
  }

  // Real-world dimensions of the extent in meters.
  const midLat = (north + south) / 2
  const widthMeters = (east - west) * 111320 * Math.cos((midLat * Math.PI) / 180)
  const heightMeters = (north - south) * 110540

  return { heights, width: gw, height: gh, min, max, widthMeters, heightMeters, zoom: z, tiles: total }
}
