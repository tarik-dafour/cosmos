import gsap from 'gsap'
import { CHAPTERS, LOADER_LINES } from './data.js'

export function createUI() {
  const loader = document.getElementById('loader')
  const fill = document.getElementById('loader-fill')
  const pct = document.getElementById('loader-pct')
  const status = document.getElementById('loader-status')
  const hudChapter = document.getElementById('hud-chapter')
  const progressFill = document.getElementById('progress-fill')
  const caption = document.getElementById('caption')
  const captionName = document.getElementById('caption-name')
  const captionMeta = document.getElementById('caption-meta')
  const railDots = [...document.querySelectorAll('.rail-dot')]
  const chapters = [...document.querySelectorAll('.chapter')]
  const cursor = document.getElementById('cursor')
  const flash = document.getElementById('flash')
  const soundBtn = document.getElementById('sound-btn')

  let current = -1
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }

  const setLoader = (value) => {
    const v = Math.max(0, Math.min(1, value))
    fill.style.width = `${v * 100}%`
    pct.textContent = String(Math.round(v * 100)).padStart(2, '0')
    status.textContent = LOADER_LINES[Math.min(LOADER_LINES.length - 1, Math.floor(v * LOADER_LINES.length))]
  }

  const hideLoader = () => {
    loader.classList.add('is-done')
    document.body.classList.add('is-ready')
  }

  const setChapter = (index, onChange) => {
    if (index === current) return
    current = index
    chapters.forEach((el, i) => el.classList.toggle('is-on', i === index))
    railDots.forEach((el, i) => el.classList.toggle('is-active', i === index))
    const data = CHAPTERS[index]
    if (data) {
      hudChapter.textContent = data.label
      captionName.textContent = data.caption[0]
      captionMeta.textContent = data.caption[1]
      caption.classList.add('is-on')
    }
    onChange?.(index)
  }

  const setProgress = (t) => {
    progressFill.style.width = `${t * 100}%`
  }

  const bangFlash = () => {
    gsap.fromTo(flash, { opacity: 0 }, { opacity: 0.55, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' })
  }

  const bindCursor = () => {
    const touch = matchMedia('(pointer: coarse)').matches
    if (touch) {
      document.body.classList.add('is-touch')
      return
    }
    window.addEventListener('mousemove', (e) => {
      mouse.tx = e.clientX
      mouse.ty = e.clientY
    })
    const hoverables = document.querySelectorAll('button, .replay, a, .member-name')
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'))
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'))
    })
    const videoCard = document.querySelector('.video-card')
    if (videoCard) {
      videoCard.addEventListener('mouseenter', () => {
        cursor.style.opacity = '0'
      })
      videoCard.addEventListener('mouseleave', () => {
        cursor.style.opacity = '1'
      })
    }
    const tick = () => {
      mouse.x += (mouse.tx - mouse.x) * 0.18
      mouse.y += (mouse.ty - mouse.y) * 0.18
      cursor.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`
      requestAnimationFrame(tick)
    }
    tick()
  }

  return {
    setLoader,
    hideLoader,
    setChapter,
    setProgress,
    bangFlash,
    bindCursor,
    railDots,
    soundBtn,
    chapters
  }
}
