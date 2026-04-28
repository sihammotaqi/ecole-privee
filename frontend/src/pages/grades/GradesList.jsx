import React, { useState, useMemo, useCallback } from 'react';

// ─── Données de démonstration ───────────────────────────────────────────────
const DEMO_STUDENTS = [
  { id: 1,  name: 'Amira Bensalem',     email: 'a.bensalem@uni.ma',   matiere: 'Mathématiques', note: 17.5, coef: 4, absences: 1 },
  { id: 2,  name: 'Yassine Cherkaoui', email: 'y.cherkaoui@uni.ma',  matiere: 'Physique',       note: 14.2, coef: 3, absences: 0 },
  { id: 3,  name: 'Sara El Idrissi',   email: 's.elidrissi@uni.ma',  matiere: 'Informatique',   note: 18.8, coef: 5, absences: 2 },
  { id: 4,  name: 'Mehdi Tazi',        email: 'm.tazi@uni.ma',       matiere: 'Anglais',        note: 11.5, coef: 2, absences: 4 },
  { id: 5,  name: 'Nadia Ouazzani',    email: 'n.ouazzani@uni.ma',   matiere: 'Histoire',       note: 9.0,  coef: 2, absences: 3 },
  { id: 6,  name: 'Hamza Alaoui',      email: 'h.alaoui@uni.ma',    matiere: 'Mathématiques', note: 15.5, coef: 4, absences: 0 },
  { id: 7,  name: 'Fatima Zahra Benali', email: 'fz.benali@uni.ma', matiere: 'Physique',       note: 12.0, coef: 3, absences: 1 },
  { id: 8,  name: 'Omar Benchekroun',  email: 'o.benchekroun@uni.ma', matiere: 'Informatique', note: 7.5,  coef: 5, absences: 6 },
  { id: 9,  name: 'Imane Rhazali',     email: 'i.rhazali@uni.ma',   matiere: 'Anglais',        note: 16.0, coef: 2, absences: 0 },
  { id: 10, name: 'Karim El Harti',    email: 'k.elharti@uni.ma',   matiere: 'Histoire',       note: 13.5, coef: 2, absences: 2 },
  { id: 11, name: 'Leila Mrani',       email: 'l.mrani@uni.ma',     matiere: 'Mathématiques', note: 19.0, coef: 4, absences: 0 },
  { id: 12, name: 'Anas Bouazza',      email: 'a.bouazza@uni.ma',   matiere: 'Informatique',   note: 5.0,  coef: 5, absences: 9 },
  { id: 13, name: 'Zineb Hajji',       email: 'z.hajji@uni.ma',     matiere: 'Physique',       note: 16.5, coef: 3, absences: 1 },
  { id: 14, name: 'Rachid Amrani',     email: 'r.amrani@uni.ma',    matiere: 'Histoire',       note: 10.5, coef: 2, absences: 5 },
  { id: 15, name: 'Dounia Fassi',      email: 'd.fassi@uni.ma',     matiere: 'Anglais',        note: 14.0, coef: 2, absences: 0 },
];

// ─── Constantes ──────────────────────────────────────────────────────────────
const PAGE_SIZE = 8;

const MATIERES = ['Mathématiques', 'Physique', 'Informatique', 'Anglais', 'Histoire'];

