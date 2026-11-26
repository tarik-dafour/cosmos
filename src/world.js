import * as THREE from 'three'
import { PLANETS } from './data.js'
import {
  PLANET_VERT,
  PLANET_FRAG,
  SUN_VERT,
  SUN_FRAG,
  ATMO_VERT,
  ATMO_FRAG,
  DISK_VERT,
  DISK_FRAG,
  RING_FRAG,
  CLOUD_VERT,
  CLOUD_FRAG
} from './shaders.js'

const LOW = window.innerWidth < 820 || /Mobi|Android/i.test(navigator.userAgent)

const VEC3 = (hex) => new THREE.Color(hex)

function planetMaterial(cfg, type) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorA: { value: VEC3(cfg.colors[0]) },
      uColorB: { value: VEC3(cfg.colors[1]) },
      uColorC: { value: VEC3(cfg.colors[2]) },
      uColorD: { value: VEC3(cfg.colors[3]) },
      uTime: { value: 0 },
      uType: { value: type },
      uLight: { value: 0.8 }
    },
    vertexShader: PLANET_VERT,
    fragmentShader: PLANET_FRAG
  })
}

function atmosphere(radius, color, scale = 1.08) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uCam: { value: new THREE.Vector3() }
    },
    vertexShader: ATMO_VERT,
    fragmentShader: ATMO_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false
  })
  return new THREE.Mesh(new THREE.SphereGeometry(radius * scale, 64, 64), mat)
}

function makeOrbit(radius) {
  const pts = []
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius))
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts)
  return new THREE.Line(
    geo,
    new THREE.LineBasicMaterial({
      color: 0xf0c987,
      transparent: true,
      opacity: 0.12
    })
  )
}

function glowTex(stops) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  stops.forEach(([t, color]) => g.addColorStop(t, color))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

const STAR_TEX = glowTex([
  [0, 'rgba(255,255,255,1)'],
  [0.18, 'rgba(255,244,220,0.85)'],
  [0.42, 'rgba(180,200,255,0.22)'],
  [1, 'rgba(0,0,0,0)']
])

const SUN_TEX = glowTex([
  [0, 'rgba(255,250,230,0.95)'],
  [0.22, 'rgba(255,180,70,0.45)'],
  [0.55, 'rgba(255,110,30,0.12)'],
  [1, 'rgba(0,0,0,0)']
])

function starfield(count, spread, size, color) {
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  const c = new THREE.Color(color)
  for (let i = 0; i < count; i++) {
    const r = spread * (0.18 + Math.random() ** 0.55)
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7
    pos[i * 3 + 2] = r * Math.cos(phi)
    const warm = Math.random()
    const tint = warm > 0.82 ? new THREE.Color(0xffd7a1) : warm < 0.18 ? new THREE.Color(0xa8c6ff) : c
    const t = 0.45 + Math.random() * 0.55
    col[i * 3] = tint.r * t
    col[i * 3 + 1] = tint.g * t
    col[i * 3 + 2] = tint.b * t
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size,
      map: STAR_TEX,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    })
  )
}

function nebula(count = 380) {
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  const palettes = [0x6a4dff, 0x2ec5c0, 0xc45cff, 0xff7a4a, 0x3d6bff]
  for (let i = 0; i < count; i++) {
    const cluster = i % 5
    const base = new THREE.Vector3(
      Math.cos(cluster * 1.7) * 40,
      Math.sin(cluster * 0.9) * 12,
      Math.sin(cluster * 1.3) * 36
    )
    pos[i * 3] = base.x + (Math.random() - 0.5) * 48
    pos[i * 3 + 1] = base.y + (Math.random() - 0.5) * 22
    pos[i * 3 + 2] = base.z + (Math.random() - 0.5) * 48
    const c = new THREE.Color(palettes[cluster])
    col[i * 3] = c.r
    col[i * 3 + 1] = c.g
    col[i * 3 + 2] = c.b
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 18,
      map: glowTex([
        [0, 'rgba(255,255,255,0.35)'],
        [0.4, 'rgba(255,255,255,0.08)'],
        [1, 'rgba(0,0,0,0)']
      ]),
      vertexColors: true,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    })
  )
}

