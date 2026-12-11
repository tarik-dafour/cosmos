export const CHAPTERS = [
  { id: 'prologue', label: '00 — Prologue', caption: ['Le silence', 'Avant toute lumière'] },
  { id: 'bang', label: '01 — Le Big Bang', caption: ['Origine', 't = 0'] },
  { id: 'galaxy', label: '02 — La Voie lactée', caption: ['Voie lactée', '≈ 400 milliards d’étoiles'] },
  { id: 'sun', label: '03 — Le Soleil', caption: ['Soleil', 'G2V — notre étoile'] },
  { id: 'film', label: '04 — Le voyage', caption: ['Après le Soleil', 'Le système solaire'] },
  { id: 'system', label: '05 — Le système solaire', caption: ['Système solaire', 'Huit planètes en orbite'] },
  { id: 'mercury', label: '06 — Mercure', caption: ['Mercure', '0,39 UA'] },
  { id: 'venus', label: '07 — Vénus', caption: ['Vénus', '0,72 UA'] },
  { id: 'earth', label: '08 — La Terre', caption: ['Terre', '1 UA — le monde habitable'] },
  { id: 'moon', label: '09 — La Lune', caption: ['Lune', '384 400 km'] },
  { id: 'mars', label: '10 — Mars', caption: ['Mars', '1,52 UA'] },
  { id: 'jupiter', label: '11 — Jupiter', caption: ['Jupiter', '5,2 UA'] },
  { id: 'saturn', label: '12 — Saturne', caption: ['Saturne', '9,5 UA'] },
  { id: 'ice', label: '13 — Les confins', caption: ['Uranus & Neptune', 'Aux portes du silence'] },
  { id: 'hole', label: '14 — Trou noir', caption: ['Trou noir', 'Horizon des événements'] },
  { id: 'film2', label: '15 — Le voyage', caption: ['Après le trou noir', 'Vers la fin'] },
  { id: 'question', label: '16 — La question', caption: ['Sommes-nous seuls ?', 'La vie ailleurs'] },
  { id: 'film3', label: '17 — Le voyage', caption: ['Après la question', 'Vers la fin'] },
  { id: 'film4', label: '18 — Le voyage', caption: ['Avant la fin', 'COSMOS'] },
  { id: 'end', label: '19 — Fin', caption: ['Fin du voyage', 'COSMOS'] }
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
    chapter: 6,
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
    chapter: 7,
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
    chapter: 8,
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
    chapter: 10,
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
    chapter: 11,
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
    chapter: 12,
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
    chapter: 13,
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
    chapter: 13,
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
