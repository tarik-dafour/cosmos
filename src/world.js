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
  for (let i = 0; i < 0; i++) {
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

function alienBeing(color, eyeColor, scale = 1) {
  const g = new THREE.Group()
  const glow = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.1
  })
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.4, metalness: 0.2 })
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), glow)
  head.scale.set(1.15, 1.25, 0.9)
  head.position.y = 0.55
  const eyeGeo = new THREE.SphereGeometry(0.09, 16, 16)
  const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor })
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat)
  const eyeR = eyeL.clone()
  eyeL.scale.set(0.85, 1.35, 0.4)
  eyeR.scale.set(0.85, 1.35, 0.4)
  eyeL.position.set(-0.1, 0.58, 0.2)
  eyeR.position.set(0.1, 0.58, 0.2)
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.38, 8, 16), glow)
  body.position.y = 0.12
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.32, 6, 10), glow)
  const armR = armL.clone()
  armL.position.set(-0.24, 0.18, 0)
  armR.position.set(0.24, 0.18, 0)
  armL.rotation.z = 0.5
  armR.rotation.z = -0.5
  const light = new THREE.PointLight(color, 1.4, 8)
  light.position.y = 0.4
  g.add(head, eyeL, eyeR, body, armL, armR, light)
  g.scale.setScalar(scale)
  g.userData.arms = [armL, armR]
  g.userData.phase = Math.random() * 6
  return g
}

function jellyAlien(color) {
  const g = new THREE.Group()
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.7,
    transparent: true,
    opacity: 0.72,
    roughness: 0.2
  })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mat)
  dome.position.y = 0.2
  g.add(dome)
  for (let i = 0; i < 7; i++) {
    const tent = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.7, 4, 8), mat)
    const a = (i / 7) * Math.PI * 2
    tent.position.set(Math.cos(a) * 0.16, -0.28, Math.sin(a) * 0.16)
    tent.userData.baseRot = a
    g.add(tent)
  }
  const light = new THREE.PointLight(color, 1.6, 10)
  g.add(light)
  g.userData.wobble = true
  return g
}

function orbAlien(color) {
  const g = new THREE.Group()
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.32, 1),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.85, roughness: 0.25 })
  )
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.018, 10, 48),
    new THREE.MeshBasicMaterial({ color: 0xfff4d2 })
  )
  ring.rotation.x = 0.7
  const light = new THREE.PointLight(color, 2, 12)
  g.add(core, ring, light)
  g.userData.ring = ring
  g.userData.core = core
  return g
}

function creaturesField() {
  const root = new THREE.Group()
  root.position.set(12, 8, 36)
  const c = jellyAlien(0x66f0ff)
  c.position.set(0.2, 1.4, -1.2)
  c.scale.setScalar(1.4)
  const d = orbAlien(0xff8ad4)
  d.position.set(-1.8, 0.2, 1.4)
  d.scale.setScalar(1.2)
  const e = jellyAlien(0xa78bff)
  e.position.set(2.4, -0.4, 0.8)
  e.scale.setScalar(1.05)
  const f = orbAlien(0x7cf0c4)
  f.position.set(0.6, -1.1, 2.2)
  f.scale.setScalar(0.75)
  root.add(c, d, e, f)
  root.userData.beings = [c, d, e, f]
  root.visible = false
  return root
}

function rocket() {
  const g = new THREE.Group()
  const white = new THREE.MeshStandardMaterial({ color: 0xf2eee6, metalness: 0.35, roughness: 0.35 })
  const red = new THREE.MeshStandardMaterial({ color: 0xc23b2a, metalness: 0.2, roughness: 0.4 })
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.35, 16), white)
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 16), red)
  nose.position.y = 0.86
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.22), red)
  const f1 = fin.clone()
  const f2 = fin.clone()
  const f3 = fin.clone()
  f1.position.set(0.2, -0.52, 0)
  f2.position.set(-0.2, -0.52, 0)
  f3.position.set(0, -0.52, 0.2)
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.42, 12),
    new THREE.MeshBasicMaterial({ color: 0xffb15a, transparent: true, opacity: 0.85 })
  )
  flame.position.y = -0.88
  flame.rotation.x = Math.PI
  g.add(body, nose, f1, f2, f3, flame)
  g.userData.flame = flame
  g.rotation.z = 0.35
  g.rotation.x = 0.2
  g.scale.setScalar(1.8)
  return g
}

