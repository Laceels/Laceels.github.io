const canvas = select('#canvas')
const world = select('#world')
const red = select('.red')
const orange = select('.orange')
const profile = select('#profile')
const board = select('#board')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-aspect-ratio: 1/1)')
let x, y, scale, base, drag
let moved = false

function paint() {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const edge = Math.min(115, width / 3)
  x = Math.min(width - edge, Math.max(edge - world.offsetWidth * scale, x))
  y = Math.min(height * .68, Math.max(height * .32 - world.offsetHeight * scale, y))
  world.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')'
  const step = 37 * scale
  canvas.style.backgroundSize = step + 'px ' + step + 'px'
  canvas.style.backgroundPosition = x + 'px ' + y + 'px'
  canvas.classList.toggle('zoomed', scale > base)
  select('#minus').disabled = scale <= base * .72
  select('#plus').disabled = scale >= base * 3
}

function fit() {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  base = Math.min(width * .89 / world.offsetWidth, height * .77 / world.offsetHeight)
  scale = base
  x = (width - world.offsetWidth * scale) / 2
  y = (height - world.offsetHeight * scale) / 2
  paint()
}

function zoom(factor) {
  const cx = canvas.clientWidth / 2
  const cy = canvas.clientHeight / 2
  const next = Math.max(.72 * base, Math.min(base * 3, scale * factor))
  x = cx - (cx - x) * next / scale
  y = cy - (cy - y) * next / scale
  scale = next
  paint()
}

select('#fit').onclick = fit
select('#plus').onclick = () => zoom(1.25)
select('#minus').onclick = () => zoom(.8)
new ResizeObserver(fit).observe(canvas)
fit()

canvas.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return
  moved = false
  drag = { id: event.pointerId, x, y, startX: event.clientX, startY: event.clientY }
}
canvas.onpointermove = event => {
  if (drag?.id !== event.pointerId) return
  const dx = event.clientX - drag.startX
  const dy = event.clientY - drag.startY
  if (!moved && Math.hypot(dx, dy) < 6) return
  moved = true
  canvas.setPointerCapture(event.pointerId)
  x = drag.x + dx
  y = drag.y + dy
  paint()
}
function releaseDrag(event) {
  if (drag?.id === event.pointerId) drag = null
}
window.addEventListener('pointerup', releaseDrag)
window.addEventListener('pointercancel', releaseDrag)

for (const card of document.querySelectorAll('.work')) {
  card.onclick = event => {
    if (moved && event.detail) return
    openProject(card.dataset.project)
  }
  card.onfocus = () => {
    if (card.matches(':focus-visible') && !dialog.open) {
      const rect = card.getBoundingClientRect()
      if (rect.left < 0 || rect.right > innerWidth || rect.top < 0 || rect.bottom > innerHeight) fit()
    }
  }
}

// Native scroll snapping keeps wheel, trackpad and touch navigation consistent.
function updateOpening() {
  const progress = window.scrollY / profile.offsetHeight
  const enter = Math.min(1, Math.max(0, progress))
  const exit = Math.min(1, Math.max(0, progress - 1))
  const fade = reducedMotion.matches ? 1 : 1 - exit
  orange.style.opacity = fade
  red.style.opacity = enter * fade
  const movement = reducedMotion.matches ? 0 : 1
  const shift = portrait.matches ? -36 : 0
  orange.style.transform = 'translate(' + (exit * 62 * movement) + '%, ' + (shift * enter) +
    '%) scale(' + (1 - enter * .29) + ')'
  red.style.transform = 'translateX(' + ((enter - 1 - exit) * 55 * movement) + '%) rotate(-7deg)'
}
window.addEventListener('scroll', updateOpening, { passive: true })
window.addEventListener('resize', updateOpening)
updateOpening()

// A single native scroll path drives the panorama in both directions.
const exploration = select('#exploration')
const exhibition = select('.exhibition')
const panorama = select('.panorama')
const windowCat = select('.window-cat')
let travel = 0
let distance = 0

