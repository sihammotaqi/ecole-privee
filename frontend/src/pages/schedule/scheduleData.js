// ─── Constantes communes ──────────────────────────────────────────────────────

export const HOURS = [
  '08h00', '09h30', '11h00', '13h30', '15h00', '16h30',
];

export const DAYS_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'];

export const MATIERES_COLORS = {
  Mathématiques: { bg: 'bg-blue-50',   border: 'border-blue-400',   text: 'text-blue-800'   },
  Physique:      { bg: 'bg-teal-50',   border: 'border-teal-500',   text: 'text-teal-800'   },
  Informatique:  { bg: 'bg-purple-50', border: 'border-purple-400', text: 'text-purple-800' },
  Anglais:       { bg: 'bg-amber-50',  border: 'border-amber-400',  text: 'text-amber-800'  },
  Histoire:      { bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-800' },
  Réseaux:       { bg: 'bg-pink-50',   border: 'border-pink-400',   text: 'text-pink-800'   },
  'Base de données': { bg: 'bg-indigo-50', border: 'border-indigo-400', text: 'text-indigo-800' },
};

export const DEFAULT_COLOR = {
  bg: 'bg-gray-50', border: 'border-gray-300', text: 'text-gray-700',
};

// ─── Données de démonstration ─────────────────────────────────────────────────

/** Événements de l'emploi du temps personnel (étudiant). */
export const STUDENT_EVENTS = [
  { id: 1,  day: 0, slot: 0, matiere: 'Mathématiques', salle: 'Salle A101',  prof: 'Prof. Amrani' },
  { id: 2,  day: 0, slot: 2, matiere: 'Informatique',  salle: 'Labo L2',    prof: 'Prof. El Idrissi' },
  { id: 3,  day: 1, slot: 1, matiere: 'Physique',      salle: 'Salle B204', prof: 'Prof. Cherkaoui' },
  { id: 4,  day: 1, slot: 4, matiere: 'Anglais',       salle: 'Salle C301', prof: 'Prof. Hajji' },
  { id: 5,  day: 2, slot: 0, matiere: 'Histoire',      salle: 'Amphi 1',    prof: 'Prof. Ouazzani' },
  { id: 6,  day: 2, slot: 3, matiere: 'Mathématiques', salle: 'Salle A101', prof: 'Prof. Amrani' },
  { id: 7,  day: 3, slot: 1, matiere: 'Informatique',  salle: 'Labo L2',   prof: 'Prof. El Idrissi' },
  { id: 8,  day: 3, slot: 2, matiere: 'Physique',      salle: 'Salle B204', prof: 'Prof. Cherkaoui' },
  { id: 9,  day: 4, slot: 0, matiere: 'Anglais',       salle: 'Salle C301', prof: 'Prof. Hajji' },
  { id: 10, day: 4, slot: 4, matiere: 'Mathématiques', salle: 'Salle A101', prof: 'Prof. Amrani' },
];

/** Classes disponibles. */
export const CLASSES = [
  { value: 'L2-INFO', label: 'L2 Informatique' },
  { value: 'L2-MATH', label: 'L2 Mathématiques' },
  { value: 'L3-PHYS', label: 'L3 Physique' },
  { value: 'M1-IA',   label: 'M1 Intelligence Artificielle' },
];

/** Emplois du temps par classe. */
export const CLASS_EVENTS = {
  'L2-INFO': [
    { id: 1, day: 0, slot: 0, matiere: 'Mathématiques',    salle: 'A101', prof: 'Prof. Amrani',      effectif: 28 },
    { id: 2, day: 0, slot: 3, matiere: 'Informatique',     salle: 'L2',   prof: 'Prof. El Idrissi', effectif: 28 },
    { id: 3, day: 1, slot: 1, matiere: 'Physique',         salle: 'B204', prof: 'Prof. Cherkaoui',  effectif: 28 },
    { id: 4, day: 1, slot: 4, matiere: 'Anglais',          salle: 'C301', prof: 'Prof. Hajji',      effectif: 28 },
    { id: 5, day: 2, slot: 0, matiere: 'Réseaux',          salle: 'L1',   prof: 'Prof. Benali',     effectif: 28 },
    { id: 6, day: 2, slot: 2, matiere: 'Base de données',  salle: 'L2',   prof: 'Prof. El Idrissi', effectif: 28 },
    { id: 7, day: 3, slot: 1, matiere: 'Informatique',     salle: 'L2',   prof: 'Prof. El Idrissi', effectif: 28 },
    { id: 8, day: 4, slot: 0, matiere: 'Mathématiques',    salle: 'A101', prof: 'Prof. Amrani',      effectif: 28 },
    { id: 9, day: 4, slot: 3, matiere: 'Physique',         salle: 'B204', prof: 'Prof. Cherkaoui',  effectif: 28 },
  ],
  'L2-MATH': [
    { id: 1, day: 0, slot: 0, matiere: 'Mathématiques',   salle: 'A203', prof: 'Prof. Amrani',  effectif: 32 },
    { id: 2, day: 1, slot: 2, matiere: 'Physique',        salle: 'B101', prof: 'Prof. Rhazali', effectif: 32 },
    { id: 3, day: 2, slot: 0, matiere: 'Mathématiques',   salle: 'A203', prof: 'Prof. Amrani',  effectif: 32 },
    { id: 4, day: 3, slot: 3, matiere: 'Anglais',         salle: 'C301', prof: 'Prof. Hajji',   effectif: 32 },
    { id: 5, day: 4, slot: 1, matiere: 'Histoire',        salle: 'Amphi 2', prof: 'Prof. Tazi', effectif: 32 },
  ],
  'L3-PHYS': [
    { id: 1, day: 0, slot: 1, matiere: 'Physique',        salle: 'B301', prof: 'Prof. Cherkaoui', effectif: 25 },
    { id: 2, day: 1, slot: 0, matiere: 'Mathématiques',   salle: 'A101', prof: 'Prof. Mrani',     effectif: 25 },
    { id: 3, day: 2, slot: 2, matiere: 'Physique',        salle: 'B301', prof: 'Prof. Cherkaoui', effectif: 25 },
    { id: 4, day: 4, slot: 0, matiere: 'Anglais',         salle: 'C201', prof: 'Prof. Hajji',     effectif: 25 },
  ],
  'M1-IA': [
    { id: 1, day: 0, slot: 0, matiere: 'Informatique',    salle: 'L3',   prof: 'Prof. El Idrissi', effectif: 18 },
    { id: 2, day: 1, slot: 1, matiere: 'Mathématiques',   salle: 'A302', prof: 'Prof. Amrani',     effectif: 18 },
    { id: 3, day: 2, slot: 0, matiere: 'Informatique',    salle: 'L3',   prof: 'Prof. El Idrissi', effectif: 18 },
    { id: 4, day: 3, slot: 2, matiere: 'Base de données', salle: 'L2',   prof: 'Prof. Benali',     effectif: 18 },
    { id: 5, day: 4, slot: 1, matiere: 'Anglais',         salle: 'C301', prof: 'Prof. Hajji',      effectif: 18 },
  ],
};

/** Professeurs disponibles. */
export const TEACHERS = [
  {
    value: 'amrani',
    label: 'Prof. Amrani Rachid',
    matiere: 'Mathématiques',
    stats: { hours: 12, classes: 3, students: 60, rooms: 2 },
    events: [
      { id: 1, day: 0, slot: 0, matiere: 'Mathématiques', salle: 'A101', classe: 'L2 Info',  effectif: 28 },
      { id: 2, day: 1, slot: 2, matiere: 'Mathématiques', salle: 'A203', classe: 'L2 Math',  effectif: 32 },
      { id: 3, day: 3, slot: 0, matiere: 'Mathématiques', salle: 'A101', classe: 'L2 Info',  effectif: 28 },
      { id: 4, day: 4, slot: 1, matiere: 'Mathématiques', salle: 'A203', classe: 'L2 Math',  effectif: 32 },
    ],
  },
  {
    value: 'benali',
    label: 'Prof. Benali Fatima',
    matiere: 'Réseaux / BDD',
    stats: { hours: 10, classes: 2, students: 52, rooms: 2 },
    events: [
      { id: 1, day: 0, slot: 2, matiere: 'Base de données', salle: 'L2',   classe: 'M1 IA',   effectif: 22 },
      { id: 2, day: 2, slot: 0, matiere: 'Réseaux',         salle: 'L1',   classe: 'L2 Info', effectif: 30 },
      { id: 3, day: 2, slot: 3, matiere: 'Base de données', salle: 'L2',   classe: 'M1 IA',   effectif: 22 },
      { id: 4, day: 4, slot: 4, matiere: 'Réseaux',         salle: 'L1',   classe: 'L2 Info', effectif: 30 },
    ],
  },
  {
    value: 'cherkaoui',
    label: 'Prof. Cherkaoui Yassine',
    matiere: 'Physique',
    stats: { hours: 9, classes: 2, students: 53, rooms: 2 },
    events: [
      { id: 1, day: 1, slot: 0, matiere: 'Physique', salle: 'B204', classe: 'L2 Info', effectif: 28 },
      { id: 2, day: 1, slot: 3, matiere: 'Physique', salle: 'B301', classe: 'L3 Phys', effectif: 25 },
      { id: 3, day: 3, slot: 1, matiere: 'Physique', salle: 'B204', classe: 'L2 Info', effectif: 28 },
    ],
  },
  {
    value: 'elidrissi',
    label: 'Prof. El Idrissi Sara',
    matiere: 'Informatique',
    stats: { hours: 12, classes: 2, students: 46, rooms: 1 },
    events: [
      { id: 1, day: 0, slot: 1, matiere: 'Informatique', salle: 'L2', classe: 'L2 Info', effectif: 28 },
      { id: 2, day: 2, slot: 1, matiere: 'Informatique', salle: 'L2', classe: 'L3 Info', effectif: 20 },
      { id: 3, day: 4, slot: 0, matiere: 'Informatique', salle: 'L2', classe: 'L2 Info', effectif: 28 },
      { id: 4, day: 4, slot: 3, matiere: 'Informatique', salle: 'L3', classe: 'M1 IA',   effectif: 18 },
    ],
  },
];

// ─── Utilitaires ──────────────────────────────────────────────────────────────

/**
 * Retourne les classes de couleur Tailwind associées à une matière.
 * @param {string} matiere
 */
export function getMatiereColor(matiere) {
  return MATIERES_COLORS[matiere] ?? DEFAULT_COLOR;
}

/**
 * Génère les dates d'une semaine à partir d'un décalage (en semaines).
 * @param {number} weekOffset
 */
export function getWeekDates(weekOffset = 0) {
  const now = new Date();
  const day = now.getDay(); // 0 = dimanche
  const monday = new Date(now);
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1) + weekOffset * 7);
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

/**
 * Formate une date en numéro de jour.
 * @param {Date} date
 */
export function formatDay(date) {
  return date.getDate().toString();
}

/**
 * Vérifie si une date est aujourd'hui.
 * @param {Date} date
 */
export function isToday(date) {
  const now = new Date();
  return (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

/**
 * Calcule le numéro de semaine ISO.
 * @param {Date} date
 */
export function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}
