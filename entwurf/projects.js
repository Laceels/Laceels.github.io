const projectData = {
  whatsupp: {
    title: 'WhatsUpp',
    subtitle: 'Exploratory Data Visualisation',
    context: 'Master’s thesis',
    description: 'Designed a web-based interactive visualisation for exploring topics and sentiment in online news from the German-speaking region. The project combines NLP-based analysis with an interactive interface for exploratory data analysis.\nA project with RISC Software GmbH.',
    role: 'Research, design concept, data processing, prototype implementation, evaluation',
    focus: 'Interactive data visualisation, topic exploration, sentiment analysis, news analytics, user-centred design, web-based interfaces',
    outcome: 'Interaction design concept and functional web prototype',
    tools: ['Figma', 'Python', 'React', 'Codex'],
    media: [
      ['Bubble sketch', 'media/sketch.png'],
      ['Media world sketch', 'media/mediaworld.png'],
      ['Wave sketch', 'media/waves.png'],
      ['Design concept', '../assets/video/konzept-whatsupp-datavis-web.mp4'],
      ['Implemented prototype', '../assets/video/output_new.mp4'],
      ['Hot Topics interface', 'media/topics.png']
    ]
  },
  risc: {
    title: 'RISC Software',
    subtitle: 'Corporate Design',
    context: 'RISC Software GmbH · Marketing',
    description: 'I updated the visual identity for RISC Software, carrying its diamond motif into new patterns, icons and illustrations. I documented the system in the design manual, helped develop the “Pioneer Now!” campaign and applied the identity to merchandise and exhibition graphics.',
    role: 'Corporate design, illustration, brand guidelines and print production design',
    focus: 'Pattern development, icon design and campaign applications',
    outcome: 'Updated design manual, merchandise and exhibition graphics',
    media: [
      ['Pioneer Now! · Campaign', 'media/pioneer.webp'],
      ['Before · Original diamond grid', 'media/previous.webp'],
      ['After · Pattern variations', 'media/patterns.webp'],
      ['Website icons', 'media/icons.webp'],
      ['Merchandise · Bags', 'media/bags.webp'],
      ['Exhibition · Roll-ups', 'media/stand.webp']
    ]
  },
  poolcar: {
    title: 'PoolCar',
    subtitle: 'Vehicle Booking',
    context: 'RISC Software GmbH · Internal web app',
    description: 'I redesigned the interface for booking shared company cars. The dashboard brings together today’s trip, vehicle availability and upcoming bookings. A calendar gives employees a way to check their reservations in context.',
    role: 'UX concept, interface design and frontend implementation',
    focus: 'Vehicle availability, booking overview and calendar navigation',
    outcome: 'Redesigned dashboard and booking calendar',
    tools: ['Figma'],
    media: [
      ['Redesigned dashboard', 'media/car.png'],
      ['Before · My bookings', 'media/before.png'],
      ['After · Booking calendar', 'media/calendar.png']
      // Add the walkthrough here when the recording is ready.
    ]
  },
  mindcraft: {
    title: 'MindCraftAI',
    subtitle: 'Creative Planning',
    context: 'Semester project · Web app',
    description: 'MindCraftAI brings mind maps and moodboards into one workspace. People can organise ideas directly on the canvas or use a chat prompt to generate and rearrange them. I worked on the interactions that connect those two ways of working.',
    role: 'Concept, UX/UI design, frontend development and testing',
    focus: 'AI-assisted ideation, mind maps and moodboards',
    outcome: 'Interactive web prototype for creative planning',
    tools: ['React', 'React Flow', 'CopilotKit', 'MongoDB'],
    media: [
      ['Moodboard workspace', 'MindCraftAI.jpg'],
      ['Prototype walkthrough', '../assets/video/MindCraftAI.mp4']
    ]
  },
  start: {
    title: 'START',
    subtitle: 'Ulli Crespo START Kunstpreis',
    context: 'Editorial design · Magazine',
    description: 'The magazine presents the artists and winning works of the Ulli Crespo START Kunstpreis. I used diagonal red shapes to guide readers from the introduction into the award years, alternating image-led spreads with quieter pages for the individual works.',
    role: 'Editorial design, typography and page layout',
    focus: 'Visual hierarchy, image sequencing and reading rhythm',
    outcome: 'A magazine documenting the award years and selected artworks',
    media: Array.from({ length: 53 }, (_, i) => {
      const caption = i === 0 ? 'Cover' : i === 52 ? 'Back cover' : 'Pages ' + (2 * i) + '–' + (2 * i + 1)
      return [caption, 'media/start/' + (i + 1) + '.webp']
    })
  }
}

const select = selector => document.querySelector(selector)
const dialog = select('dialog')
const viewer = select('#viewer')
const expand = select('#expand')
const processView = select('#process')
const gallery = select('.gallery')
const menu = select('#project-list')
const indexButton = select('#index')
let currentProject
let mediaIndex

