const menu = document.querySelector('.menu')
const nav = document.querySelector('nav')
const links = Array.from(nav.querySelectorAll('a'))

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
  menu.querySelector('.lucide-menu').style.display = open ? 'none' : ''
  menu.querySelector('.lucide-x').style.display = open ? 'block' : 'none'
}
setMenu(false)
menu.onclick = () => setMenu(!nav.classList.contains('open'))
nav.onclick = () => setMenu(false)
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setMenu(false)
})

function highlightSection() {
  let active = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top < 160).pop() || links[0]
  if (scrollY + innerHeight >= document.body.scrollHeight - 10) active = links.at(-1)
  for (const link of links) {
    link.classList.toggle('active', link === active)
    if (link === active) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', highlightSection, {passive:true})
window.addEventListener('load', highlightSection)


const modal = document.querySelector('dialog')
const enlarged = modal.querySelector('img')
document.querySelectorAll('.diagram, .photos button').forEach(button => {
  button.onclick = () => {
    const image = button.querySelector('img')
    enlarged.src = image.src
    enlarged.alt = image.alt
    modal.showModal()
  }
})
modal.querySelector('button').onclick = () => modal.close()
modal.onclick = event => { if (event.target === modal) modal.close() }

document.querySelectorAll('.play').forEach(button => {
  button.addEventListener('click', () => {
    const frame = document.createElement('iframe')
    frame.title = button.getAttribute('aria-label')
    frame.allow = 'autoplay; fullscreen; picture-in-picture'
    frame.allowFullscreen = true
    frame.src = button.dataset.url
    button.replaceWith(frame)
    frame.focus()
  })
})
modal.addEventListener('close',()=>modal.classList.remove('zoom'))
enlarged.addEventListener('click',()=>modal.classList.toggle('zoom'))
