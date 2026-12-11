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

  const filmOf = (index = current) => {
    const el = chapters[index]
    if (!el?.classList.contains('film')) return { video: null, button: null }
    return {
      video: el.querySelector('video'),
      button: el.querySelector('.film-play')
    }
  }

  const stopAllFilms = () => {
    chapters.forEach((el) => {
      if (!el.classList.contains('film')) return
      const video = el.querySelector('video')
      const button = el.querySelector('.film-play')
      if (video && !video.paused) video.pause()
      button?.classList.remove('is-on')
    })
  }

  const playFilm = async (index = current) => {
    const { video, button } = filmOf(index)
    if (!video) return
    video.volume = 1
    button?.classList.remove('is-on')
    const start = async (withSound) => {
      video.muted = !withSound
      await video.play()
    }
    try {
      await start(true)
    } catch {
      try {
        await start(false)
      } catch {
        button?.classList.add('is-on')
      }
    }
  }

  const unlockFilmSound = () => {
    const { video, button } = filmOf(current)
    if (!video) return
    video.muted = false
    video.volume = 1
    if (video.paused) playFilm(current)
    button?.classList.remove('is-on')
  }

  window.addEventListener('pointerdown', unlockFilmSound, { capture: true })
  window.addEventListener('keydown', unlockFilmSound, { capture: true })

  chapters.forEach((el, i) => {
    if (!el.classList.contains('film')) return
    el.querySelector('video')?.addEventListener('click', () => playFilm(i))
    el.querySelector('.film-play')?.addEventListener('click', () => playFilm(i))
  })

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
    document.body.classList.toggle('is-cover', index === 0)
    const onFilm = chapters[index]?.classList.contains('film')
    document.body.classList.toggle('is-film', Boolean(onFilm))
    stopAllFilms()
    if (onFilm) {
      const { video } = filmOf(index)
      if (video) video.currentTime = 0
      playFilm(index)
    }
    const data = CHAPTERS[index]
    if (data) {
      hudChapter.textContent = data.label
      captionName.textContent = data.caption[0]
      captionMeta.textContent = data.caption[1]
      caption.classList.toggle('is-on', index !== 0 && !onFilm)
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
    const hoverables = document.querySelectorAll('button, .replay, a')
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'))
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'))
    })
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
    chapters,
    playFilm
  }
}
