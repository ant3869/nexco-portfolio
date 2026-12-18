import { sample } from './geometry'

export function startField(canvas: HTMLCanvasElement, frequency: number, play: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  let frame = 0,
    last = 0,
    visible = false
  let phase = Number(canvas.dataset.phase || 0)
  function draw(c: CanvasRenderingContext2D) {
    const { width: w, height: h } = canvas
    const scale = Math.min(2, devicePixelRatio)
    c.clearRect(0, 0, w, h)
    const mid = Math.round(h / 2)
    c.lineWidth = 1
    for (let column = 0; column <= 10; column++) {
      const x = Math.round((column * w) / 10) + 0.5
      c.strokeStyle = column === 5 ? '#335159' : '#1a282f'
      c.beginPath()
      c.moveTo(x, 0)
      c.lineTo(x, h)
      c.stroke()
    }
    for (let row = 0; row <= 6; row++) {
      const y = Math.round((row * h) / 6) + 0.5
      c.strokeStyle = row === 3 ? '#335159' : '#1a282f'
      c.beginPath()
      c.moveTo(0, y)
      c.lineTo(w, y)
      c.stroke()
    }
    c.fillStyle = '#62828a'
    for (let i = 1; i < 100; i++) {
      const size = i % 10 ? 2 : 5
      c.fillRect(Math.round((i * w) / 100), mid - size * scale, 1, 2 * size * scale)
    }
    const count = w / scale > 430 ? 34 : 22
    const steps = Math.ceil(w / scale / 1.7)
    for (let i = count; i >= 0; i--) {
      const offset = i / count
      c.strokeStyle = i === 0 ? '#99fbff' : i % 6 === 0 ? '#00d5e9' : '#0abbce'
      c.globalAlpha = i === 0 ? 1 : 0.78 - 0.55 * offset
      c.lineWidth = scale * (i === 0 ? 2 : 0.9)
      c.beginPath()
      for (let j = 0; j <= steps; j++) {
        const x = j / steps
        c.lineTo(x * w, mid - sample(x, frequency, phase, offset) * h * 0.455)
      }
      c.stroke()
    }
    c.globalAlpha = 1
    const y = mid - sample(0.5, frequency, phase, 0) * h * 0.455
    c.fillStyle = '#ffb85e'
    c.fillRect(w / 2 - scale * 4, y - 4 * scale, 8 * scale, 8 * scale)
  }
  function tick(time: number) {
    if (!ctx) return
    if (time - last >= 32) {
      phase += Math.min(50, time - last) * 0.00085
      last = time
      draw(ctx)
    }
    frame = requestAnimationFrame(tick)
  }
  const resize = new ResizeObserver(() => {
    const scale = Math.min(2, devicePixelRatio)
    canvas.width = Math.round(canvas.clientWidth * scale)
    canvas.height = Math.round(canvas.clientHeight * scale)
    draw(ctx)
  })
  function sync() {
    cancelAnimationFrame(frame)
    if (visible && play && !document.hidden) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  observer.observe(canvas)
  resize.observe(canvas)
  document.addEventListener('visibilitychange', sync)
  return () => {
    canvas.dataset.phase = String(phase)
    cancelAnimationFrame(frame)
    resize.disconnect()
    observer.disconnect()
    document.removeEventListener('visibilitychange', sync)
  }
}
