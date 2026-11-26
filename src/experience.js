import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { GRAIN_VERT, GRAIN_FRAG } from './shaders.js'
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
  { cam: [0.8, 0.6, 36], look: [0, 0, 0], fov: 48, bloom: 0.32, sun: 0.08, galaxy: 0, bang: 0, system: 0, hole: 0 },
  { cam: [4, 3.2, 48], look: [0, 0, 0], fov: 52, bloom: 0.55, sun: 0.03, galaxy: 0, bang: 1, system: 0, hole: 0 },
  { cam: [18, 22, 46], look: [0, 0, 0], fov: 44, bloom: 0.38, sun: 0.08, galaxy: 1, bang: 0.05, system: 0, hole: 0 },
  { cam: [8, 3.4, 26], look: [0, 0, 0], fov: 40, bloom: 0.55, sun: 1, galaxy: 0.08, bang: 0, system: 0.12, hole: 0 },
  { cam: [22, 36, 96], look: [0, 0, 0], fov: 50, bloom: 0.36, sun: 1, galaxy: 0.04, bang: 0, system: 1, hole: 0 },
  { target: 'mercury', distance: 3.4, lift: 1.1, fov: 38, bloom: 0.32, sun: 0.7, system: 1, hole: 0 },
  { target: 'venus', distance: 4.2, lift: 1.3, fov: 38, bloom: 0.34, sun: 0.7, system: 1, hole: 0 },
  { target: 'earth', distance: 5.2, lift: 1.7, fov: 36, bloom: 0.3, sun: 0.65, system: 1, hole: 0, lookLift: 0.1 },
  { target: 'moon', fov: 32, bloom: 0.26, sun: 0.6, system: 1, hole: 0 },
  { target: 'mars', distance: 3.8, lift: 1.3, fov: 36, bloom: 0.3, sun: 0.6, system: 1, hole: 0 },
  { target: 'jupiter', distance: 10.5, lift: 3.2, fov: 40, bloom: 0.32, sun: 0.55, system: 1, hole: 0 },
  { target: 'saturn', distance: 11.5, lift: 4.2, fov: 40, bloom: 0.32, sun: 0.5, system: 1, hole: 0 },
  { pair: ['uranus', 'neptune'], offset: [12, 7, 20], fov: 42, bloom: 0.3, sun: 1, system: 1, hole: 0 },
  { target: 'hole', offset: [3.8, 2.6, 11], fov: 42, bloom: 0.52, sun: 0.35, system: 0.2, hole: 1 },
  { cam: [52, 78, 200], look: [18, 0, 0], fov: 50, bloom: 0.34, sun: 0.65, system: 0.5, hole: 0.3, galaxy: 0.35 }
]

export function createExperience(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.88

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x05060c, 0.0009)
  scene.background = new THREE.Color(0x05060c)

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 800)
  camera.position.set(0, 0.4, 42)

  const objects = createWorld(scene)

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0 })
  )
  scene.add(core)
  objects.core = core

  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.38, 0.45, 0.72)
  composer.addPass(bloom)
  const grain = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 }
    },
    vertexShader: GRAIN_VERT,
    fragmentShader: GRAIN_FRAG
  })
  composer.addPass(grain)
  composer.addPass(new OutputPass())

  const pointer = { x: 0, y: 0 }
  const raycaster = new THREE.Raycaster()
  window.addEventListener('mousemove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
  })

  let progress = 0
  let chapter = 0
  let bangFired = false

  const applyProgress = (t, time) => {
    progress = clamp(t, 0, 1)
    const scaled = progress * (SHOTS.length - 1)
    const i = Math.min(Math.floor(scaled), SHOTS.length - 2)
    const local = scaled - i
    const f = smooth(Math.max(0, (local - 0.68) / 0.32))
    const a = SHOTS[i]
    const b = SHOTS[i + 1]
    const look = mixShot(a, b, f, objects, camera)
    if ((a.target === 'hole' || b.target === 'hole') && objects.hole.visible) {
      const pull = a.target === 'hole' ? 1 : Math.min(1, f * 2.2)
      look.lerp(objects.hole.position, pull)
    }

    camera.position.x += pointer.x * 0.55
    camera.position.y += pointer.y * 0.32
    camera.lookAt(look)
    camera.fov = lerp(a.fov, b.fov, f)
    camera.updateProjectionMatrix()
    bloom.strength = lerp(a.bloom, b.bloom, f)
    bloom.threshold = 0.68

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

    const bang = lerp(a.bang ?? 0, b.bang ?? 0, f)
    updateBang(objects, bang)
    core.material.opacity = bang * 0.95
    core.scale.setScalar(0.2 + bang * 2.8)

    const system = lerp(a.system ?? 0, b.system ?? 0, f)
    const showSystem = system > 0.08
    Object.values(objects.planets).forEach((p) => {
      p.visible = showSystem
      p.scale.setScalar(Math.max(0.001, system))
    })
    objects.orbits.forEach((o) => {
      o.visible = system > 0.55 && system < 1.01 && progress > 0.26 && progress < 0.38
      o.material.opacity = clamp((system - 0.55) * 0.4, 0, 0.16)
    })
    objects.belt.visible = system > 0.35 && progress > 0.3 && progress < 0.86
    objects.belt.traverse((child) => {
      if (child.material && child.material.opacity !== undefined) child.material.opacity = system
    })

    const hole = lerp(a.hole ?? 0, b.hole ?? 0, f)
    objects.hole.visible = hole > 0.05
    objects.hole.scale.setScalar(Math.max(0.001, hole))
    objects.probe.visible = progress > 0.78 && progress < 0.9

    scene.fog.density = lerp(0.0012, 0.0024, Math.abs(0.5 - progress) * 0.4)
    updateWorld(objects, time, camera, progress)
  }

  const updateBang = (obj, amount) => {
    const attr = obj.bang.geometry.attributes.position
    const base = obj.bang.userData.base
    const expand = 0.4 + amount * 26
    for (let i = 0; i < attr.count; i++) {
      const j = i * 3
      attr.array[j] = base[j] * expand
      attr.array[j + 1] = base[j + 1] * expand
      attr.array[j + 2] = base[j + 2] * expand
    }
    attr.needsUpdate = true
    obj.bang.material.opacity = amount * 0.85
    obj.bang.material.size = 0.05 + amount * 0.08
    obj.bang.visible = amount > 0.02
    obj.bang.rotation.y += 0.002
  }

  const onResize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    composer.setSize(w, h)
    bloom.setSize(w, h)
  }
  window.addEventListener('resize', onResize)

  let time = 0
  const tick = (dt) => {
    time += dt
    grain.uniforms.uTime.value = time
    applyProgress(progress, time)
    composer.render()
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
    shouldFlash(i) {
      if (i === 1 && !bangFired) {
        bangFired = true
        return true
      }
      return false
    },
    tick,
    pick() {
      if (progress < 0.24 || progress > 0.86) return null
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
  mercury: { name: 'mercury', label: 'Mercure', chapter: 5 },
  venus: { name: 'venus', label: 'Vénus', chapter: 6 },
  earth: { name: 'earth', label: 'Terre', chapter: 7 },
  mars: { name: 'mars', label: 'Mars', chapter: 9 },
  jupiter: { name: 'jupiter', label: 'Jupiter', chapter: 10 },
  saturn: { name: 'saturn', label: 'Saturne', chapter: 11 },
  uranus: { name: 'uranus', label: 'Uranus', chapter: 12 },
  neptune: { name: 'neptune', label: 'Neptune', chapter: 12 }
}
