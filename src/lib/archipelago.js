// Procedural unlabelled littoral archipelago + bathymetry generator.
// Zero external tile requests, zero real-world coordinates, ~0 ms generation.

function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildPerm(seed) {
  const rand = mulberry32(seed)
  const p = new Uint8Array(512)
  const base = new Uint8Array(256)
  for (let i = 0; i < 256; i++) base[i] = i
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const tmp = base[i]
    base[i] = base[j]
    base[j] = tmp
  }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255]
  return p
}

function fade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

function lerp(a, b, t) {
  return a + t * (b - a)
}

function grad2(hash, x, y) {
  switch (hash & 7) {
    case 0:
      return x + y
    case 1:
      return -x + y
    case 2:
      return x - y
    case 3:
      return -x - y
    case 4:
      return x
    case 5:
      return -x
    case 6:
      return y
    default:
      return -y
  }
}

function noise2D(perm, x, y) {
  const X = Math.floor(x) & 255
  const Y = Math.floor(y) & 255
  const xf = x - Math.floor(x)
  const yf = y - Math.floor(y)
  const u = fade(xf)
  const v = fade(yf)

  const aa = perm[perm[X] + Y]
  const ab = perm[perm[X] + Y + 1]
  const ba = perm[perm[X + 1] + Y]
  const bb = perm[perm[X + 1] + Y + 1]

  const x1 = lerp(grad2(aa, xf, yf), grad2(ba, xf - 1, yf), u)
  const x2 = lerp(grad2(ab, xf, yf - 1), grad2(bb, xf - 1, yf - 1), u)
  return lerp(x1, x2, v)
}

function ridgedFbm(perm, x, y, octaves = 5) {
  let sum = 0
  let amp = 0.52
  let freq = 1.0
  let weight = 1.0
  for (let i = 0; i < octaves; i++) {
    let signal = 1.0 - Math.abs(noise2D(perm, x * freq, y * freq))
    signal *= signal
    signal *= weight
    weight = Math.min(1, Math.max(0, signal * 1.8))
    sum += signal * amp
    freq *= 2.08
    amp *= 0.48
  }
  return sum
}

function smoothFbm(perm, x, y, octaves = 4) {
  let sum = 0
  let amp = 0.5
  let freq = 1.0
  for (let i = 0; i < octaves; i++) {
    sum += noise2D(perm, x * freq, y * freq) * amp
    freq *= 2.02
    amp *= 0.5
  }
  return sum
}

/**
 * Generates a procedural littoral fjord & island archipelago DEM.
 * Coordinates are normalized into world meters (widthMeters x heightMeters)
 * with zero geographic labels.
 */
