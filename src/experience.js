import * as THREE from 'three'
import { createWorld, updateWorld } from './world.js'

const TMP = new THREE.Vector3()
const TMP2 = new THREE.Vector3()
const CAM = new THREE.Vector3()
const LOOK = new THREE.Vector3()
const CAM_B = new THREE.Vector3()
const LOOK_B = new THREE.Vector3()

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v))
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function smooth(t) {
  return t * t * (3 - 2 * t)
}

function mixShot(a, b, t, objects, camera) {
  resolveShot(a, objects, CAM, LOOK)
  resolveShot(b, objects, CAM_B, LOOK_B)
  camera.position.lerpVectors(CAM, CAM_B, t)
  TMP.lerpVectors(LOOK, LOOK_B, t)
  return TMP
}

function resolveShot(shot, objects, camOut, lookOut) {
  if (shot.pair) {
    const a = objects.planets[shot.pair[0]].position
    const b = objects.planets[shot.pair[1]].position
    lookOut.copy(a).add(b).multiplyScalar(0.5)
    camOut.copy(lookOut).add(TMP2.set(...shot.offset))
    return
  }
  if (shot.target === 'moon') {
    const earth = objects.planets.earth
    earth.userData.luna.userData.moon.getWorldPosition(lookOut)
    const outward = lookOut.clone().normalize().multiplyScalar(1.8)
    camOut.copy(lookOut).add(outward)
    camOut.y += 0.45
    return
  }
  if (shot.target === 'hole') {
    lookOut.copy(objects.hole.position)
    camOut.copy(lookOut).add(TMP2.set(...shot.offset))
    return
  }
  if (shot.target === 'creatures') {
    lookOut.copy(objects.creatures.position)
    lookOut.y += 0.6
    camOut.copy(lookOut).add(TMP2.set(...shot.offset))
    return
  }
  if (shot.target === 'station') {
    lookOut.copy(objects.station.position)
    if (shot.lookOffset) lookOut.add(TMP2.set(...shot.lookOffset))
    camOut.copy(objects.station.position).add(TMP2.set(...shot.offset))
    return
  }
  if (shot.target === 'probe') {
    lookOut.copy(objects.probe.position)
    camOut.copy(lookOut).add(TMP2.set(...shot.offset))
    return
  }
  if (shot.target && objects.planets[shot.target]) {
    const p = objects.planets[shot.target].position
    lookOut.copy(p)
    if (shot.lookLift) lookOut.y += shot.lookLift
    const dist = shot.distance || 5.4
    const radial = p.lengthSq() > 0.01 ? p.clone().normalize() : TMP2.set(1, 0, 0)
    camOut.copy(p).addScaledVector(radial, dist)
    camOut.y += shot.lift ?? 1.6
    return
  }
  camOut.set(...shot.cam)
  lookOut.set(...shot.look)
}

const SHOTS = [
  { cam: [8, 4, 22], look: [0, 0.4, 0], fov: 46, sun: 0.35, galaxy: 0, bang: 0, system: 0.45, hole: 0, creatures: 0, life: 0 },
  { cam: [12, 6, 32], look: [0, 0.3, 0], fov: 46, sun: 0.65, galaxy: 0, bang: 0, system: 0.6, hole: 0, creatures: 0, life: 0 },
  { cam: [20, 22, 72], look: [0, 0, 0], fov: 48, sun: 1, galaxy: 0, bang: 0, system: 1, hole: 0, creatures: 0, life: 0 },
  { target: 'earth', distance: 6.2, lift: 2.2, fov: 38, sun: 0.45, galaxy: 0, bang: 0, system: 1, hole: 0, creatures: 0.85, life: 0 },
  { target: 'station', offset: [3.4, 1.8, 8.6], lookOffset: [-2.1, 0.15, 0], fov: 36, sun: 0, galaxy: 0, bang: 0, system: 0, hole: 0, creatures: 0, life: 1 },
  { cam: [24, 28, 88], look: [2, 0.8, 0], fov: 48, sun: 0.8, galaxy: 0, bang: 0, system: 0.85, hole: 0, creatures: 0, life: 0 },
  { cam: [28, 36, 114], look: [4, 1, 0], fov: 50, sun: 0.6, galaxy: 0, bang: 0, system: 0.65, hole: 0, creatures: 0, life: 0 },
  { cam: [18, 22, 82], look: [1.5, 0.5, 0], fov: 46, sun: 0.8, galaxy: 0, bang: 0, system: 0.75, hole: 0, creatures: 0, life: 0 }
]