function galaxy(count = LOW ? 7000 : 14000) {
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  const arms = 4
  for (let i = 0; i < count; i++) {
    const arm = i % arms
    const radius = Math.pow(Math.random(), 0.55) * 28
    const spin = radius * 0.55
    const a = (arm / arms) * Math.PI * 2 + spin + (Math.random() - 0.5) * 0.35
    const x = Math.cos(a) * radius + (Math.random() - 0.5) * 1.4
    const z = Math.sin(a) * radius + (Math.random() - 0.5) * 1.4
    const y = (Math.random() - 0.5) * (1.6 - radius * 0.04)
    pos[i * 3] = x
    pos[i * 3 + 1] = y
    pos[i * 3 + 2] = z
    const warm = radius < 6
    const c = warm
      ? new THREE.Color().setHSL(0.08, 0.75, 0.62)
      : new THREE.Color().setHSL(0.62 + Math.random() * 0.1, 0.55, 0.62)
    col[i * 3] = c.r
    col[i * 3 + 1] = c.g
    col[i * 3 + 2] = c.b
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.85,
      map: STAR_TEX,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  )
  pts.rotation.x = 0.45
  const core = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: SUN_TEX,
      color: 0xffd9a0,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.9
    })
  )
  core.scale.set(8, 8, 1)
  const wrap = new THREE.Group()
  wrap.add(pts, core)
  wrap.rotation.x = 0.45
  pts.rotation.x = 0
  wrap.userData.points = pts
  wrap.userData.core = core
  return wrap
}

function bangCloud(count = 6000) {
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(count * 3)
  const seed = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const d = Math.random()
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    pos[i * 3] = Math.sin(phi) * Math.cos(theta) * d
    pos[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * d
    pos[i * 3 + 2] = Math.cos(phi) * d
    seed[i] = Math.random()
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color: 0xffc27a,
      map: STAR_TEX,
      size: 0.16,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  )
  pts.userData.base = pos.slice(0)
  return pts
}

function asteroids() {
  const group = new THREE.Group()
  const geo = new THREE.IcosahedronGeometry(1, 1)
  const mat = new THREE.MeshStandardMaterial({
    color: 0x8a7b6a,
    roughness: 0.92,
    metalness: 0.08,
    flatShading: true
  })
  const inner = 48
  const outer = 56
  for (let i = 0; i < (LOW ? 90 : 220); i++) {
    const mesh = new THREE.Mesh(geo, mat)
    const r = inner + Math.random() * (outer - inner)
    const a = Math.random() * Math.PI * 2
    mesh.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 1.6, Math.sin(a) * r)
    mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6)
    const s = 0.04 + Math.random() * 0.16
    mesh.scale.setScalar(s)
    mesh.userData = { r, a, speed: 0.04 + Math.random() * 0.05, wobble: Math.random() }
    group.add(mesh)
  }
  return group
}

function craft() {
  const g = new THREE.Group()
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.08, 0.42, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9d2c5, metalness: 0.7, roughness: 0.28 })
  )
  body.rotation.z = Math.PI / 2
  const dish = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 24),
    new THREE.MeshStandardMaterial({ color: 0xc0d4e8, metalness: 0.4, roughness: 0.2, side: THREE.DoubleSide })
  )
  dish.position.set(-0.05, 0.16, 0)
  dish.rotation.x = -0.8
  const boom = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.012, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x1c3a6e, metalness: 0.3, roughness: 0.4 })
  )
  boom.position.set(0.02, -0.12, 0)
  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.32, 6),
    new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.6, roughness: 0.3 })
  )
  antenna.position.set(0.22, 0.08, 0)
  g.add(body, dish, boom, antenna)
  g.scale.setScalar(1.15)
  return g
}

function moon() {
  const cfg = {
    colors: ['#6d6a66', '#cfc8be', '#9a948c', '#2a2724']
  }
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 64, 64), planetMaterial(cfg, 3))
  const pivot = new THREE.Group()
  mesh.position.set(2.35, 0.15, 0)
  pivot.add(mesh)
  pivot.userData.moon = mesh
  return pivot
}