export function generateArchipelagoGrid({
  seed = 4917,
  segments = 196,
  widthMeters = 6400,
  heightMeters = 6400
} = {}) {
  const perm = buildPerm(seed)
  const permWarp = buildPerm(seed + 137)
  const gw = segments
  const gh = segments
  const heights = new Float32Array(gw * gh)

  // Channel centerline curve x(z): winds through the archipelago (-1..1 domain)
  const channelCenterX = (zn) => 0.22 * Math.sin(zn * 2.35 + 0.4) - 0.1 * Math.cos(zn * 1.4)

  // Key island / headland anchors in normalized (-1..1) space
  const headlands = [
    { x: -0.56, z: -0.32, rx: 0.46, rz: 0.58, h: 310 }, // rugged western fjord wall
    { x: -0.66, z: 0.42, rx: 0.42, rz: 0.48, h: 255 }, // southwest coastal headland
    { x: 0.55, z: -0.18, rx: 0.38, rz: 0.44, h: 245 }, // eastern barrier island
    { x: 0.42, z: 0.5, rx: 0.3, rz: 0.28, h: 175 }, // outer sentinel island
    { x: -0.04, z: -0.66, rx: 0.22, rz: 0.19, h: 145 }, // northern skerry island
    { x: 0.12, z: 0.14, rx: 0.14, rz: 0.12, h: 68 } // central rocky islet
  ]

  // Uncharted submerged shoals / pinnacles just below waterline (-9 m to -4 m)
  const submergedShoals = [
    { x: -0.11, z: -0.05, r: 0.11, peak: 52 },
    { x: 0.2, z: -0.42, r: 0.13, peak: 48 },
    { x: -0.22, z: 0.34, r: 0.12, peak: 46 }
  ]

  let min = Infinity
  let max = -Infinity

  for (let j = 0; j < gh; j++) {
    const zn = (j / (gh - 1)) * 2 - 1 // -1 (north) .. +1 (south)
    for (let i = 0; i < gw; i++) {
      const xn = (i / (gw - 1)) * 2 - 1 // -1 (west) .. +1 (east)

      // Domain warp for organic rocky fjord coastlines
      const wx = xn + 0.14 * smoothFbm(permWarp, xn * 1.9 + 3.1, zn * 1.9 - 1.7, 3)
      const wz = zn + 0.14 * smoothFbm(permWarp, xn * 1.9 - 2.4, zn * 1.9 + 4.2, 3)

      const ridge = ridgedFbm(perm, wx * 2.15 + 5.0, wz * 2.15 + 5.0, 5)
      const detail = smoothFbm(perm, xn * 6.5, zn * 6.5, 3)

      // Base seabed depth (-78 m to -38 m)
      let h = -68 + smoothFbm(perm, wx * 1.4, wz * 1.4, 3) * 26

      // Accumulate coastal headlands & islands
      let landMask = 0
      for (const isl of headlands) {
        const dx = (wx - isl.x) / isl.rx
        const dz = (wz - isl.z) / isl.rz
        const d2 = dx * dx + dz * dz
        if (d2 < 1.85) {
          const falloff = Math.exp(-d2 * 2.05)
          landMask += falloff * isl.h
        }
      }

      h += landMask * (0.42 + 0.88 * ridge) + detail * 14

      // Carve deep navigable littoral strait along the winding channel
      const cx = channelCenterX(zn)
      const chDist = Math.abs(xn - cx)
      const channelCarve = Math.exp(-(chDist * chDist) / (0.16 * 0.16))
      h -= channelCarve * 95

      // Add uncharted submerged rocky pinnacles near channel margins
      for (const sh of submergedShoals) {
        const dx = (xn - sh.x) / sh.r
        const dz = (zn - sh.z) / sh.r
        const d2 = dx * dx + dz * dz
        if (d2 < 2.2) {
          h += sh.peak * Math.exp(-d2 * 2.4) * (0.75 + 0.35 * ridge)
        }
      }

      // Gently taper far outer perimeter into open water / shelf
      const edgeR = Math.max(Math.abs(xn), Math.abs(zn))
      if (edgeR > 0.86) {
        const t = (edgeR - 0.86) / 0.14
        h = lerp(h, -58, t * t * 0.72)
      }

      heights[j * gw + i] = h
      if (h < min) min = h
      if (h > max) max = h
    }
  }

  // Generate normalized patrol waypoints (xn, zn) following the deep strait
  const patrolWaypoints = []
  const steps = 64
  for (let s = 0; s < steps; s++) {
    const theta = (s / steps) * Math.PI * 2
    // Closed figure-8 / elongated littoral patrol loop staying over water
    const zn = 0.68 * Math.sin(theta)
    const cx = channelCenterX(zn)
    const offset = 0.055 * Math.cos(theta * 2)
    const xn = cx + offset
    patrolWaypoints.push({ xn, zn })
  }

  return {
    heights,
    width: gw,
    height: gh,
    min,
    max,
    widthMeters,
    heightMeters,
    patrolWaypoints,
    markers: {
      // Key tactical markers in normalized (-1..1) space
      submergedHazard: { xn: -0.11, zn: -0.05 },
      darkContactLoop: { xn: 0.24, zn: 0.22, rx: 0.09, rz: 0.14 },
      aisLaneStart: { xn: 0.06, zn: -0.78 },
      aisLaneEnd: { xn: -0.14, zn: 0.78 },
      edgeRelays: [
        { xn: -0.5, zn: -0.28 },
        { xn: 0.52, zn: -0.16 }
      ]
    }
  }
}
