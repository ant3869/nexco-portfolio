// A 10 ms sample window with a Gaussian amplitude envelope.
export const windowSeconds = 0.01
export function sample(x: number, frequency: number, phase: number, offset: number) {
  const t = x - 0.5
  const envelope = Math.exp(-23 * (t - offset * 0.086) ** 2)
  const angle = 2 * Math.PI * frequency * windowSeconds * t + phase + offset * 1.45
  return envelope * Math.sin(angle)
}
