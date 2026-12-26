const menu = document.querySelector('.island')
const anchors = [...menu.querySelectorAll('a')]
const sections = anchors.map(a => document.querySelector(a.hash))
const motion = matchMedia('(prefers-reduced-motion: no-preference)')

function markSection() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const index = atEnd ? sections.length - 1 :
    Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top <= 120))
  if (anchors[index].hasAttribute('aria-current')) return
  anchors.forEach(a => a.removeAttribute('aria-current'))
  anchors[index].setAttribute('aria-current', 'location')
  menu.querySelector('.island-label').textContent = anchors[index].textContent
}
markSection()
addEventListener('scroll', markSection, {passive:true})
addEventListener('click', e => {
  if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false
})
addEventListener('keydown', e => {
  if (menu.open && e.key === 'Escape') {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
const eyes = menu.querySelector('b')
addEventListener('pointermove', e => {
  if (motion.matches) eyes.style.translate = (e.clientX / innerWidth - .5)*8+'px '+(e.clientY / innerHeight - .5)*6+'px'
})
function localTime() {
  document.querySelector('time').textContent = new Date().toLocaleTimeString('en-GB', {
    hour:'2-digit', minute:'2-digit', timeZone:'Asia/Kolkata'
  }) + ' IST'
}
localTime()
setInterval(localTime, 15000)

const cards = document.querySelectorAll('.work-card')
const filters = document.querySelectorAll('.filters button')
filters.forEach((button, index) => button.addEventListener('click', () => {
  filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)))
  cards.forEach(card => card.hidden = index !== 0 && Number(card.dataset.group) !== index)
}))

const drawer = document.querySelector('dialog')
const detail = drawer.querySelector('.detail')
cards.forEach(card => {
  const button = card.querySelector('button')
  card.querySelector('.work-cover').addEventListener('click', () => {
    button.focus({preventScroll:true})
    const preview = card.querySelector('img').cloneNode()
    preview.className = 'preview'
    const body = card.querySelector('.work-card-body').cloneNode(true)
    body.className = 'copy'
    body.querySelector('h3').id = 'project-title'
    const extra = card.querySelector('template').content.cloneNode(true)
    body.prepend(extra.querySelector('p'))
    body.querySelector('.tags').before(extra)
    detail.replaceChildren(preview, body)
    drawer.dispatchEvent(new CustomEvent('projectready', {detail:card}))
    drawer.showModal()
    drawer.scrollTop = 0
  })
})
drawer.addEventListener('click', e => {
  const backdrop = e.target === drawer && e.clientX < drawer.getBoundingClientRect().left
  if (backdrop || e.target.closest('.close,a')) drawer.close()
})

if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      if (motion.matches) entry.target.animate([{opacity:0, translate:'0 15px'}, {opacity:1,translate:'0'}], {duration:480,easing:'ease-out'})
      observer.unobserve(entry.target)
    }
  })
  document.querySelectorAll('.work-card,.about-grid,.tools').forEach(el => observer.observe(el))
}
