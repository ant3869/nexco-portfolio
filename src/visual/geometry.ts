export const shapes = ['Neural field', 'Signal wave', 'Orbit paths'] as const

export interface View {
  time: number
  x: number
  y: number
}

export const stride = 6
const tau = 2 * Math.PI
const { sin, cos, abs } = Math

// A regular, twisted sampling grid produces the bright folds at grazing angles.
export function makeField(index: number) {
  let seed = 923
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const data: number[] = []
  function point(x: number, y: number, z: number, hue: number, light: number, size: number) {
    data.push(x, y, z, hue, light, size)
  }

  const rows = index === 0 ? 164 : 168
  const columns = index === 0 ? 61 : 104
  for (let i = 0; i < rows; i++) {
    const u = (tau * i) / rows
    for (let j = 0; j < columns; j++) {
      const v = (tau * j) / columns + u * 3
      const noise = random()
      const dust = noise > 0.91 ? (noise - 0.91) * 1.7 : 0
      const grain = random() * 0.38 + 0.62
      if (index === 0) {
        const r = 0.306 + 0.038 * cos(3 * v - 2 * u) + dust
        const radius = 0.619 + r * cos(v) + 0.028 * cos(2 * u)
        const x = radius * cos(u)
        const y = radius * sin(u)
        const z = r * sin(v) - 0.202 * sin(2 * u + 1.53)
        const band = cos(v - u * 2 + 0.3)
        const hue = 0.5 + 0.5 * sin(2 * u + v + 0.55)
        point(x, y, z, hue, grain * (1.27 + 0.23 * band), 1.1 + noise * 0.58)
      } else if (index === 1) {
        const x = (i - 84) / 71
        const z = (j - 52) / 62
        const y = 0.36 * sin(4 * x - 2.3 * z) + 0.17 * cos(6 * z + 2 * x) + dust
        point(x, y, z, 0.5 + y, grain * (1.05 - 0.5 * abs(z)), 1 + noise * 0.75)
      } else {
        const k = j % 3
        const a = (k * Math.PI) / 3
        const w = (j / 104 - 0.5) * 0.22 + dust
        const x = (0.97 + w) * cos(u)
        const y = (0.18 + 2 * w) * sin(u)
        point(
          x * cos(a) - y * sin(a),
          y * cos(a) + x * sin(a),
          0.68 * sin(u),
          k / 2,
          grain,
          1 + noise * 0.6,
        )
      }
    }
  }

  for (const side of [-1, 1]) {
    for (let line = 0; line < 17; line++) {
      const slope = (random() - 0.5) * 1.24
      for (let k = 0; k < 111; k++) {
        const t = (k + random() * 0.6) / 110
        const x = 0.61 + t * 1.28
        const y = 0.14 + 0.27 * sin(t * 3 + 0.48) + t * slope
        const z = -0.19 + 0.12 * cos(t * 3.8)
        point(x * side, y * side, z, random(), (1 - t) * random() * 1.15, 0.81 + random() * 0.65)
      }
    }
    for (let k = 0; k < 810; k++) {
      const t = random()
      const y = (random() - 0.5) * 1.6
      point(
        side * (0.6 + t * 1.08),
        side * (0.23 + y * (t + 0.38)),
        random() - 0.5,
        random(),
        (1 - t) * random() * 0.6,
        0.74 + random() * 0.94,
      )
    }
  }
  return new Float32Array(data)
}

export function projection(index: number, { x, y, time }: View) {
  const pitch = [0.63, -0.46, 0.19][index] + y * 0.24 + sin(time * 0.46) * 0.095
  const angle = [-0.5, -0.19, 0.21][index] + x * 0.13 + sin(time * 0.29) * 0.12
  const yaw = (index === 2 ? time * 0.18 : sin(time * 0.38) * 0.21) + x * 0.3
  const a = cos(angle),
    b = sin(angle),
    c = cos(pitch),
    d = sin(pitch)
  const e = cos(yaw),
    f = sin(yaw)
  return new Float32Array([
    a * e - b * d * f,
    b * e + a * d * f,
    -c * f,
    -b * c,
    a * c,
    d,
    a * f + b * d * e,
    b * f - a * d * e,
    c * e,
  ])
}
