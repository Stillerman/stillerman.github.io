// Real-time aircraft. Model axes are nose, starboard, up. Cross sections are
// measured in hundredths of a half span. Keep local rotations in model space.
const flightModels = new Map()
function makePlane(id) {
  const swift = id === 'swift',
    specter = id === 'specter',
    heavy = id === 'atlas'
  const ivory = 0xffefc8,
    red = 0xee4820,
    navy = 0x123844,
    ink = 0x071c27,
    alloy = 0xb8c8be,
    brass = 0xfda42e
  const trim = swift ? 0x00856b : specter ? 0xa18dfa : heavy ? navy : red
  const base = specter ? 0x313464 : heavy ? 0xffaf27 : ivory
  const vertices = [],
    faces = [],
    spinners = []
  let joint = 0
  function add(v) {
    vertices.push([...v, joint])
    return vertices.length - 1
  }
  const tri = (a, b, c, col) => faces.push([a, b, c, col])
  const quad = (a, b, c, d, col) => {
    tri(a, b, c, col)
    tri(a, c, d, col)
  }
  // Loft successive profiles. A material function can paint panels in bands.
  function loft(rows, material) {
    let prev
    rows.forEach((row, k) => {
      const ring = row.map(add)
      if (prev)
        for (let i = 0; i < ring.length; i++) {
          const j = (i + 1) % ring.length,
            col = typeof material === 'function' ? material(k - 1, i) : material
          quad(prev[i], prev[j], ring[j], ring[i], col)
        }
      prev = ring
    })
  }
  function pod(y, z, sections, color, n = 16) {
    loft(
      sections.map(([x, r, h = r, lift = 0]) =>
        Array.from({ length: n }, (_, j) => [
          x,
          y + Math.sin((j * Math.PI * 2) / n) * r,
          z + Math.cos((j * Math.PI * 2) / n) * h + lift,
        ]),
      ),
      color,
    )
  }
  function rod([x, y, z], [a, b, c], r, color) {
    const d = Math.hypot(a - x, b - y, c - z),
      u = (a - x) / d,
      v = (b - y) / d,
      w = (c - z) / d
    const l = Math.hypot(u, v)
    const m = l ? [v / l, -u / l, 0] : [1, 0, 0],
      n = [v * m[2] - w * m[1], w * m[0] - u * m[2], u * m[1] - v * m[0]]
    loft(
      [
        [x, y, z],
        [a, b, c],
      ].map((o) =>
        Array.from({ length: 6 }, (_, j) =>
          o.map((q, k) => q + r * (m[k] * Math.cos(j * 1.0472) + n[k] * Math.sin(j * 1.0472))),
        ),
      ),
      color,
    )
  }
  // Spanwise stations: distance, leading edge, trailing edge, dihedral, thickness.
  function wing(side, rows, color) {
    loft(
      rows.map(([y, a, b, z, h]) => [
        [a, y * side, z],
        [a * 0.88 + b * 0.12, y * side, z + 0.87 * h],
        [a * 0.59 + b * 0.41, y * side, z + h],
        [a * 0.24 + b * 0.76, y * side, z + 0.46 * h],
        [b, y * side, z],
        [b * 0.44 + a * 0.56, y * side, z - h * 0.35],
        [a * 0.87 + b * 0.13, y * side, z - h * 0.3],
      ]),
      color,
    )
  }
  function fin(y, slope) {
    const section = [
      [-38, 0, -71],
      [-49, 10, -72],
      [-58, 22, -72],
      [-62, 26, -71],
      [-66, 27, -70],
    ]
    loft(
      section.map(([a, h, b]) => [
        [a, y + h * slope, 4 + h],
        [a - 3, y + h * slope + 1.4, 4 + h],
        [b, y + h * slope, 4 + h],
        [a - 3, y + h * slope - 1.4, 4 + h],
      ]),
      (k, j) => (j === 1 || j === 2 ? (k === 1 ? base : trim) : base),
    )
  }
  const bulk = heavy ? 1.15 : swift ? 0.84 : 1
  const hull = [
    [-74, 0.2, 0.3, 4],
    [-65, 3.2, 4, 4],
    [-49, 4.1, 5.1, 3],
    [-42, 5.4, 6.1, 2],
    [-37, 6.1, 6.9, 1],
    [-34, 6.5, 7.2, 1],
    [-28, 7.3, 8.2, 0],
    [-12, 10, 10, -1],
    [12, 11, 11, -2],
    [22, 11, 11, -2],
    [31, 10.6, 10.7, -2],
    [39, 9.7, 9.8, -2],
    [46, 8, 7.4, -2],
    [54, 4, 4, -1],
    [57, 0.1, 0.1, 0],
  ]
  pod(
    0,
    0,
    hull.map(([x, r, h, z]) => [x, r * bulk, h * bulk, z]),
    (k, j) => {
      const sector = Math.min(j, 15 - j)
      if (specter) return sector < 3 ? trim : sector === 3 ? 0xe1b7ff : base
      if (sector >= 6) return heavy ? ink : navy
      if (sector === 5 || k === 3 || k === 5) return trim
      if (sector === 4) return heavy ? 0xe88016 : base
      if (k === 12 && sector < 3) return trim
      return base
    },
  )
  // Glazed cabin with brass window posts, sloped windscreen and skylight.
  const cx = swift ? 6 : 29,
    roof = heavy ? 2 : 0
  pod(
    0,
    roof,
    [
      [cx - 23, 0.1, 0.1, 6],
      [cx - 13, 7.4, 5, 7],
      [cx - 11, 7.9, 5.6, 7],
      [cx - 3, 8.6, 6.2, 7],
      [cx - 2, 8.6, 6.2, 7],
      [cx + 5, 8.1, 5.8, 7],
      [cx + 11, 6.3, 3.4, 6],
      [cx + 16, 0.1, 0.1, 4],
    ],
    (k, j) =>
      k === 1 || k === 3 || k === 0 || k === 6
        ? base
        : j === 0 || j === 15
          ? 0x50989c
          : j === 1 || j === 14
            ? 0x255564
            : ink,
  )
  rod([cx + 5, 0, 13 + roof], [cx + 12, 0, 9 + roof], 0.62, ivory)
  for (const side of [-1, 1]) {
    if (!specter) {
      const high = swift ? -2 : 10
      const rows = [
        [0, 20, -16, high, 4],
        [31, 20, -14, high + 0.4, 3.8],
        [54, 18, -13, high + 1, 3.2],
        [64, 17, -12, high + 2, 3],
        [70, 16, -11, high + 2.4, 2.8],
        [74, 15, -10.5, high + 2.6, 2.7],
        [83, 13, -9, high + 3.4, 2.3],
        [94, 10, -7, high + 4, 1.9],
        [99, 6, -4, high + 4.4, 1.6],
        [101, 2, 0, high + 4.5, 0.4],
      ]
      wing(side, rows, (k, j) =>
        j === 0
          ? k < 6
            ? alloy
            : trim
          : j === 3 && k < 6
            ? swift
              ? ivory
              : alloy
            : [3, 5, 7, 8].includes(k)
              ? swift
                ? ivory
                : trim
              : swift
                ? trim
                : base,
      )
      for (const z of [34, 53, 82])
        rod([17 - (z > 54 ? 4 : 0), side * z, high + 3.9], [-11, side * z, high + 1.1], 0.25, navy)
      wing(
        side,
        [
          [0, -45, -73, 6, 2],
          [18, -48, -71, 7, 1.9],
          [28, -52, -68, 8, 1.3],
          [32, -57, -63, 8.4, 0.5],
        ],
        (k, j) => (k > 0 || j === 3 ? trim : base),
      )
      if (!heavy && side === 1) fin(0, 0)
      if (heavy) fin(18 * side, 0.15 * side)
      for (let k = 0; k < (heavy ? 6 : 3); k++) {
        const x = 18 - k * 6,
          r = (x < 0 ? 9.9 : 10.7) * bulk
        rod([x - 1.8, side * r, 1], [x + 1.8, side * r, 1], 1.7, ink)
      }
      // Float assemblies on outriggers, with diagonal bracing.
      const y = (swift ? 23 : 81) * side,
        z = swift ? -24 : -14
      const fs = swift ? 1.2 : 0.64
      pod(
        y,
        z,
        [
          [-30, 0],
          [-23, 2.5],
          [-12, 4],
          [12, 4.5],
          [22, 3.5, 3, 1],
          [28, 0.2, 0.2, 3],
        ].map(([x, r, h = r, o = 0]) => [x * fs, r * fs, h * fs, o]),
        (k, j) => (j >= 4 && j <= 11 ? navy : k === 3 ? trim : base),
        16,
      )
      for (const x of [-9, 11]) rod([x, swift ? side * 6 : side * 78, high], [x * 0.9, y, z + 1], 1.15, alloy)
      rod([10, swift ? side * 6 : side * 78, high], [-7, y, z], 0.7, navy)
      if (swift) rod([-8, side * 24, z], [4, side * 47, -1], 0.9, navy)
    } else {
      // Cranked flying wing with swept tips and luminous inlaid trailing edge.
      wing(
        side,
        [
          [0, 41, -40, 0, 10],
          [16, 31, -33, 1, 8],
          [32, 18, -27, 1, 6],
          [61, -2, -32, 2, 4],
          [84, -19, -40, 5, 3],
          [97, -31, -43, 10, 2],
          [100, -37, -41, 14, 0.4],
        ],
        (k, j) => (j === 3 ? 0xf3bbff : j === 0 ? 0xddd3ff : j === 1 || k === 5 ? trim : base),
      )
      rod([-33, side * 17, 1.3], [-27, side * 32, 1.3], 1, 0xffd3ff)
      rod([-26, side * 32, 1.4], [-33, side * 61, 2.4], 1, 0xefcbff)
    }
    // Navigation bulbs.
    const [tx, tz] = specter ? [-38, 14] : [2, swift ? 3 : 15]
    pod(
      100 * side,
      tz,
      [
        [tx - 3, 0],
        [tx, 1.8],
        [tx + 3, 0],
      ],
      side > 0 ? 0x56ffe0 : 0xff3826,
      8,
    )
  }
  const engines = swift ? [0] : heavy ? [-59, -25, 25, 59] : specter ? [-31, 31] : [-37, 37]
  for (const y of engines) {
    const x = swift ? 55 : specter ? 27 : 33,
      z = swift ? 0 : specter ? 8 : 11
    const r = swift ? 9 : specter ? 9 : 7.8
    pod(
      y,
      z,
      [
        [x - 52, 0.2],
        [x - 39, r * 0.6],
        [x - 19, r * 0.91],
        [x - 11, r],
        [x - 7, r * 1.02],
        [x - 2, r],
        [x, r * 0.89],
        [x - 0.4, r * 0.74],
        [x - 0.7, 0],
      ],
      (k, j) => (k === 7 ? ink : k === 6 ? alloy : k === 5 ? trim : k === 3 ? navy : specter ? trim : base),
    )
    pod(
      y,
      z,
      [
        [x - 1, 4.7],
        [x + 3, 4],
        [x + 7, 0.3],
      ],
      (k, j) => (k === 1 ? brass : alloy),
      10,
    )
    joint = spinners.push([x + 1, y, z, swift ? 22 : specter ? 12 : 16])
    const radius = spinners.at(-1)[3]
    for (let a = 0; a < 3; a++) {
      const u = (a * 2 * Math.PI) / 3
      const point = (d, w) =>
        add([x + 1, y + Math.sin(u) * d + Math.cos(u) * w, z + Math.cos(u) * d - Math.sin(u) * w])
      const l = point(2, -1),
        m = point(2, 1),
        n = point(radius - 2.5, 1.9),
        p = point(radius - 2.5, -1.5)
      quad(l, m, n, p, navy)
      quad(p, n, point(radius, 1), point(radius, -1), specter ? 0xeeceff : brass)
    }
    joint = 0
  }
  return { vertices, faces, spinners }
}
