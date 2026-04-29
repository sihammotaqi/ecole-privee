import React, { useState, useMemo, useCallback } from 'react';
import { PageHeader, Card, Badge, Button } from '../../components/ui';
import { 
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  AcademicCapIcon,
  ChartBarIcon,
  TrophyIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline';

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
  'bg-blue-100 text-blue-800',
  'bg-green-100 text-green-800',
  'bg-yellow-100 text-yellow-800',
  'bg-purple-100 text-purple-800',
  'bg-pink-100 text-pink-800',
  'bg-teal-100 text-teal-800',
];

// ─── Utilitaires ─────────────────────────────────────────────────────────────

function getMention(note) {
  if (note >= 16) return { label: 'Très bien',  code: 'TB', variant: 'success' };
  if (note >= 14) return { label: 'Bien',       code: 'B',  variant: 'primary' };
  if (note >= 12) return { label: 'Assez bien', code: 'AB', variant: 'secondary' };
  if (note >= 10) return { label: 'Passable',   code: 'P',  variant: 'warning' };
  return              { label: 'Insuffisant', code: 'F',  variant: 'danger' };
}

function getBarColor(note) {
  if (note >= 16) return 'bg-green-500';
  if (note >= 14) return 'bg-teal-500';
  if (note >= 12) return 'bg-blue-500';
  if (note >= 10) return 'bg-yellow-500';
  return 'bg-red-500';
}

function getInitials(name) {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

// ─── Sous-composants ─────────────────────────────────────────────────────────

const StatCard = ({ label, value, suffix = '', Icon, colorClass, bgClass }) => (
  <Card padding="p-5" className="hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
    <div className="flex justify-between items-center">
      <div>
        <div className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">{label}</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white leading-none">
          {value}
          {suffix && <span className="text-sm font-medium text-gray-500 ml-1">{suffix}</span>}
        </div>
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgClass}`}>
        <Icon className={`w-6 h-6 ${colorClass}`} />
      </div>
    </div>
  </Card>
);

const Avatar = ({ name, index }) => {
  const colorClass = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return (
    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${colorClass}`}>
      {getInitials(name)}
    </div>
  );
};

