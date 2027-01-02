const $ = s => document.querySelector(s)
const body = document.body, nav = $('nav'), shortcut = $('#switcher')
const canvas = $('#canvas'), world = $('#world'), modal = $('dialog'), video = $('video')
let x, y, scale, base, drag, moved = false, lastWheel = 0

function show(scene) {
  if (body.dataset.scene === scene) return
  body.dataset.scene = scene
  document.querySelectorAll('section').forEach(el => {el.inert = el.id !== scene})
  nav.inert = scene === 'intro'
  shortcut.dataset.go = scene === 'board' ? 'profile' : 'board'
  shortcut.textContent = scene === 'board' ? 'About' : 'Projects'
  if (scene === 'board') fit()
  const target = $('#'+scene+' button')
  target.focus({preventScroll:true})
}
document.querySelectorAll('[data-go]').forEach(button => button.onclick = () => show(button.dataset.go))
function paint() {
  const w = canvas.clientWidth, h = canvas.clientHeight
  const min = Math.min(115, w / 3)
  x = Math.min(w-min, Math.max(min-world.offsetWidth*scale, x))
  y = Math.min(h*.68, Math.max(h*.32-world.offsetHeight*scale, y))
  world.style.transform = 'translate('+x+'px,'+y+'px) scale('+scale+')'
  canvas.style.backgroundSize = 26*scale+'px '+26*scale+'px'
  canvas.style.backgroundPosition = x+'px '+y+'px'
}
function fit() {
  const w = canvas.clientWidth, h = canvas.clientHeight
  base = scale = Math.min(w*.86/world.offsetWidth, h*.65/world.offsetHeight, 1.65)
  x = (w-world.offsetWidth*scale)/2
  y = (h-world.offsetHeight*scale)/2
  paint()
}
function zoom(factor, cx = innerWidth/2, cy = innerHeight/2) {
  const next = Math.max(.65*base,Math.min(base*3,scale*factor))
  x = cx-(cx-x)*next/scale
  y = cy-(cy-y)*next/scale
  scale = next
  paint()
}
$('#fit').onclick = fit
$('#plus').onclick = () => zoom(1.25)
$('#minus').onclick = () => zoom(.8)
window.addEventListener('resize',fit)
fit()
window.addEventListener('wheel', e=>{
  if(modal.open || e.ctrlKey) return
  e.preventDefault()
  const scene = body.dataset.scene
  if(scene === 'board') {
    x -= e.deltaX; y -= e.deltaY; paint()
  } else if(Math.abs(e.deltaY)>4 && performance.now()-lastWheel>220) {
    if(scene==='intro' && e.deltaY>0) show('profile')
    if(scene==='profile' && e.deltaY<0) show('intro')
  }
  lastWheel = performance.now()
},{passive:false})
window.addEventListener('keydown', e=>{
  if(modal.open) return
  const scene = body.dataset.scene
  if(e.key==='Escape') show(scene==='board'?'profile':'intro')
  if(e.key==='ArrowDown' && scene!=='board') show(scene==='intro'?'profile':'board')
  if(e.key==='ArrowUp' && scene==='profile') show('intro')
})
canvas.onpointerdown = e=>{
  if(!e.isPrimary || e.button!==0) return
  moved=false
  drag={id:e.pointerId,x,y,startX:e.clientX,startY:e.clientY}
}
canvas.onpointermove = e=>{
  if(!drag || drag.id!==e.pointerId) return
  const dx=e.clientX-drag.startX, dy=e.clientY-drag.startY
  if(!moved && Math.hypot(dx,dy)<6) return
  moved=true
  canvas.setPointerCapture(e.pointerId)
  x=drag.x+dx; y=drag.y+dy
  paint()
}
window.onpointerup = window.onpointercancel = e=>{if(drag?.id===e.pointerId) drag=null}
document.querySelectorAll('.work').forEach(button=>{
  button.onclick = e=>{
    if(moved && e.detail) return
    $('#project').textContent=button.querySelector('b').textContent
    video.src='../assets/video/'+button.dataset.demo
    modal.showModal()
    video.play().catch(()=>{})
  }
  button.onfocus = ()=>{if(button.matches(':focus-visible') && body.dataset.scene==='board') fit()}
})
$('dialog button').onclick=()=>modal.close()
modal.onclose=()=>{video.pause();video.removeAttribute('src');video.load()}
