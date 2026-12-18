import { byId, type Project } from './projects.ts'
import { pack, props } from './social.ts'

interface Note {
  title: string
  text: string
  x: number
  y: number
}

export interface Build {
  project: Project
  name: string
  description: string
  alt: string
  position: string
  notes: Note[]
  media: { label: string; url: string }
}

const meter = byId('pke-meter')
if (!meter.demoUrl) throw new Error('The PKE build requires a demo URL')
export const builds: Build[] = [
  {
    project: byId('proton-pack'),
    name: 'Proton pack',
    description: 'An Arduino-powered replica you can wear. The pack lights up, vibrates, plays sound and produces smoke.',
    alt: 'The pack worn on a harness, with a wand at the right and red lights in the lower housing',
    position: '50% 45%',
    notes: [
      {
        title: 'Lights and feedback',
        text: 'The red lights are the part you can see from across the room. The person wearing the pack feels the vibration, too.',
        x: 25, y: 72,
      },
      {
        title: 'Wand and hose',
        text: 'The wand sits upright beside the pack. Its long ribbed hose loops around the outside, leaving the grip within reach.',
        x: 62, y: 34,
      },
      {
        title: 'Overload mode',
        text: 'The Arduino runs game modes with simulated overheating and overload sequences. Smoke and sound are part of the pack’s effects.',
        x: 29, y: 15,
      },
    ],
    media: { label: 'Watch the pack in action', url: pack.url },
  },
  {
    project: meter,
    name: 'PKE meter',
    description: 'A handheld replica that measures real changes in the magnetic field and turns them into movement, light and sound.',
    alt: 'Wired PKE prototype beside the breadboard, with its green display and indicator lights on',
    position: '50% 18%',
    notes: [
      {
        title: 'Sense the field',
        text: 'An LIS3MDL magnetometer measures three axes. The Teensy 4.0 reads them over I²C.',
        x: 23, y: 60,
      },
      {
        title: 'Set a baseline',
        text: 'For the first 13 seconds, the firmware samples the field around the meter. It uses that local baseline to detect changes.',
        x: 67, y: 73,
      },
      {
        title: 'Drive the effects',
        text: 'The LCD plots the signal and changes color at each threshold. The same reading drives the servo, LED sequence and sound effects.',
        x: 63, y: 21,
      },
    ],
    media: { label: 'Watch demo', url: meter.demoUrl },
  },
  {
    project: byId('ghost-trap'),
    name: 'Ghost trap',
    description: 'A Ghostbusters II replica built around a 3D-printed shell and custom Arduino electronics.',
    alt: 'Black trap on the workbench with an open center channel, a silver handle and vented side panels',
    position: '50% 50%',
    notes: [
      {
        title: 'Printed housing',
        text: 'The long center channel sits between two raised rails. The open top gives a clear view of the shell’s shape in this workbench photo.',
        x: 58, y: 32,
      },
      {
        title: 'Hardware details',
        text: 'The silver handle sits above the black end plate. Two slotted panels and exposed fasteners break up the flat sides.',
        x: 75, y: 55,
      },
      {
        title: 'Control electronics',
        text: 'The red indicator sits on the end plate below the handle. The electronics behind the build use an Arduino and C++.',
        x: 25, y: 57,
      },
    ],
    media: { label: 'See the trap and pack', url: props.url },
  },
]

export function initialBuild(id: string | null) {
  const subject = id === 'teensy-magnetometer' ? 'pke-meter' : id
  return builds.find((b) => b.project.id === subject) ?? builds[0]
}