function astronaut() {
  const g = new THREE.Group()
  const suit = new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.55, metalness: 0.15 })
  const visor = new THREE.MeshStandardMaterial({ color: 0x6ec8ff, metalness: 0.8, roughness: 0.1, emissive: 0x123050, emissiveIntensity: 0.4 })
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), suit)
  helmet.position.y = 0.32
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), visor)
  glass.position.set(0, 0.32, 0.05)
  glass.scale.set(0.85, 0.75, 0.55)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.18, 6, 12), suit)
  torso.position.y = 0.08
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.08), new THREE.MeshStandardMaterial({ color: 0xc9c3b8 }))
  pack.position.set(0, 0.1, -0.12)
  g.add(helmet, glass, torso, pack)
  g.scale.setScalar(2.2)
  return g
}

function solarTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#071833'
  ctx.fillRect(0, 0, 256, 128)
  for (let y = 2; y < 128; y += 8) {
    for (let x = 2; x < 256; x += 10) {
      ctx.fillStyle = (x + y) % 20 === 2 ? '#1a4ea3' : '#12408c'
      ctx.fillRect(x, y, 8, 6)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

function spaceStation() {
  const g = new THREE.Group()
  const metal = new THREE.MeshStandardMaterial({ color: 0xe6e2da, metalness: 0.72, roughness: 0.28 })
  const dark = new THREE.MeshStandardMaterial({ color: 0x5c5a56, metalness: 0.55, roughness: 0.4 })
  const white = new THREE.MeshStandardMaterial({ color: 0xf3efe6, metalness: 0.28, roughness: 0.48 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.82, roughness: 0.22 })
  const solarMap = solarTexture()
  const solar = new THREE.MeshStandardMaterial({
    map: solarMap,
    color: 0x8eb6ff,
    emissive: 0x12305c,
    emissiveIntensity: 0.7,
    metalness: 0.55,
    roughness: 0.22,
    side: THREE.DoubleSide
  })

  const truss = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.1, 0.14), metal)
  g.add(truss)
  for (let i = -5; i <= 5; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.2), dark)
    rib.position.x = i * 0.85
    g.add(rib)
  }

  const makeArray = (x, zSign) => {
    const wing = new THREE.Group()
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 2.05), metal)
    boom.position.z = zSign * 1.05
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.03, 0.88), solar)
    panel.position.z = zSign * 1.72
    const map = solarMap.clone()
    map.repeat.set(3, 1)
    panel.material = solar.clone()
    panel.material.map = map
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.02, 0.94), dark)
    frame.position.set(0, -0.02, zSign * 1.72)
    wing.add(boom, frame, panel)
    wing.position.x = x
    return wing
  }
  ;[-3.55, -2.35, 2.35, 3.55].forEach((x) => {
    g.add(makeArray(x, 1), makeArray(x, -1))
  })

  const radMat = new THREE.MeshStandardMaterial({ color: 0xeeeae2, metalness: 0.4, roughness: 0.32 })
  ;[-0.85, 0.85].forEach((x) => {
    const rad = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.025, 0.62), radMat)
    rad.position.set(x, 0.28, 0)
    rad.rotation.x = 0.18
    g.add(rad)
  })

  const tube = (len, r, pos, axis = 'x', mat = white) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 16), mat)
    if (axis === 'x') m.rotation.z = Math.PI / 2
    if (axis === 'z') m.rotation.x = Math.PI / 2
    m.position.copy(pos)
    g.add(m)
    return m
  }
  tube(1.45, 0.24, new THREE.Vector3(0, 0, 0), 'z')
  tube(0.78, 0.21, new THREE.Vector3(0, 0, 0.95), 'z')
  tube(0.92, 0.21, new THREE.Vector3(0, 0, -0.95), 'z')
  tube(0.72, 0.18, new THREE.Vector3(0, 0, -1.62), 'z')
  tube(0.7, 0.16, new THREE.Vector3(0.58, 0, 0.72), 'x')
  tube(0.7, 0.16, new THREE.Vector3(-0.62, 0, 0.72), 'x')

  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 18), metal)
  g.add(hub)
  const cupola = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.7), gold)
  cupola.position.set(0, -0.32, 0.55)
  g.add(cupola)
  const port = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.22, 12), dark)
  port.rotation.x = Math.PI / 2
  port.position.set(0, 0, 1.42)
  g.add(port)
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.25), white)
  arm.position.set(0.38, 0.26, 0.12)
  arm.rotation.y = 0.42
  g.add(arm)

  const fill = new THREE.PointLight(0xd7ecff, 16, 28)
  fill.position.set(3.2, 3.6, 5.5)
  const rim = new THREE.PointLight(0xffd4a8, 8, 20)
  rim.position.set(-4.2, -1.4, -2.4)
  g.add(fill, rim)

  g.scale.setScalar(1.35)
  g.position.set(22, 3.2, 18)
  g.rotation.y = 0.55
  return g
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

  const starsFar = starfield(LOW ? 400 : 900, 220, 0.9, 0xf4efe4)
  const starsNear = starfield(LOW ? 180 : 400, 80, 0.4, 0xc9ddff)
  scene.add(starsFar, starsNear)
  objects.starsFar = starsFar
  objects.starsNear = starsNear
  objects.nebula = null

  objects.bang = { visible: false, geometry: { attributes: { position: { array: [], count: 0 } } }, userData: { base: [] }, material: { opacity: 0, size: 0 } }

  const milky = new THREE.Group()
  milky.userData.points = null
  milky.userData.core = null
  milky.visible = false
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

  const creatures = creaturesField()
  scene.add(creatures)
  objects.creatures = creatures

  const station = spaceStation()
  station.visible = false
  scene.add(station)
  objects.station = station

  const ship = rocket()
  ship.visible = false
  scene.add(ship)
  objects.rocket = ship

  const astro = astronaut()
  astro.visible = false
  scene.add(astro)
  objects.astronaut = astro

  objects.sunGlow = new THREE.PointLight(0xffaa55, 0, 40)
  objects.sun.add(objects.sunGlow)

  return objects
}