const AVATAR_COLORS = [
  { bg: 'bg-blue-100',   text: 'text-blue-800'   },
  { bg: 'bg-green-100',  text: 'text-green-800'  },
  { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  { bg: 'bg-purple-100', text: 'text-purple-800' },
  { bg: 'bg-pink-100',   text: 'text-pink-800'   },
  { bg: 'bg-teal-100',   text: 'text-teal-800'   },
];

// ─── Utilitaires ─────────────────────────────────────────────────────────────

/**
 * Retourne la mention, les classes Tailwind et le code associés à une note.
 * @param {number} note
 */
function getMention(note) {
  if (note >= 16) return { label: 'Très bien',  code: 'TB', badgeCls: 'bg-green-100 text-green-800' };
  if (note >= 14) return { label: 'Bien',        code: 'B',  badgeCls: 'bg-teal-100 text-teal-800'   };
  if (note >= 12) return { label: 'Assez bien',  code: 'AB', badgeCls: 'bg-blue-100 text-blue-800'   };
  if (note >= 10) return { label: 'Passable',    code: 'P',  badgeCls: 'bg-yellow-100 text-yellow-800' };
  return              { label: 'Insuffisant', code: 'F',  badgeCls: 'bg-red-100 text-red-800'     };
}

/**
 * Retourne la couleur de la barre de progression selon la note.
 * @param {number} note
 */
function getBarColor(note) {
  if (note >= 16) return 'bg-green-500';
  if (note >= 14) return 'bg-teal-500';
  if (note >= 12) return 'bg-blue-500';
  if (note >= 10) return 'bg-yellow-500';
  return 'bg-red-500';
}

/**
 * Génère les initiales d'un nom complet.
 * @param {string} name
 */
function getInitials(name) {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

// ─── Sous-composants ─────────────────────────────────────────────────────────

/** Carte statistique (moyenne, meilleure note, etc.) */
const StatCard = ({ label, value, suffix = '' }) => (
  <div className="bg-gray-50 rounded-lg p-4">
    <p className="text-xs text-gray-500 mb-1">{label}</p>
    <p className="text-2xl font-medium text-gray-900">
      {value}
      <span className="text-sm font-normal text-gray-500 ml-0.5">{suffix}</span>
    </p>
  </div>
);

/** Avatar circulaire avec initiales */
const Avatar = ({ name, index }) => {
  const { bg, text } = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return (
    <div
      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium shrink-0 ${bg} ${text}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
};

/** Badge de mention */
const MentionBadge = ({ mention }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${mention.badgeCls}`}>
    {mention.label}
  </span>
);

/** Barre de progression de la note */
const GradeBar = ({ note }) => {
  const pct = Math.round((note / 20) * 100);
  const barColor = getBarColor(note);
  const textColor = note >= 12 ? 'text-gray-800' : 'text-red-600';

  return (
    <div className="flex items-center gap-2 min-w-0">
      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-300`}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={note}
          aria-valuemin={0}
          aria-valuemax={20}
        />
      </div>
      <span className={`text-sm font-medium w-9 text-right ${textColor}`}>
        {note.toFixed(1)}
      </span>
    </div>
  );
};

/** Icône de tri dans l'en-tête de colonne */
const SortIcon = ({ col, sortCol, sortDir }) => {
  if (sortCol !== col) return <span className="ml-1 text-gray-300">⇅</span>;
  return <span className="ml-1 text-gray-600">{sortDir === 1 ? '▲' : '▼'}</span>;
};

// ─── Composant principal ──────────────────────────────────────────────────────

/**
 * GradesList — Interface de gestion des notes étudiants.
 *
 * Props :
 * @prop {Array}  students   - Liste des étudiants (défaut : données de démo)
 * @prop {string} title      - Titre affiché en haut (défaut : "Notes des étudiants")
 * @prop {string} subtitle   - Sous-titre (défaut : "Année académique 2024–2025")
 */
const GradesList = ({
  students = DEMO_STUDENTS,
  title = 'Notes des étudiants',
  subtitle = 'Année académique 2024–2025 — Semestre 2',
}) => {
  // ── État ──────────────────────────────────────────────────────────────────
  const [search,      setSearch]      = useState('');
  const [filterMat,   setFilterMat]   = useState('');
  const [filterMen,   setFilterMen]   = useState('');
  const [sortCol,     setSortCol]     = useState('note');
  const [sortDir,     setSortDir]     = useState(-1);   // -1 = décroissant
  const [page,        setPage]        = useState(1);

  // ── Tri ───────────────────────────────────────────────────────────────────
  const handleSort = useCallback((col) => {
    setSortCol(prev => {
      if (prev === col) {
        setSortDir(d => d * -1);
        return prev;
      }
      setSortDir(col === 'note' ? -1 : 1);
      return col;
    });
    setPage(1);
  }, []);

  // ── Données filtrées + triées ─────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return students
      .filter((s) => {
        const mention = getMention(s.note);
        return (
          (!q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)) &&
          (!filterMat || s.matiere === filterMat) &&
          (!filterMen || mention.code === filterMen)
        );
      })
      .sort((a, b) => {
        let av = a[sortCol];
        let bv = b[sortCol];
        if (sortCol === 'mention') {
          av = getMention(a.note).code;
          bv = getMention(b.note).code;
        }
        if (typeof av === 'string') return av.localeCompare(bv) * sortDir;
        return (av - bv) * sortDir;
      });
  }, [students, search, filterMat, filterMen, sortCol, sortDir]);

  // ── Statistiques ─────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    if (!filtered.length) return { avg: 0, best: 0, passRate: 0 };
    const avg  = filtered.reduce((s, x) => s + x.note, 0) / filtered.length;
    const best = Math.max(...filtered.map((x) => x.note));
    const pass = filtered.filter((x) => x.note >= 10).length;
    return {
      avg:      avg.toFixed(1),
      best:     best.toFixed(1),
      passRate: Math.round((pass / filtered.length) * 100),
    };
  }, [filtered]);

  // ── Pagination ────────────────────────────────────────────────────────────
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFilter = useCallback(() => setPage(1), []);

  // ── Colonnes du tableau ───────────────────────────────────────────────────
  const COLUMNS = [
    { key: 'name',      label: 'Étudiant'   },
    { key: 'matiere',   label: 'Matière'    },
    { key: 'note',      label: 'Note /20'   },
    { key: 'mention',   label: 'Mention'    },
    { key: 'coef',      label: 'Coef.'      },
    { key: 'absences',  label: 'Absences'   },
  ];

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* En-tête */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl font-medium text-gray-900">{title}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
        </div>
        <button
          className="text-sm px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700
                     hover:bg-gray-50 transition-colors focus-visible:outline-none
                     focus-visible:ring-2 focus-visible:ring-blue-400"
          onClick={() => alert('Export PDF — à connecter à votre logique backend.')}
        >
          Exporter le rapport
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6" role="region" aria-label="Statistiques">
        <StatCard label="Étudiants"         value={filtered.length}    />
        <StatCard label="Moyenne générale"  value={stats.avg}   suffix="/20" />
        <StatCard label="Meilleure note"    value={stats.best}  suffix="/20" />
        <StatCard label="Taux de réussite"  value={stats.passRate} suffix="%" />
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="search"
          placeholder="Rechercher un étudiant…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); handleFilter(); }}
          className="flex-1 min-w-48 px-3 py-2 text-sm rounded-lg border border-gray-200
                     focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          aria-label="Rechercher un étudiant"
        />
        <select
          value={filterMat}
          onChange={(e) => { setFilterMat(e.target.value); handleFilter(); }}
          className="min-w-36 px-3 py-2 text-sm rounded-lg border border-gray-200
                     focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          aria-label="Filtrer par matière"
        >
          <option value="">Toutes les matières</option>
          {MATIERES.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select
          value={filterMen}
          onChange={(e) => { setFilterMen(e.target.value); handleFilter(); }}
          className="min-w-40 px-3 py-2 text-sm rounded-lg border border-gray-200
                     focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          aria-label="Filtrer par mention"
        >
          <option value="">Toutes les mentions</option>
          <option value="TB">Très bien</option>
          <option value="B">Bien</option>
          <option value="AB">Assez bien</option>
          <option value="P">Passable</option>
          <option value="F">Insuffisant</option>
        </select>
      </div>

      {/* Tableau */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="table" aria-label="Liste des notes">
            <thead>
              <tr className="border-b border-gray-200">
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wide
                               text-gray-500 cursor-pointer select-none whitespace-nowrap
                               hover:text-gray-800 transition-colors"
                    scope="col"
                  >
                    {col.label}
                    <SortIcon col={col.key} sortCol={sortCol} sortDir={sortDir} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 text-sm">
                    Aucun résultat trouvé.
                  </td>
                </tr>
              ) : (
                paginated.map((student, i) => {
                  const mention  = getMention(student.note);
                  const absClass = student.absences >= 5
                    ? 'bg-red-50 text-red-700'
                    : student.absences >= 3
                    ? 'bg-yellow-50 text-yellow-700'
                    : 'text-gray-700';

                  return (
                    <tr
                      key={student.id}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
                    >
                      {/* Étudiant */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={student.name} index={student.id - 1} />
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">{student.name}</p>
                            <p className="text-xs text-gray-400 truncate">{student.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Matière */}
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                        {student.matiere}
                      </td>

                      {/* Note + barre */}
                      <td className="px-4 py-3 min-w-36">
                        <GradeBar note={student.note} />
                      </td>

                      {/* Mention */}
                      <td className="px-4 py-3">
                        <MentionBadge mention={mention} />
                      </td>

                      {/* Coefficient */}
                      <td className="px-4 py-3 text-center text-gray-700">
                        {student.coef}
                      </td>

                      {/* Absences */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${absClass}`}>
                          {student.absences}j
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 flex-wrap gap-3">
          <p className="text-xs text-gray-500">
            {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–
            {Math.min(page * PAGE_SIZE, filtered.length)} sur {filtered.length} étudiant
            {filtered.length > 1 ? 's' : ''}
          </p>
          <nav className="flex gap-1.5" aria-label="Pagination">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white
                         hover:bg-gray-50 disabled:opacity-40 disabled:cursor-default transition-colors"
              aria-label="Page précédente"
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`px-3 py-1.5 text-xs rounded-lg border transition-colors
                  ${p === page
                    ? 'border-blue-400 bg-blue-50 text-blue-700 font-medium'
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                  }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white
                         hover:bg-gray-50 disabled:opacity-40 disabled:cursor-default transition-colors"
              aria-label="Page suivante"
            >
              ›
            </button>
          </nav>
        </div>
      )}
    </div>
  );
};

export default GradesList;