const GradeBar = ({ note }) => {
  const pct = Math.round((note / 20) * 100);
  const barColor = getBarColor(note);
  const textColor = note >= 10 ? 'text-gray-900 dark:text-white' : 'text-red-600 dark:text-red-400';

  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-500`}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={note}
          aria-valuemin={0}
          aria-valuemax={20}
        />
      </div>
      <span className={`text-sm font-bold w-9 text-right ${textColor}`}>
        {note.toFixed(1)}
      </span>
    </div>
  );
};

const SortIcon = ({ col, sortCol, sortDir }) => {
  if (sortCol !== col) return <ChevronUpIcon className="w-3.5 h-3.5 ml-1 text-gray-300 dark:text-gray-600 inline opacity-0 group-hover:opacity-100 transition-opacity" />;
  return sortDir === 1 ? (
    <ChevronUpIcon className="w-3.5 h-3.5 ml-1 text-indigo-600 dark:text-indigo-400 inline" />
  ) : (
    <ChevronDownIcon className="w-3.5 h-3.5 ml-1 text-indigo-600 dark:text-indigo-400 inline" />
  );
};

// ─── Composant principal ──────────────────────────────────────────────────────

export default function GradesList({
  students = DEMO_STUDENTS,
  title = 'Notes des étudiants',
  subtitle = 'Année académique 2024–2025 — Semestre 2',
}) {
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
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader title={title} subtitle={subtitle} />
        <Button variant="secondary" onClick={() => alert('Export PDF — à connecter à votre logique backend.')}>
          <ArrowDownTrayIcon className="w-5 h-5 mr-2" /> Exporter le rapport
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="region" aria-label="Statistiques">
        <StatCard label="Étudiants évalués" value={filtered.length} Icon={AcademicCapIcon} colorClass="text-indigo-600 dark:text-indigo-400" bgClass="bg-indigo-100 dark:bg-indigo-900/40" />
        <StatCard label="Moyenne générale"  value={stats.avg} suffix="/20" Icon={ChartBarIcon} colorClass="text-blue-600 dark:text-blue-400" bgClass="bg-blue-100 dark:bg-blue-900/40" />
        <StatCard label="Meilleure note"    value={stats.best} suffix="/20" Icon={TrophyIcon} colorClass="text-amber-600 dark:text-amber-400" bgClass="bg-amber-100 dark:bg-amber-900/40" />
        <StatCard label="Taux de réussite"  value={stats.passRate} suffix="%" Icon={CheckBadgeIcon} colorClass="text-green-600 dark:text-green-400" bgClass="bg-green-100 dark:bg-green-900/40" />
      </div>

      {/* Filtres */}
      <Card padding="p-4" className="flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[200px] relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="search"
            placeholder="Rechercher un étudiant…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); handleFilter(); }}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-white transition-all"
            aria-label="Rechercher un étudiant"
          />
        </div>
        
        <select
          value={filterMat}
          onChange={(e) => { setFilterMat(e.target.value); handleFilter(); }}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-white"
          aria-label="Filtrer par matière"
        >
          <option value="">Toutes les matières</option>
          {MATIERES.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        
        <select
          value={filterMen}
          onChange={(e) => { setFilterMen(e.target.value); handleFilter(); }}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-white"
          aria-label="Filtrer par mention"
        >
          <option value="">Toutes les mentions</option>
          <option value="TB">Très bien</option>
          <option value="B">Bien</option>
          <option value="AB">Assez bien</option>
          <option value="P">Passable</option>
          <option value="F">Insuffisant</option>
        </select>
      </Card>

      {/* Tableau */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap" role="table" aria-label="Liste des notes">
            <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400">
              <tr>
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className="px-6 py-4 font-semibold uppercase tracking-wider text-xs cursor-pointer select-none group hover:text-gray-900 dark:hover:text-white transition-colors"
                    scope="col"
                  >
                    {col.label}
                    <SortIcon col={col.key} sortCol={sortCol} sortDir={sortDir} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <MagnifyingGlassIcon className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Aucun résultat trouvé.</p>
                  </td>
                </tr>
              ) : (
                paginated.map((student, i) => {
                  const mention  = getMention(student.note);
                  const isHighAbsence = student.absences >= 5;
                  const isMedAbsence = student.absences >= 3 && student.absences < 5;

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      {/* Étudiant */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={student.name} index={student.id - 1} />
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white">{student.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{student.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Matière */}
                      <td className="px-6 py-4 font-medium text-gray-700 dark:text-gray-300">
                        {student.matiere}
                      </td>

                      {/* Note + barre */}
                      <td className="px-6 py-4 min-w-[200px]">
                        <GradeBar note={student.note} />
                      </td>

                      {/* Mention */}
                      <td className="px-6 py-4">
                        <Badge variant={mention.variant}>{mention.label}</Badge>
                      </td>

                      {/* Coefficient */}
                      <td className="px-6 py-4 font-bold text-gray-700 dark:text-gray-300 text-center">
                        {student.coef}
                      </td>

                      {/* Absences */}
                      <td className="px-6 py-4 text-center">
                        {isHighAbsence ? (
                          <Badge variant="danger">{student.absences} j</Badge>
                        ) : isMedAbsence ? (
                          <Badge variant="warning">{student.absences} j</Badge>
                        ) : (
                          <span className="text-gray-600 dark:text-gray-400 font-medium">{student.absences} j</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 flex-wrap gap-4">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Affichage de <span className="text-gray-900 dark:text-white">{Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}</span> à <span className="text-gray-900 dark:text-white">{Math.min(page * PAGE_SIZE, filtered.length)}</span> sur <span className="text-gray-900 dark:text-white">{filtered.length}</span>
          </p>
          <div className="flex gap-1" aria-label="Pagination">
            <Button
              variant="secondary"
              className="px-2"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                  p === page
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {p}
              </button>
            ))}
            <Button
              variant="secondary"
              className="px-2"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              <ChevronRightIcon className="w-5 h-5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