export function updateWorld(objects, time, camera, progress) {
  objects.sun.material.uniforms.uTime.value = time
  if (objects.disk.visible || objects.hole.visible) {
    objects.disk.material.uniforms.uTime.value = time
  }
  if (objects.starsFar) objects.starsFar.rotation.y = time * 0.002
  if (objects.starsNear) objects.starsNear.rotation.y = time * -0.004
  if (objects.nebula) objects.nebula.rotation.y = time * 0.008
  if (objects.galaxy && objects.galaxy.rotation) objects.galaxy.rotation.y = time * 0.03

  const sunPos = objects.sun.position
  Object.values(objects.planets).forEach((p) => {
    const cfg = p.userData.cfg
    p.userData.angle += cfg.speed * 0.0032
    if (progress > 0.12 && progress < 0.95) {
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

  if (objects.creatures.visible) {
    objects.creatures.rotation.y = Math.sin(time * 0.12) * 0.08
    objects.creatures.userData.beings.forEach((being, i) => {
      const ph = time * 0.7 + i * 1.1
      being.position.y += Math.sin(ph) * 0.003
      being.rotation.y += 0.004
      if (being.userData.arms) {
        being.userData.arms[0].rotation.z = 0.45 + Math.sin(ph) * 0.18
        being.userData.arms[1].rotation.z = -0.45 - Math.sin(ph + 0.4) * 0.18
      }
      if (being.userData.ring) being.userData.ring.rotation.z = time * 0.6
      if (being.userData.core) being.userData.core.rotation.y += 0.01
      being.children.forEach((child) => {
        if (child.userData.baseRot !== undefined) {
          child.rotation.x = Math.sin(time * 1.6 + child.userData.baseRot) * 0.35
        }
      })
    })
  }

  if (objects.station.visible) {
    objects.station.position.set(22, 3.2 + Math.sin(time * 0.32) * 0.12, 18)
    objects.station.rotation.y = 0.55 + time * 0.045
    objects.station.rotation.z = Math.sin(time * 0.18) * 0.05
  }
}
