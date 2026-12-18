import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { startField } from '../visual/renderer'
import { windowSeconds } from '../visual/geometry'

export default function Field() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [frequency, setFrequency] = useState(440)
  const [play, setPlay] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {
      if (preference.matches) setPlay(false)
    }
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (canvas.current) return startField(canvas.current, frequency, play)
  }, [frequency, play])
  return (
    <figure className="scope" aria-label="Interactive waveform">
      <canvas ref={canvas} role="img" aria-label="Simulated pulse over ten milliseconds" />
      <figcaption>
        <button
          type="button"
          onClick={() => setPlay(!play)}
          aria-label={play ? 'Pause waveform' : 'Play waveform'}
        >
          {play ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
        </button>
        <label htmlFor="frequency">Frequency</label>
        <input
          id="frequency"
          type="range"
          min={100}
          max={950}
          step={10}
          value={frequency}
          aria-valuetext={`${frequency} hertz`}
          onChange={(e) => setFrequency(e.currentTarget.valueAsNumber)}
        />
        <output htmlFor="frequency">{frequency} Hz</output>
        <span>{windowSeconds * 100} ms/div</span>
      </figcaption>
    </figure>
  )
}
