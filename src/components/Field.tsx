import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { shapes } from '../visual/geometry'
import { startField } from '../visual/renderer'

export default function Field() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const container = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof startField>>()
  const stop = useRef(paused)
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setPaused(preference.matches)
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    stop.current = paused
    if (!paused) scene.current?.queue()
  }, [paused])
  useEffect(() => {
    if (!container.current) return
    const field = startField(container.current, index, () => stop.current)
    scene.current = field
    return () => field.dispose()
  }, [index])
  function step(n: number) {
    setIndex((i) => (i + n + shapes.length) % shapes.length)
  }
  return (
    <fieldset className="field min-w-0" aria-label="Interactive particle studies">
      <div className="field-image" ref={container} aria-hidden="true" />
      <div className="markers" aria-hidden="true">
        <i />
        <i />
        <i />
        <b />
        <b />
      </div>
      <div className="field-controls font-mono">
        <button
          type="button"
          className="icon"
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? (
            <Play size={15} fill="currentColor" />
          ) : (
            <Pause size={15} fill="currentColor" />
          )}
        </button>
        <span aria-live="polite" aria-atomic className="readout">
          <span>
            0{index + 1} <span className="text-slate-500">/</span> 03
          </span>
          <span>{shapes[index]}</span>
        </span>
        <button type="button" className="icon" aria-label="Previous shape" onClick={() => step(-1)}>
          <ArrowLeft size={19} />
        </button>
        <button type="button" className="icon" aria-label="Next shape" onClick={() => step(1)}>
          <ArrowRight size={19} />
        </button>
      </div>
    </fieldset>
  )
}