function renderItem(index, play = false) {
  const items = currentProject.media
  if (index < 0 || index >= items.length) return
  mediaIndex = index
  const [caption, url] = items[index]
  const previousVideo = viewer.querySelector('video')
  if (previousVideo) previousVideo.pause()
  const video = url.endsWith('.mp4')
  const item = document.createElement(video ? 'video' : 'img')
  if (video) {
    item.playsInline = true
    item.controls = true
    item.preload = 'metadata'
  } else {
    item.alt = currentProject.title + ' — ' + caption
  }
  item.src = url
  viewer.replaceChildren(item)
  if (video && play) item.play().catch(() => { /* Native controls remain available. */ })
  select('#position').textContent = (index + 1) + ' / ' + items.length
  select('#caption').textContent = caption
  select('#previous').disabled = index === 0
  select('#next').disabled = index === items.length - 1
}

function openProject(key) {
  currentProject = projectData[key]
  const { title, subtitle, context, description, role, focus, outcome, tools = [] } = currentProject
  select('#context').textContent = context
  const detail = document.createElement('span')
  detail.textContent = subtitle
  select('#project').replaceChildren(title + ' –', detail)
  select('#description').textContent = description
  select('dl').replaceChildren()
  for (const [label, value] of [['Role', role], ['Focus', focus], ['Outcome', outcome]]) {
    if (!value) continue
    const row = document.createElement('div')
    const term = document.createElement('dt')
    const definition = document.createElement('dd')
    term.textContent = label
    definition.textContent = value
    row.append(term, definition)
    select('dl').append(row)
  }
  select('#tools').replaceChildren(...tools.map(tool => {
    const tag = document.createElement('li')
    tag.textContent = tool
    return tag
  }))
  const hasProcess = key === 'whatsupp'
  processView.hidden = !hasProcess
  gallery.hidden = hasProcess
  if (!hasProcess) renderItem(0)
  dialog.showModal()
  dialog.scrollTop = 0
}

let mediaTrigger
function setExpanded(expanded) {
  dialog.classList.toggle('expanded', expanded)
  if (currentProject === projectData.whatsupp) {
    processView.hidden = expanded
    gallery.hidden = !expanded
    if (!expanded) {
      viewer.querySelector('video')?.pause()
      viewer.replaceChildren()
      if (dialog.open) mediaTrigger?.focus({ preventScroll: true })
    }
  }
  expand.setAttribute('aria-pressed', String(expanded))
  expand.setAttribute('aria-label', expanded ? 'Show project description' : 'Enlarge media')
  expand.textContent = expanded ? '↙' : '⤢'
  dialog.scrollTop = 0
}

function viewProcessItem(trigger, index) {
  mediaTrigger = trigger
  setExpanded(true)
  renderItem(index, true)
  expand.focus({ preventScroll: true })
}

const ideas = select('.ideas')
const films = [...processView.querySelectorAll('.film')]
projectData.whatsupp.media.slice(0, 3).forEach(([name, src], index) => {
  const button = document.createElement('button')
  const image = new Image()
  image.src = src
  image.alt = name
  button.append(image)
  button.onclick = () => viewProcessItem(button, index)
  ideas.append(button)
})
films.forEach((film, index) => {
  film.onclick = () => viewProcessItem(film, ideas.childElementCount + index)
})

expand.onclick = () => setExpanded(!dialog.classList.contains('expanded'))
select('#previous').onclick = () => renderItem(mediaIndex - 1)
select('#next').onclick = () => renderItem(mediaIndex + 1)
select('.close').onclick = () => dialog.close()
dialog.onclick = event => {
  if (event.target === dialog) dialog.close()
}
dialog.onclose = () => {
  viewer.querySelector('video')?.pause()
  viewer.replaceChildren()
  setExpanded(false)
}
dialog.onkeydown = event => {
  if (gallery.hidden || event.target.tagName === 'VIDEO') return
  if (event.key === 'ArrowLeft') renderItem(mediaIndex - 1)
  if (event.key === 'ArrowRight') renderItem(mediaIndex + 1)
}
dialog.oncancel = event => {
  if (dialog.classList.contains('expanded')) {
    event.preventDefault()
    setExpanded(false)
  }
}
let touchStart
viewer.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 && event.target.tagName === 'IMG' ? event.touches[0] : null
}, { passive: true })
viewer.addEventListener('touchend', event => {
  if (!touchStart) return
  const dx = event.changedTouches[0].clientX - touchStart.clientX
  const dy = event.changedTouches[0].clientY - touchStart.clientY
  if (Math.abs(dx) > Math.max(45, Math.abs(dy))) renderItem(mediaIndex - Math.sign(dx))
  touchStart = null
})

function showIndex(open) {
  menu.hidden = !open
  indexButton.setAttribute('aria-expanded', String(open))
}
indexButton.onclick = () => showIndex(menu.hidden)
for (const [key, project] of Object.entries(projectData)) {
  const entry = document.createElement('button')
  entry.textContent = project.title
  entry.onclick = () => {
    showIndex(false)
    indexButton.focus({ preventScroll: true })
    openProject(key)
  }
  menu.append(entry)
}
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.tools')) showIndex(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    showIndex(false)
    indexButton.focus()
  }
})
