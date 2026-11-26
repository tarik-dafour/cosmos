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
  lerp: 0.08,
  smoothWheel: true,
  syncTouch: true
})
window.__lenis = lenis
window.__xp = experience

ui.bindCursor()

const replay = document.getElementById('replay')
replay.addEventListener('click', () => {
  lenis.scrollTo(0, { duration: 2.2 })
})

ui.railDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const index = Number(dot.dataset.target)
    const target = document.getElementById(`ch-${index}`)
    if (target) lenis.scrollTo(target, { duration: 1.7, offset: 0 })
  })
})

ui.soundBtn.addEventListener('click', async () => {
  const on = await audio.toggle()
  ui.soundBtn.classList.toggle('is-on', on)
  ui.soundBtn.setAttribute('aria-label', on ? 'Couper le son' : 'Activer le son')
})

const cursor = document.getElementById('cursor')
window.addEventListener('click', (e) => {
  if (e.target.closest('button, a, .chapter-inner')) return
  const hit = experience.pick()
  if (!hit) return
  const target = document.getElementById(`ch-${hit.chapter}`)
  if (target) lenis.scrollTo(target, { duration: 1.6 })
})
window.addEventListener('mousemove', () => {
  const hit = experience.pick()
  cursor.classList.toggle('is-hover', Boolean(hit))
  if (hit && experience.progress > 0.24 && experience.progress < 0.4) {
    document.getElementById('caption-name').textContent = hit.label
    document.getElementById('caption-meta').textContent = 'Cliquer pour approcher'
  }
})

const getScrollProgress = () => {
  const limit = Math.max(1, lenis.limit)
  return Math.max(0, Math.min(1, lenis.scroll / limit))
}

const getChapterIndex = (progress) => {
  return Math.round(progress * (CHAPTERS.length - 1))
}

let lastChapter = -1

const frame = (time) => {
  lenis.raf(time)
  const t = getScrollProgress()
  const chapter = getChapterIndex(t)
  experience.setProgress(t)
  experience.setChapter(chapter)
  ui.setProgress(t)
  if (chapter !== lastChapter) {
    ui.setChapter(chapter, (i) => {
      if (experience.shouldFlash(i)) ui.bangFlash()
      audio.pulse()
    })
    lastChapter = chapter
  }
  experience.tick(0.016)
  requestAnimationFrame(frame)
}

const boot = async () => {
  let value = 0
  await new Promise((resolve) => {
    const step = () => {
      value += 0.016 + Math.random() * 0.035
      ui.setLoader(Math.min(1, value))
      if (value < 1) requestAnimationFrame(step)
      else resolve()
    }
    step()
  })
  ui.setLoader(1)
  await new Promise((r) => setTimeout(r, 380))
  ui.hideLoader()
  ui.setChapter(0)
  lastChapter = 0
  requestAnimationFrame(frame)
}

boot()
