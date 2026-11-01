export const CHAPTERS = [
  { id: 'cover', label: 'Présentation', caption: ['COSMOS', 'Présentation'] },
  { id: 'intro', label: '00 — Introduction', caption: ['Introduction', 'Bonjour à tous'] },
  { id: 'space', label: '01 — L’espace', caption: ['L’Univers', 'Planètes, étoiles, galaxies'] },
  { id: 'creatures', label: '02 — Créatures spatiales', caption: ['Extraterrestres', 'Existence non prouvée'] },
  { id: 'life', label: '03 — La vie dans l’espace', caption: ['Astronautes', 'Fusées et stations'] },
  { id: 'conclusion', label: '04 — Conclusion', caption: ['Conclusion', 'Un monde de mystères'] },
  { id: 'end', label: 'Épilogue', caption: ['Sommes-nous seuls ?', 'La question reste ouverte'] },
  { id: 'thanks', label: 'Remerciements', caption: ['Merci pour votre attention', 'Vidéo de fin'] }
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
    chapter: 1,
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
    chapter: 1,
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
    chapter: 1,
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
    chapter: 1,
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
    chapter: 1,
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
    chapter: 1,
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
    chapter: 1,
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
    chapter: 1,
    colors: ['#2a5fbf', '#163a80', '#7ea8ff', '#071430']
  }
}

export const LOADER_LINES = [
  'Ouverture de l’univers',
  'Calibrage des étoiles',
  'Recherche de vie',
  'Alignement de la Terre',
  'Prêt pour la présentation'
]
