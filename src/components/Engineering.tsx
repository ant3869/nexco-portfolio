import { useState } from 'react'
import { Activity, ArrowUpRight, ChevronDown } from 'lucide-react'
import { byId } from '../data/projects'

const meter = byId('pke-meter')
const stages = [
  {
    title: 'Sense',
    text: 'An LIS3MDL magnetometer reads the magnetic field on three axes. The Teensy 4.0 samples those readings over I²C.',
    caption: 'LIS3MDL · Magnetic field input',
  },
  {
    title: 'Interpret',
    text: 'At startup, the meter spends 13 seconds measuring its surroundings. That baseline gives the firmware a reference for changes in the field.',
    caption: 'Teensy 4.0 · Baseline calibration',
  },
  {
    title: 'Respond',
    text: 'The reading drives the servo, LED sequence and sound effects. The LCD plots the signal and changes color as it crosses each threshold.',
    caption: 'Output · Motion, light and sound',
  },
]

export default function Engineering() {
  const [active, setActive] = useState(0)
  return (
    <section
      id="engineering"
      className="shell engineering grid-sheen"
      aria-labelledby="engineering-title"
      data-reveal
    >
      <h2 id="engineering-title" className="section-heading">
        Engineering
      </h2>
      <div className="breakdown">
        <div>
          <h3 className="label mb-5">Inside the PKE meter</h3>
          {stages.map(({ title, text }, i) => (
            <div className="stage" key={title} data-active={i === active}>
              <h4>
                <button
                  type="button"
                  id={`stage-${i}`}
                  aria-expanded={active === i}
                  aria-disabled={active === i}
                  aria-controls={`stage-panel-${i}`}
                  onClick={() => setActive(i)}
                >
                  <span className="font-mono text-base">0{i + 1}</span>
                  {title}
                  <ChevronDown className="ml-auto" size={19} />
                </button>
              </h4>
              <section
                id={`stage-panel-${i}`}
                aria-labelledby={`stage-${i}`}
                aria-hidden={i !== active}
              >
                <div>
                  <p>{text}</p>
                </div>
              </section>
            </div>
          ))}
        </div>
        <div>
          <figure className="meter" data-stage={active}>
            <img
              src={meter.image}
              loading="lazy"
              alt="PKE meter prototype wired to a breadboard, with the display and LEDs lit"
            />
            <figcaption key={active}>
              <Activity size={18} className="text-neon" />
              {stages[active].caption}
            </figcaption>
          </figure>
          <div className="flex gap-8 mt-4">
            <a className="line-link" href={meter.repoUrl} target="_blank" rel="noreferrer">
              Source code <ArrowUpRight size={16} />
            </a>
            <a className="line-link" href={meter.demoUrl} target="_blank" rel="noreferrer">
              Watch demo <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
