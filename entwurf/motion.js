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

for (const home of document.querySelectorAll('.home')) {
  home.addEventListener('click', () => {
    for (const animation of select('.signature').getAnimations({ subtree: true })) {
      animation.currentTime = 0
      animation.play()
    }
  })
}
window.addEventListener('keydown', event => {
  if (dialog.open || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
  const direction = { ArrowUp: -1, ArrowDown: 1 }[event.key]
  if (!direction) return
  const sections = [select('#intro'), profile, board]
  const current = Math.round(window.scrollY / profile.offsetHeight)
  event.preventDefault()
  sections[current + direction]?.scrollIntoView()
})
