export const categories = ['All', 'AI systems', 'Software', 'Automation', 'Hardware'] as const
export type Filter = (typeof categories)[number]

export interface Project {
  id: string
  title: string
  category: Exclude<Filter, 'All'>
  description: string
  detail?: string
  tech: string[]
  image?: string
  repoUrl?: string
  demoUrl?: string
  demoLabel?: string
  internal?: boolean
}

export const projects: Project[] = [
  {
    id: 'autoservice',
    title: 'AutoService',
    category: 'Automation',
    description:
      'Triage IT support queues, create ServiceNow incidents and draft resolution notes in one workflow.',
    detail:
      'Selenium handles repeated form entries. Local models suggest knowledge articles and draft notes for technicians to review.',
    tech: ['React', 'TypeScript', 'Flask', 'Selenium', 'ServiceNow', 'Ollama'],
    internal: true,
  },
  {
    id: 'nexta',
    title: 'Nexta-UI',
    category: 'Software',
    description:
      'A React component library for building responsive interfaces with a consistent theme.',
    tech: [
      'TypeScript',
      'React',
      'Node.js',
      'Tailwind CSS',
      'Theme',
      'Frontend',
      'Component Library',
    ],
    image: '/images/nexta.png',
    repoUrl: 'https://github.com/ant3869/Nexta-UI/tree/main',
    demoUrl: 'https://nexta.anthon3869.workers.dev/',
  },
  {
    id: 'proton-pack',
    title: 'Proton Pack Replica',
    category: 'Hardware',
    description: 'An Arduino-powered prop with lights, vibration, smoke and sound.',
    detail: 'The pack also runs game modes with simulated overheating and overload sequences.',
    tech: ['Prop Replica', 'Arduino', 'Electronics'],
    image: '/images/pack3.jpg',
  },
  {
    id: 'llm-frontend',
    title: 'LLM Manager',
    category: 'AI systems',
    description: 'Chat with open models, tune them and compare benchmarks from one interface.',
    tech: ['TypeScript', 'Python', 'Vite', 'Tailwind CSS', 'React', 'Node.js'],
    image: '/images/llm1.png',
  },
  {
    id: 'dev-dashboard',
    title: 'Technician Metrics Dashboard',
    category: 'Software',
    description:
      'Turn CSV exports into interactive charts for tracking productivity, build health and project progress.',
    tech: ['React', 'TypeScript', 'Node.js', 'Vite', 'Tailwind CSS', 'Recharts'],
    image: '/images/dashboard1.png',
    demoUrl: 'https://classy-melomakarona-ddc438.netlify.app',
  },
  {
    id: 'tailwind-showcase',
    title: 'Tailwind UI Showcase',
    category: 'Software',
    description: 'Compare Tailwind component libraries using interactive dashboard examples.',
    tech: ['React', 'TypeScript', 'Node.js', 'Vite', 'Tailwind CSS', 'Recharts'],
    image: '/images/showcase1.png',
    repoUrl: 'https://github.com/ant3869/tailwind-ui-showcase/tree/main',
    demoUrl: 'https://classy-melomakarona-ddc438.netlify.app',
  },
  {
    id: 'proton-pack-2',
    title: 'Proton Pack (Ghostbusters II)',
    category: 'Hardware',
    description:
      'A second-film proton pack replica built with microcontrollers and 3D-printed parts.',
    tech: ['Microcontrollers', 'Electronics', '3D printing'],
    image: '/images/pack1.jpg',
  },
  {
    id: 'pke-meter',
    title: 'PKE Meter',
    category: 'Hardware',
    description: 'A working Ghostbusters prop that reacts to magnetic fields.',
    detail: 'A Teensy 4.0 translates sensor readings into light, sound and movement.',
    tech: ['Teensy 4.0', 'C++', 'Arduino', '3D printing'],
    image: '/images/pke1.png',
    repoUrl: 'https://github.com/ant3869/PKE-EMF-Meter-Teensy-4.0',
    demoUrl:
      'https://www.tiktok.com/@nexcomedia/video/7345535167726947630?is_from_webapp=1&sender_device=pc&web_id=7505664205899761198',
    demoLabel: 'Video',
  },
  {
    id: 'ghost-trap',
    title: 'Ghost Trap (Ghostbusters II)',
    category: 'Hardware',
    description: 'A 3D-printed prop replica with custom Arduino electronics.',
    tech: ['Microcontroller', 'C++', 'Arduino', 'Prop', '3D printing'],
    image: '/images/trap1.jpg',
  },
  {
    id: 'llm-finetune-platform',
    title: 'LLM Fine-Tune Platform',
    category: 'AI systems',
    description: 'Fine-tune local models on a consumer GPU with QLoRA.',
    detail:
      'Designed for 8 GB of VRAM, with IT support templates and 25+ curated datasets for training.',
    tech: ['Python', 'QLoRA', 'HuggingFace', 'LLM', 'Fine-Tuning'],
    image: '/images/llm-finetune.jpg',
    repoUrl: 'https://github.com/ant3869/llm-finetune-platform',
  },
  {
    id: 'mission-control',
    title: 'Mission Control',
    category: 'AI systems',
    description: 'Manage AI agents, approvals and project tasks in one dashboard.',
    detail:
      'Review agent requests, track spending and move tasks across a Kanban board without leaving the workspace.',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Express', 'AI Ops'],
    image: '/images/mission-control.jpg',
    repoUrl: 'https://github.com/ant3869/mission-control',
  },
  {
    id: 'agentic-workflow',
    title: 'Agentic Workflow',
    category: 'AI systems',
    description:
      'A shared workflow for planning, debugging and reviewing code across AI assistants.',
    detail:
      'A versioned manifest, templates and a dependency-free CLI keep the same instructions available in editors and terminals.',
    tech: ['AI Agents', 'MCP', 'Copilot', 'CLI', 'Workflow'],
    repoUrl: 'https://github.com/ant3869/AgenticWorkflow',
  },
  {
    id: 'auraclean',
    title: 'AuraClean',
    category: 'Software',
    description: 'Inspect storage and clean up Windows clutter.',
    detail: 'Scan 15 categories of junk, review uninstall leftovers and manage startup apps.',
    tech: ['C#', '.NET 8', 'WPF', 'Windows'],
    image: '/images/auraclean.png',
    repoUrl: 'https://github.com/ant3869/AuraClean',
  },
  {
    id: 'teensy-magnetometer',
    title: 'Teensy Prop Shield Magnetometer',
    category: 'Hardware',
    description: 'A magnetic field sensing experiment that informed the PKE meter build.',
    tech: ['Teensy', 'C++', 'Sensors', 'Electronics'],
    repoUrl: 'https://github.com/ant3869/Teensy_Prop_Shield_Magnetometer',
  },
  {
    id: 'supportops-workbench',
    title: 'SupportOps Workbench',
    category: 'Automation',
    description: 'Run PowerShell diagnostics and endpoint repairs from a local web console.',
    detail:
      'Technicians can review live output, check Active Directory and inspect Windows endpoints with YubiKey authentication.',
    tech: ['Python', 'FastAPI', 'HTMX', 'PowerShell', 'WinRM', 'SSE'],
    internal: true,
  },
  {
    id: 'code-puppy-gui',
    title: 'Code Puppy GUI',
    category: 'AI systems',
    description:
      'A local interface for coding agents, chat history, model selection and tool approvals.',
    detail:
      'Review tool calls, confirm risky actions and export transcripts with sensitive values masked.',
    tech: ['Python', 'FastAPI', 'AI Agents', 'Local-First'],
    internal: true,
  },
]

export function findProjects(query: string, category: Filter) {
  const terms = query.toLowerCase().trim().split(/\s+/)
  return projects.filter((p) => {
    if (category !== 'All' && p.category !== category) return false
    const text = [p.title, p.category, p.description, p.detail, ...p.tech].join(' ').toLowerCase()
    return terms.every((term) => text.includes(term))
  })
}

export function byId(id: string) {
  const project = projects.find((p) => p.id === id)
  if (!project) throw new Error(`Unknown project ${id}`)
  return project
}

export const featured = ['auraclean', 'mission-control', 'llm-finetune-platform', 'nexta'].map(byId)

export function projectUrl(project: Project) {
  return `/projects?project=${encodeURIComponent(project.id)}`
}
