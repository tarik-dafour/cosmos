export const CHAPTERS = [
  { id: 'prologue', label: '00 — Prologue', caption: ['Le silence', 'Avant toute lumière'] },
  { id: 'bang', label: '01 — Le Big Bang', caption: ['Origine', 't = 0'] },
  { id: 'galaxy', label: '02 — La Voie lactée', caption: ['Voie lactée', '≈ 400 milliards d’étoiles'] },
  { id: 'sun', label: '03 — Le Soleil', caption: ['Soleil', 'G2V — notre étoile'] },
  { id: 'system', label: '04 — Le système solaire', caption: ['Système solaire', 'Huit mondes en orbite'] },
  { id: 'mercury', label: '05 — Mercure', caption: ['Mercure', '0,39 UA'] },
  { id: 'venus', label: '06 — Vénus', caption: ['Vénus', '0,72 UA'] },
  { id: 'earth', label: '07 — La Terre', caption: ['Terre', '1 UA — le monde habitable'] },
  { id: 'moon', label: '08 — La Lune', caption: ['Lune', '384 400 km'] },
  { id: 'mars', label: '09 — Mars', caption: ['Mars', '1,52 UA'] },
  { id: 'jupiter', label: '10 — Jupiter', caption: ['Jupiter', '5,2 UA'] },
  { id: 'saturn', label: '11 — Saturne', caption: ['Saturne', '9,5 UA'] },
  { id: 'ice', label: '12 — Les confins', caption: ['Uranus & Neptune', 'Aux portes du silence'] },
  { id: 'hole', label: '13 — Trou noir', caption: ['Trou noir', 'Horizon des événements'] },
  { id: 'end', label: '14 — Épilogue', caption: ['Poussière d’étoiles', 'Fin du voyage'] }
]

export const PLANETS = {
  mercury: {
    name: 'mercury',
    radius: 0.62,
    orbit: 16,
    speed: 0.18,
    tilt: 0.03,
    spin: 0.018,
    phase: 0.35,
    chapter: 5,
    colors: ['#5a534c', '#9a8b7a', '#d9c7ad', '#2b2622']
  },
  venus: {
    name: 'venus',
    radius: 1.15,
    orbit: 22,
    speed: 0.14,
    tilt: 3.1,
    spin: 0.006,
    phase: 0.55,
    chapter: 6,
    colors: ['#c8a46a', '#f0d7a4', '#8a6234', '#efe4c4']
  },
  earth: {
    name: 'earth',
    radius: 1.22,
    orbit: 30,
    speed: 0.11,
    tilt: 0.41,
    spin: 0.03,
    phase: 0.82,
    chapter: 7,
    colors: ['#0b3d73', '#1f7a4d', '#c2b280', '#0a1c33']
  },
  mars: {
    name: 'mars',
    radius: 0.78,
    orbit: 40,
    speed: 0.09,
    tilt: 0.44,
    spin: 0.028,
    phase: 1.12,
    chapter: 9,
    colors: ['#8a3b24', '#d06a3a', '#e8b48a', '#3d1c12']
  },
  jupiter: {
    name: 'jupiter',
    radius: 3.35,
    orbit: 62,
    speed: 0.05,
    tilt: 0.05,
    spin: 0.055,
    phase: 0.72,
    chapter: 10,
    colors: ['#c9a27a', '#8a5a32', '#f0d8b0', '#5c3a22']
  },
  saturn: {
    name: 'saturn',
    radius: 2.75,
    orbit: 84,
    speed: 0.036,
    tilt: 0.47,
    spin: 0.048,
    phase: 0.98,
    chapter: 11,
    colors: ['#e6d3a4', '#c8aa6a', '#f7edd0', '#8a7340']
  },
  uranus: {
    name: 'uranus',
    radius: 1.7,
    orbit: 104,
    speed: 0.024,
    tilt: 1.71,
    spin: 0.03,
    phase: 1.05,
    chapter: 12,
    colors: ['#8fd4d2', '#4fa8b0', '#d7f4f2', '#1d4a52']
  },
  neptune: {
    name: 'neptune',
    radius: 1.62,
    orbit: 122,
    speed: 0.018,
    tilt: 0.49,
    spin: 0.032,
    phase: 1.22,
    chapter: 12,
    colors: ['#2a5fbf', '#163a80', '#7ea8ff', '#071430']
  }
}

export const LOADER_LINES = [
  'Initialisation de la mission',
  'Calibrage des étoiles',
  'Synchronisation gravitationnelle',
  'Ouverture du dôme',
  'Alignement du Soleil',
  'Prêt pour le départ'
]
