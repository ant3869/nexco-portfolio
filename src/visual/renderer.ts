import { makeField, projection, stride, type View } from './geometry'

const vertex = `
attribute vec3 position;
attribute vec3 appearance;
uniform mat3 camera;
uniform vec2 size;
uniform float time;
varying vec3 tint;
void main() {
  vec3 p = position;
  float stream = smoothstep(.9, 1.45, length(p.xy));
  float pulse = sin(time * 1.45 + position.x * 5. + position.y * 3.);
  p.z += pulse * .035;
  p.xy *= 1. + .024 * sin(5. * p.y + time * .8);
  p = camera * p;
  p.y += stream * (.26 * p.x + .06 * pulse);
  gl_Position = vec4(p.x * size.x * 1.05, -p.y * .98, 0., 1.);
  gl_PointSize = max(2., appearance.z * size.y * (1. + .24 * p.z) * 3.7);
  vec3 base = mix(vec3(.028,.155,1.35), vec3(.15,.98,1.28), appearance.x);
  float light = appearance.y * clamp(.95 + p.z * 1.54, .17, 1.75);
  tint = base * light * (1.08 + .21 * pulse);
}`

const fragment = `
precision mediump float;
varying vec3 tint;
void main() {
  vec2 uv = gl_PointCoord - .5;
  float r2 = dot(uv,uv);
  float energy = exp(-r2 * 84.) * 1.65 + exp(-r2 * 16.) * .16;
  gl_FragColor = vec4(tint * energy, energy * tint.b * .6);
}`

type Draw = (view: View, scale: number) => void
interface Painter {
  draw: Draw
  dispose: () => void
}

function gpu(
  canvas: HTMLCanvasElement,
  gl: WebGLRenderingContext,
  index: number,
  points: Float32Array,
): Painter {
  const program = gl.createProgram()
  if (!program) throw new Error('WebGL unavailable')
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('Shader unavailable')
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Shader link failed')
  // biome-ignore lint/correctness/useHookAtTopLevel: WebGL method.
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
  for (const [i, name] of ['position', 'appearance'].entries()) {
    const location = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, stride * 4, i * 12)
  }
  const camera = gl.getUniformLocation(program, 'camera')
  const size = gl.getUniformLocation(program, 'size')
  const time = gl.getUniformLocation(program, 'time')
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)
  return {
    draw(view, scale) {
      const { width, height } = canvas
      gl.viewport(0, 0, width, height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniformMatrix3fv(camera, false, projection(index, view))
      gl.uniform2f(size, (height * 0.93) / width, scale)
      gl.uniform1f(time, view.time)
      gl.drawArrays(gl.POINTS, 0, points.length / stride)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

function cpu(canvas: HTMLCanvasElement, index: number, points: Float32Array): Painter {
  const ctx = canvas.getContext('2d')
  if (!ctx) return { draw() {}, dispose() {} }
  const colors = Array.from({ length: 32 }, (_, i) => `rgb(17,${51 + 6 * i},255)`)
  return {
    draw(view, scale) {
      const { width, height } = canvas
      const m = projection(index, view)
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < points.length; i += stride) {
        const x = points[i],
          y = points[i + 1],
          z = points[i + 2]
        const px = x * m[0] + y * m[3] + z * m[6]
        const py =
          x * m[1] +
          y * m[4] +
          z * m[7] +
          0.26 * px * Math.min(1, Math.max(0, (x * x + y * y - 0.81) * 1.2))
        const depth = x * m[2] + y * m[5] + z * m[8]
        const size = points[i + 5] * scale * (1.12 + depth * 0.24)
        ctx.globalAlpha = Math.min(1, points[i + 4] * Math.max(0.25, 0.97 + depth))
        ctx.fillStyle = colors[Math.max(0, Math.min(31, Math.round(points[i + 3] * 31)))]
        ctx.fillRect(width / 2 + px * height * 0.465, height / 2 + py * height * 0.465, size, size)
      }
    },
    dispose() {},
  }
}

export function startField(host: HTMLElement, index: number, paused: () => boolean) {
  const points = makeField(index)
  let canvas = document.createElement('canvas')
  let painter: Painter
  let hardware = false
  try {
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    })
    if (!gl) throw new Error('No WebGL')
    painter = gpu(canvas, gl, index, points)
    hardware = true
  } catch {
    canvas = document.createElement('canvas')
    painter = cpu(canvas, index, points)
  }
  host.replaceChildren(canvas)
  const view: View = { time: 0, x: 0, y: 0 }
  let tx = 0,
    ty = 0,
    previous = 0,
    frame = 0,
    scale = 1,
    visible = true
  function queue() {
    if (!frame && visible && !document.hidden && !paused()) frame = requestAnimationFrame(tick)
  }
  function tick(now: number) {
    frame = 0
    if (!visible || paused()) return
    const elapsed = now - previous
    if (elapsed > (hardware ? 1000 / 48 : 1000 / 23)) {
      const dt = Math.min(0.06, elapsed / 1000)
      previous = now
      view.time += dt
      view.x += (tx - view.x) * (1 - Math.exp(-5 * dt))
      view.y += (ty - view.y) * (1 - Math.exp(-5 * dt))
      painter.draw(view, scale)
    }
    queue()
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(host.clientWidth * ratio)
    canvas.height = Math.round(host.clientHeight * ratio)
    scale = ratio * Math.min(1.55, Math.max(0.84, host.clientHeight / 430))
    painter.draw(view, scale)
  }
  function move(e: PointerEvent) {
    if (e.pointerType === 'touch') return
    const rect = host.getBoundingClientRect()
    tx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    ty = ((e.clientY - rect.top) / rect.height) * 2 - 1
  }
  function reset() {
    tx = ty = 0
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    queue()
  })
  const ro = new ResizeObserver(resize)
  observer.observe(host)
  ro.observe(host)
  host.addEventListener('pointermove', move)
  host.addEventListener('pointerleave', reset)
  document.addEventListener('visibilitychange', queue)
  resize()
  queue()
  return {
    queue,
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      ro.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', reset)
      document.removeEventListener('visibilitychange', queue)
      painter.dispose()
      canvas.remove()
    },
  }
}
