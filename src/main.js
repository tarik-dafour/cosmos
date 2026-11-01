import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { createExperience } from './experience.js'
import { createUI } from './ui.js'
import { createAudio } from './audio.js'
import { CHAPTERS } from './data.js'

const canvas = document.getElementById('webgl')
const ui = createUI()
const audio = createAudio()
const experience = createExperience(canvas)

const lenis = new Lenis({
  lerp: 0.09,
  smoothWheel: true,
  syncTouch: true
})
window.__lenis = lenis
window.__xp = experience

ui.bindCursor()

const replay = document.getElementById('replay')
if (replay) {
  replay.addEventListener('click', () => {
    if (outroVideo) {
      outroVideo.pause()
      outroVideo.currentTime = 0
    }
    lenis.scrollTo(0, { duration: 2.2 })
  })
}

ui.railDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const index = Number(dot.dataset.target)
    const target = document.getElementById(`ch-${index}`)
    if (target) lenis.scrollTo(target, { duration: 1.5, offset: 0 })
  })
})

ui.soundBtn.addEventListener('click', async () => {
  const on = await audio.toggle()
  ui.soundBtn.classList.toggle('is-on', on)
  ui.soundBtn.setAttribute('aria-label', on ? 'Couper le son' : 'Activer le son')
})

const getScrollProgress = () => {
  const limit = Math.max(1, lenis.limit)
  return Math.max(0, Math.min(1, lenis.scroll / limit))
}

const getChapterIndex = (progress) => {
  return Math.round(progress * (CHAPTERS.length - 1))
}

let lastChapter = -1

const outroVideo = document.getElementById('outro-video')
const unmuteBtn = document.getElementById('video-unmute-btn')

const updateUnmuteBtn = () => {
  if (!unmuteBtn || !outroVideo) return
  if (!outroVideo.muted && !outroVideo.paused) {
    unmuteBtn.classList.add('is-hidden')
  } else if (outroVideo.muted && !outroVideo.paused) {
    unmuteBtn.classList.remove('is-hidden')
  } else if (outroVideo.paused) {
    unmuteBtn.classList.add('is-hidden')
  }
}

if (unmuteBtn && outroVideo) {
  unmuteBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    outroVideo.muted = false
    outroVideo.play().catch(() => {})
    unmuteBtn.classList.add('is-hidden')
    audio.duck?.(true)
  })
}

if (outroVideo) {
  outroVideo.addEventListener('play', () => {
    updateUnmuteBtn()
    if (!outroVideo.muted) audio.duck?.(true)
  })
  outroVideo.addEventListener('pause', () => {
    updateUnmuteBtn()
    audio.duck?.(false)
  })
  outroVideo.addEventListener('volumechange', () => {
    updateUnmuteBtn()
    if (outroVideo.muted || outroVideo.paused) {
      audio.duck?.(false)
    } else {
      audio.duck?.(true)
    }
  })
}

let isPlayingOutro = false

const playOutroVideo = async () => {
  if (!outroVideo) return
  if (outroVideo.ended || outroVideo.currentTime >= (outroVideo.duration || 12) - 0.3) {
    outroVideo.currentTime = 0
  }
  try {
    await outroVideo.play()
    updateUnmuteBtn()
  } catch (err) {
    // Autoplay blocked with audio by browser -> play muted automatically without click
    outroVideo.muted = true
    try {
      await outroVideo.play()
      updateUnmuteBtn()
    } catch (e) {
      console.warn('Autoplay error:', e)
    }
  }
}

const stopOutroVideo = () => {
  if (!outroVideo) return
  if (!outroVideo.paused) {
    outroVideo.pause()
  }
  updateUnmuteBtn()
}

// IntersectionObserver triggers as soon as outro section scrolls into view
const outroSection = document.getElementById('ch-7')
if (outroSection && outroVideo) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.22) {
          if (!isPlayingOutro) {
            isPlayingOutro = true
            playOutroVideo()
          }
        } else if (!entry.isIntersecting || entry.intersectionRatio < 0.08) {
          if (isPlayingOutro) {
            isPlayingOutro = false
            stopOutroVideo()
          }
        }
      })
    },
    { threshold: [0, 0.08, 0.22, 0.5] }
  )
  observer.observe(outroSection)
}

const frame = (time) => {
  lenis.raf(time)
  const t = getScrollProgress()
  const chapter = getChapterIndex(t)
  experience.setProgress(t)
  experience.setChapter(chapter)
  ui.setProgress(t)
  if (chapter !== lastChapter) {
    ui.setChapter(chapter, () => audio.pulse(chapter))
    audio.setChapter?.(chapter)
    if (outroVideo) {
      if (chapter === 7) {
        if (!isPlayingOutro) {
          isPlayingOutro = true
          playOutroVideo()
        }
      } else {
        if (isPlayingOutro) {
          isPlayingOutro = false
          stopOutroVideo()
        }
      }
    }
    lastChapter = chapter
  }
  experience.tick(0.016)
  requestAnimationFrame(frame)
}

const preload = () => {
  const srcs = ['/bg/bg-intro.jpg']
  return Promise.all(
    srcs.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image()
          img.onload = resolve
          img.onerror = resolve
          img.src = src
        })
    )
  )
}

const boot = async () => {
  let value = 0
  const load = preload()
  await new Promise((resolve) => {
    const step = () => {
      value += 0.024 + Math.random() * 0.035
      ui.setLoader(Math.min(0.92, value))
      if (value < 0.92) requestAnimationFrame(step)
      else resolve()
    }
    step()
  })
  await load
  ui.setLoader(1)
  await new Promise((r) => setTimeout(r, 280))
  ui.hideLoader()
  ui.setChapter(0)
  lastChapter = 0
  requestAnimationFrame(frame)
}

boot()