function updateExhibition() {
  if (!travel) return
  const progress = Math.min(1, Math.max(0, -exploration.getBoundingClientRect().top / travel))
  // The strip starts centred in its grid cell.
  panorama.style.setProperty('--offset', (0.5 - progress) * distance + 'px')
  exhibition.style.setProperty('--progress', progress)
}

function measureExhibition() {
  travel = exploration.offsetHeight - exhibition.offsetHeight
  distance = panorama.offsetWidth - exhibition.clientWidth
  if (!travel) panorama.style.removeProperty('--offset')
  updateExhibition()
}
new ResizeObserver(measureExhibition).observe(exhibition)
window.addEventListener('scroll', updateExhibition, { passive: true })
measureExhibition()

function playWindowCat() {
  windowCat.querySelector('img').src = 'media/exploration/window-loop.webp'
}
windowCat.onclick = playWindowCat
windowCat.onfocus = () => {
  if (travel && windowCat.matches(':focus-visible')) {
    window.scrollTo({ top: exploration.offsetTop + travel })
  }
}
const catObserver = new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio >= .6 && !reducedMotion.matches) playWindowCat()
}, { threshold: .6 })
catObserver.observe(windowCat)

const contact = select('#contact')
// The gallery can stop exactly at the footer edge. Wait until it is in view.
contact.classList.add('waiting')
const contactObserver = new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio >= .32) {
    contact.classList.replace('waiting', 'arriving')
  } else if (entry.intersectionRatio < .01) {
    contact.classList.replace('arriving', 'waiting')
  }
}, { threshold: [.01, .32] })
contactObserver.observe(contact)

// Keep the preview usable until the public PDF has been placed in media/.
const cv = select('#contact a[download]')
const cvStatus = select('#cv-status')
let clearStatus
cv.addEventListener('click', async event => {
  event.preventDefault()
  clearTimeout(clearStatus)
  cvStatus.textContent = 'Loading CV…'
  try {
    const response = await fetch(cv.href)
    if (!response.ok || !response.headers.get('Content-Type')?.includes('application/pdf')) {
      cvStatus.textContent = 'CV coming soon'
    } else {
      const file = document.createElement('a')
      file.href = URL.createObjectURL(await response.blob())
      file.download = cv.download
      file.click()
      setTimeout(() => URL.revokeObjectURL(file.href), 30000)
      cvStatus.textContent = ''
    }
  } catch {
    cvStatus.textContent = 'Unable to load CV. Please try again.'
  }
  clearStatus = setTimeout(() => { cvStatus.textContent = '' }, 3000)
})

for (const home of document.querySelectorAll('a[href="#intro"]')) {
  home.addEventListener('click', () => {
    for (const animation of select('.signature').getAnimations({ subtree: true })) {
      animation.currentTime = 0
      animation.play()
    }
  })
}
window.addEventListener('keydown', event => {
  if (dialog.open || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
  const atContact = contact.getBoundingClientRect().top <= 1
  const inExhibition = !atContact && exploration.getBoundingClientRect().top <= 1
  const arrows = inExhibition && travel
    ? { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }
    : { ArrowUp: -1, ArrowDown: 1 }
  const direction = arrows[event.key]
  if (!direction) return
  event.preventDefault()
  const end = contact.offsetTop - innerHeight
  if (atContact) {
    if (direction < 0) window.scrollTo({ top: end })
    return
  }
  if (inExhibition) {
    const start = exploration.offsetTop
    if (direction < 0 && window.scrollY <= start + 1) board.scrollIntoView()
    else if (direction > 0 && window.scrollY >= end - 1) contact.scrollIntoView()
    else {
      const step = travel ? innerWidth * .66 : innerHeight * .8
      window.scrollTo({ top: Math.min(end, Math.max(start, window.scrollY + direction * step)) })
    }
    return
  }
  const sections = [select('#intro'), profile, board, exploration]
  const current = Math.round(window.scrollY / profile.offsetHeight)
  sections[current + direction]?.scrollIntoView()
})
