/** Generated with the renders: where each piece of the studio stands in the picture (its middle, its size, in parts of the 16:9 frame) and how far from the lens, in metres. */
export interface Piece {
  x: number
  y: number
  w: number
  h: number
  z: number
  /** Pixels of the file. */
  px: readonly [number, number]
}

export const PIECES = {
  'lamp-stand': { x: 0.04794, y: 0.84368, w: 0.19073, h: 0.48504, z: 3.998, px: [392, 561] },
  'lamp': { x: 0.05981, y: 0.48278, w: 0.18261, h: 0.28076, z: 3.934, px: [481, 416] },
  'tripod': { x: 0.90392, y: 0.87629, w: 0.2789, h: 0.58667, z: 3.464, px: [643, 760] },
  'camera': { x: 0.92599, y: 0.50638, w: 0.21568, h: 0.19328, z: 3.225, px: [521, 263] },
  'case': { x: 0.03387, y: 0.9852, w: 0.22785, h: 0.30314, z: 3.5, px: [461, 345] },
  'desk': { x: 0.16211, y: 0.7547, w: 0.19571, h: 0.27874, z: 7.721, px: [760, 609] },
  'chair': { x: 0.7047, y: 0.76419, w: 0.06657, h: 0.19055, z: 7.882, px: [261, 420] },
  'hanging-a': { x: 1.04648, y: 0.20165, w: 0.10495, h: 0.19595, z: 5.537, px: [286, 301] },
  'hanging-b': { x: 0.34685, y: 0.33859, w: 0.0585, h: 0.13449, z: 7.92, px: [202, 260] },
  'hanging-c': { x: 0.73598, y: 0.41323, w: 0.04588, h: 0.10379, z: 10.323, px: [205, 261] },
  'far-lamp': { x: 0.66987, y: 0.63623, w: 0.07066, h: 0.36751, z: 10.124, px: [165, 480] },
  'speaker': { x: 0.49776, y: 0.71979, w: 0.13408, h: 0.35651, z: 3.287, px: [482, 720] },
} as const satisfies Record<string, Piece>

/** The same things out of focus, for the rest of the page: file size in pixels. */
export const SOFT_PIECES = {
  camera: [313, 452],
  lamp: [242, 452],
  hanging: [361, 452],
  desk: [452, 372],
  chair: [300, 452],
  reel: [437, 452],
  clapper: [393, 452],
  mic: [238, 452],
  case: [452, 351],
} as const