export function createExperience(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35))
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new THREE.Scene()
  scene.background = null

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 800)
  camera.position.set(0, 0.4, 42)

  const objects = createWorld(scene)

  const pointer = { x: 0, y: 0 }
  const raycaster = new THREE.Raycaster()
  window.addEventListener('mousemove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
  })

  let progress = 0
  let chapter = 0

  const applyProgress = (t, time) => {
    progress = clamp(t, 0, 1)
    const raw = progress * (SHOTS.length - 1)
    const i = Math.min(Math.round(raw), SHOTS.length - 2)
    const f = raw <= i ? 0 : smooth(clamp((raw - i) / 0.5, 0, 1))
    const a = SHOTS[i]
    const b = SHOTS[i + 1]
    const look = mixShot(a, b, f, objects, camera)
    if ((a.target === 'creatures' || b.target === 'creatures') && objects.creatures.visible) {
      const pull = a.target === 'creatures' ? 1 : Math.min(1, f * 2.2)
      look.lerp(objects.creatures.position, pull)
    }

    camera.position.x += pointer.x * 0.55
    camera.position.y += pointer.y * 0.32
    camera.lookAt(look)
    camera.fov = lerp(a.fov, b.fov, f)
    camera.updateProjectionMatrix()

    const sunScale = lerp(a.sun ?? 0, b.sun ?? 0, f)
    const s = Math.max(0.001, sunScale * 5.2)
    objects.sun.scale.setScalar(Math.max(0.001, sunScale))
    objects.corona.scale.setScalar(Math.max(0.001, sunScale))
    objects.sunLight.intensity = sunScale * 70
    objects.sunLight.distance = 280
    void s

    const g = lerp(a.galaxy ?? 0, b.galaxy ?? 0, f)
    objects.galaxy.scale.setScalar(Math.max(0.001, g))
    objects.galaxy.visible = g > 0.02
    if (objects.galaxy.userData.points) {
      objects.galaxy.userData.points.material.opacity = g * 0.92
    }
    if (objects.galaxy.userData.core) {
      objects.galaxy.userData.core.material.opacity = g * 0.85
    }

    const system = lerp(a.system ?? 0, b.system ?? 0, f)
    const showSystem = system > 0.08
    Object.values(objects.planets).forEach((p) => {
      p.visible = showSystem
      p.scale.setScalar(Math.max(0.001, system))
    })
    objects.orbits.forEach((o) => {
      o.visible = system > 0.6 && progress > 0.18 && progress < 0.48
      o.material.opacity = clamp((system - 0.55) * 0.4, 0, 0.16)
    })
    objects.belt.visible = false
    objects.belt.traverse((child) => {
      if (child.material && child.material.opacity !== undefined) child.material.opacity = system
    })

    const hole = lerp(a.hole ?? 0, b.hole ?? 0, f)
    objects.hole.visible = hole > 0.05
    objects.hole.scale.setScalar(Math.max(0.001, hole))
    objects.probe.visible = false

    const creatures = lerp(a.creatures ?? 0, b.creatures ?? 0, f)
    objects.creatures.visible = creatures > 0.08
    objects.creatures.scale.setScalar(Math.max(0.001, creatures))

    const life = lerp(a.life ?? 0, b.life ?? 0, f)
    objects.station.visible = life > 0.08
    objects.station.scale.setScalar(Math.max(0.001, life * 1.35))
    objects.rocket.visible = false
    objects.astronaut.visible = false

    updateWorld(objects, time, camera, progress)
  }

  const onResize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }
  window.addEventListener('resize', onResize)

  let time = 0
  const tick = (dt) => {
    time += dt
    applyProgress(progress, time)
    renderer.render(scene, camera)
  }

  return {
    camera,
    scene,
    objects,
    setProgress(t) {
      progress = t
    },
    setChapter(i) {
      chapter = i
    },
    tick,
    pick() {
      if (progress < 0.12 || progress > 0.55) return null
      raycaster.setFromCamera(pointer, camera)
      const meshes = Object.values(objects.planets)
        .filter((p) => p.visible)
        .map((p) => p.userData.mesh)
      const hits = raycaster.intersectObjects(meshes, false)
      if (!hits.length) return null
      const name = hits[0].object.userData.planet
      return PLANET_META[name] || null
    },
    get progress() {
      return progress
    },
    get chapter() {
      return chapter
    }
  }
}

const PLANET_META = {
  mercury: { name: 'mercury', label: 'Mercure', chapter: 2 },
  venus: { name: 'venus', label: 'Vénus', chapter: 2 },
  earth: { name: 'earth', label: 'Terre', chapter: 2 },
  mars: { name: 'mars', label: 'Mars', chapter: 2 },
  jupiter: { name: 'jupiter', label: 'Jupiter', chapter: 2 },
  saturn: { name: 'saturn', label: 'Saturne', chapter: 2 },
  uranus: { name: 'uranus', label: 'Uranus', chapter: 2 },
  neptune: { name: 'neptune', label: 'Neptune', chapter: 2 }
}