export function createWorld(scene) {
  const objects = {}

  const starsFar = starfield(LOW ? 2800 : 6500, 260, 1.15, 0xf4efe4)
  const starsNear = starfield(LOW ? 900 : 2200, 90, 0.55, 0xc9ddff)
  const clouds = nebula(LOW ? 180 : 420)
  scene.add(starsFar, starsNear, clouds)
  objects.starsFar = starsFar
  objects.starsNear = starsNear
  objects.nebula = clouds

  const bang = bangCloud()
  scene.add(bang)
  objects.bang = bang

  const milky = galaxy()
  milky.scale.setScalar(0.001)
  if (milky.userData.points) milky.userData.points.material.opacity = 0
  if (milky.userData.core) milky.userData.core.material.opacity = 0
  scene.add(milky)
  objects.galaxy = milky

  const sunMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: SUN_VERT,
    fragmentShader: SUN_FRAG
  })
  const sun = new THREE.Mesh(new THREE.SphereGeometry(3.15, 96, 96), sunMat)
  sun.scale.setScalar(0.001)
  scene.add(sun)
  objects.sun = sun

  const corona = atmosphere(3.15, 0xffb15a, 1.16)
  corona.scale.setScalar(0.001)
  scene.add(corona)
  objects.corona = corona

  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: SUN_TEX,
      color: 0xffc27a,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.7
    })
  )
  sunHalo.scale.set(14, 14, 1)
  sun.add(sunHalo)
  objects.sunHalo = sunHalo

  const sunLight = new THREE.PointLight(0xffc27a, 0, 260, 1.4)
  scene.add(sunLight)
  objects.sunLight = sunLight

  const amb = new THREE.AmbientLight(0x1a2233, 0.35)
  scene.add(amb)
  objects.amb = amb

  const hemi = new THREE.HemisphereLight(0x8fb4ff, 0x12080a, 0.28)
  scene.add(hemi)

  objects.planets = {}
  objects.orbits = []

  Object.values(PLANETS).forEach((cfg) => {
    const type = cfg.name === 'earth' ? 0 : cfg.name === 'jupiter' ? 1 : cfg.name === 'saturn' || cfg.name === 'uranus' || cfg.name === 'neptune' ? 2 : 3
    const group = new THREE.Group()
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(cfg.radius, 80, 80), planetMaterial(cfg, type))
    mesh.rotation.z = cfg.tilt
    group.add(mesh)

    if (cfg.name === 'earth') {
      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(cfg.radius * 1.025, 64, 64),
        new THREE.ShaderMaterial({
          uniforms: { uTime: { value: 0 } },
          vertexShader: CLOUD_VERT,
          fragmentShader: CLOUD_FRAG,
          transparent: true,
          depthWrite: false
        })
      )
      group.add(clouds)
      const atmo = atmosphere(cfg.radius, 0x6ec6ff, 1.06)
      group.add(atmo)
      group.userData.clouds = clouds
      group.userData.atmo = atmo
      const luna = moon()
      group.add(luna)
      group.userData.luna = luna
    }

    if (cfg.name === 'venus') {
      group.add(atmosphere(cfg.radius, 0xffd9a0, 1.08))
    }

    if (cfg.name === 'mars') {
      group.add(atmosphere(cfg.radius, 0xff7a4a, 1.07))
    }

    if (cfg.name === 'jupiter') {
      group.add(atmosphere(cfg.radius, 0xffc08a, 1.06))
    }

    if (cfg.name === 'saturn') {
      const ringGeo = new THREE.RingGeometry(cfg.radius * 1.4, cfg.radius * 2.5, 128)
      const pos = ringGeo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const y = pos.getY(i)
        ringGeo.attributes.uv.setXY(i, Math.hypot(x, y) / (cfg.radius * 2.5), 0)
      }
      const ring = new THREE.Mesh(
        ringGeo,
        new THREE.ShaderMaterial({
          uniforms: { uTime: { value: 0 } },
          vertexShader: DISK_VERT,
          fragmentShader: RING_FRAG,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      )
      ring.rotation.x = Math.PI / 2.15
      group.add(ring)
      group.userData.ring = ring
    }

    if (cfg.name === 'uranus' || cfg.name === 'neptune') {
      group.add(atmosphere(cfg.radius, cfg.name === 'uranus' ? 0x9ef0ea : 0x4d7dff, 1.1))
    }

    group.userData.cfg = cfg
    group.userData.mesh = mesh
    group.userData.angle = cfg.phase
    group.position.set(Math.cos(cfg.phase) * cfg.orbit, 0, Math.sin(cfg.phase) * cfg.orbit)
    mesh.userData.planet = cfg.name
    group.visible = false
    scene.add(group)
    objects.planets[cfg.name] = group

    const orbit = makeOrbit(cfg.orbit)
    orbit.visible = false
    scene.add(orbit)
    objects.orbits.push(orbit)
  })

  const belt = asteroids()
  belt.visible = false
  scene.add(belt)
  objects.belt = belt

  const holeRoot = new THREE.Group()
  holeRoot.position.set(52, -2, 142)
  const hole = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 64, 64),
    new THREE.MeshBasicMaterial({ color: 0x000000 })
  )
  const photon = new THREE.Mesh(
    new THREE.TorusGeometry(3.15, 0.045, 16, 80),
    new THREE.MeshBasicMaterial({ color: 0xffe6b8 })
  )
  photon.rotation.x = Math.PI / 2
  const disk = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 9.2, 96),
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: DISK_VERT,
      fragmentShader: DISK_FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  )
  disk.rotation.x = Math.PI / 2.08
  const holeGlow = atmosphere(2.6, 0xff7a32, 1.55)
  const holeHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: SUN_TEX,
      color: 0xff8a3a,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.8
    })
  )
  holeHalo.scale.set(18, 10, 1)
  holeRoot.add(hole, photon, disk, holeGlow, holeHalo)
  objects.holeHalo = holeHalo
  holeRoot.visible = false
  scene.add(holeRoot)
  objects.hole = holeRoot
  objects.disk = disk
  objects.photon = photon

  const probe = craft()
  probe.position.set(138, 3.2, 8)
  probe.visible = false
  scene.add(probe)
  objects.probe = probe

  objects.sunGlow = new THREE.PointLight(0xffaa55, 0, 40)
  objects.sun.add(objects.sunGlow)

  return objects
}

export function updateWorld(objects, time, camera, progress) {
  objects.sun.material.uniforms.uTime.value = time
  if (objects.disk.visible || objects.hole.visible) {
    objects.disk.material.uniforms.uTime.value = time
  }
  objects.starsFar.rotation.y = time * 0.002
  objects.starsNear.rotation.y = time * -0.004
  if (objects.nebula) objects.nebula.rotation.y = time * 0.008
  objects.galaxy.rotation.y = time * 0.03

  const sunPos = objects.sun.position
  Object.values(objects.planets).forEach((p) => {
    const cfg = p.userData.cfg
    p.userData.angle += cfg.speed * 0.0032
    if (progress > 0.22 && progress < 0.88) {
      p.position.x = Math.cos(p.userData.angle) * cfg.orbit
      p.position.z = Math.sin(p.userData.angle) * cfg.orbit
    }
    p.userData.mesh.rotation.y += cfg.spin * 0.02
    p.userData.mesh.material.uniforms.uTime.value = time
    const toSun = sunPos.clone().sub(p.position).normalize()
    const toCam = camera.position.clone().sub(p.position).normalize()
    p.userData.mesh.material.uniforms.uLight.value = Math.max(0.12, toSun.dot(toCam) * 0.35 + 0.7)
    if (p.userData.clouds) {
      p.userData.clouds.rotation.y += 0.0034
      if (p.userData.clouds.material.uniforms) {
        p.userData.clouds.material.uniforms.uTime.value = time
      }
    }
    if (p.userData.luna) {
      p.userData.luna.rotation.y += 0.01
      p.userData.luna.userData.moon.material.uniforms.uTime.value = time
    }
    if (p.userData.ring) p.userData.ring.material.uniforms.uTime.value = time
    if (p.userData.atmo) p.userData.atmo.material.uniforms.uCam.value.copy(camera.position)
  })

  objects.corona.material.uniforms.uCam.value.copy(camera.position)
  objects.corona.position.copy(objects.sun.position)

  if (objects.belt.visible) {
    objects.belt.children.forEach((m) => {
      m.userData.a += m.userData.speed * 0.004
      m.position.x = Math.cos(m.userData.a) * m.userData.r
      m.position.z = Math.sin(m.userData.a) * m.userData.r
      m.rotation.x += 0.004
      m.rotation.y += 0.003
    })
  }

  if (objects.probe.visible) {
    objects.probe.position.x += Math.sin(time * 0.4) * 0.002
    objects.probe.lookAt(objects.sun.position)
  }

  if (objects.hole.visible) {
    objects.photon.rotation.z = time * 0.35
    objects.disk.rotation.z = time * 0.12
  }
}
