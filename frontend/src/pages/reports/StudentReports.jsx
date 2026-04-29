import React, { useState, useMemo } from 'react';
import { PageHeader, Card, Button, Badge, Select } from '../../components/ui';
import {
  AcademicCapIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  UserGroupIcon,
  ChartBarIcon,
  StarIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  MinusIcon
} from '@heroicons/react/24/outline';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const STUDENTS = [
  { id: 1,  name: 'Amir Benali',      class: 'Terminale A', avg: 17.4, absences: 2,  rank: 1,  trend: 'up',   status: 'Excellent' },
  { id: 2,  name: 'Sara Moussaoui',   class: 'Terminale A', avg: 16.2, absences: 1,  rank: 2,  trend: 'up',   status: 'Très Bien' },
  { id: 3,  name: 'Youssef El Amri',  class: 'Terminale B', avg: 14.8, absences: 5,  rank: 3,  trend: 'stable',status: 'Bien'      },
  { id: 4,  name: 'Imane Berrada',    class: 'Terminale B', avg: 13.1, absences: 3,  rank: 4,  trend: 'down', status: 'Passable'  },
  { id: 5,  name: 'Karim Saidi',      class: '1ère A',      avg: 11.5, absences: 8,  rank: 5,  trend: 'down', status: 'Passable'  },
  { id: 6,  name: 'Fatima Ezzahra',   class: '1ère B',      avg: 15.9, absences: 0,  rank: 6,  trend: 'up',   status: 'Très Bien' },
  { id: 7,  name: 'Omar Tazi',        class: 'Terminale A', avg: 9.8,  absences: 12, rank: 7,  trend: 'down', status: 'Insuffisant'},
  { id: 8,  name: 'Nadia Choukri',    class: '1ère A',      avg: 12.7, absences: 4,  rank: 8,  trend: 'stable',status: 'Assez Bien'},
  { id: 9,  name: 'Hamza Alaoui',     class: '1ère B',      avg: 16.8, absences: 1,  rank: 9,  trend: 'up',   status: 'Très Bien' },
  { id: 10, name: 'Layla Mansouri',   class: 'Terminale B', avg: 10.2, absences: 9,  rank: 10, trend: 'stable',status: 'Passable'  },
];

const STATUS_CONFIG = {
  'Excellent':   { variant: 'success', bar: 'bg-emerald-500 dark:bg-emerald-400' },
  'Très Bien':   { variant: 'info',    bar: 'bg-blue-500 dark:bg-blue-400' },
  'Bien':        { variant: 'info',    bar: 'bg-indigo-400 dark:bg-indigo-400' },
  'Assez Bien':  { variant: 'secondary', bar: 'bg-violet-400 dark:bg-violet-400' },
  'Passable':    { variant: 'warning', bar: 'bg-amber-400 dark:bg-amber-400' },
  'Insuffisant': { variant: 'danger',  bar: 'bg-rose-500 dark:bg-rose-400' },
};

const TREND_ICONS = {
  up:     { Icon: ArrowTrendingUpIcon, color: 'text-emerald-500 dark:text-emerald-400' },
  down:   { Icon: ArrowTrendingDownIcon, color: 'text-rose-500 dark:text-rose-400'    },
  stable: { Icon: MinusIcon, color: 'text-gray-400 dark:text-gray-500'   },
};

// ─── Mini Avatar ───────────────────────────────────────────────────────────────
const Avatar = ({ name, size = 'sm' }) => {
  const initials = name.split(' ').map(n => n[0]).slice(0, 2).join('');
  const colors   = ['bg-blue-500','bg-violet-500','bg-emerald-500','bg-amber-500','bg-rose-500','bg-indigo-500'];
  const color    = colors[name.length % colors.length];
  const sz       = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  return (
    <div className={`${sz} ${color} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
};

// ─── Score Bar ─────────────────────────────────────────────────────────────────
const ScoreBar = ({ avg, barColor }) => (
  <div className="flex items-center gap-3">
    <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
      <div
        className={`h-full rounded-full ${barColor} transition-all duration-500`}
        style={{ width: `${(avg / 20) * 100}%` }}
      />
    </div>
    <span className="text-sm font-black text-gray-700 dark:text-gray-300 tabular-nums w-8 text-right">{avg.toFixed(1)}</span>
  </div>
);

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, accentBgClass, iconClass, sub }) => (
  <Card className="flex items-start gap-4">
    <div className={`p-3 rounded-xl ${accentBgClass} flex-shrink-0`}>{icon}</div>
    <div>
      <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">{label}</p>
      <p className="text-2xl font-black text-gray-900 dark:text-white mt-0.5">{value}</p>
      {sub && <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mt-1">{sub}</p>}
    </div>
  </Card>
);

// ─── Main Component ────────────────────────────────────────────────────────────
export default function StudentReports() {
  const [search,       setSearch]   = useState('');
  const [classFilter,  setClass]    = useState('Tous');
  const [statusFilter, setStatus]   = useState('Tous');
  const [sortKey,      setSort]     = useState('rank');
  const [selected,     setSelected] = useState(null);

  const classes  = ['Tous', ...new Set(STUDENTS.map(s => s.class))];
  const statuses = ['Tous', ...new Set(STUDENTS.map(s => s.status))];

  const filtered = useMemo(() => {
    return STUDENTS
      .filter(s => {
        const q = search.toLowerCase();
        return (
          (s.name.toLowerCase().includes(q) || s.class.toLowerCase().includes(q)) &&
          (classFilter  === 'Tous' || s.class  === classFilter)  &&
          (statusFilter === 'Tous' || s.status === statusFilter)
        );
      })
      .sort((a, b) => {
        if (sortKey === 'avg')   return b.avg - a.avg;
        if (sortKey === 'name')  return a.name.localeCompare(b.name);
        return a.rank - b.rank;
      });
  }, [search, classFilter, statusFilter, sortKey]);

  const avgGlobal = (STUDENTS.reduce((s, e) => s + e.avg, 0) / STUDENTS.length).toFixed(1);
  const excellent = STUDENTS.filter(s => s.avg >= 16).length;
  const atRisk    = STUDENTS.filter(s => s.avg < 10).length;

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <PageHeader
        title={
          <div className="flex items-center gap-2">
            <AcademicCapIcon className="w-8 h-8 text-indigo-500" />
            <span>Rapports Étudiants</span>
          </div>
        }
        subtitle="Performances, présences et suivi individuel"
        action={
          <div className="flex items-center gap-3">
            <Button variant="secondary" icon={ArrowDownTrayIcon}>
              Exporter
            </Button>
            <Button icon={PrinterIcon}>
              Imprimer
            </Button>
          </div>
        }
      />

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Étudiants"
          value={STUDENTS.length}
          sub="Total inscrits"
          accentBgClass="bg-blue-50 dark:bg-blue-900/30"
          icon={<UserGroupIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
        />
        <StatCard
          label="Moyenne Générale"
          value={avgGlobal + '/20'}
          sub="Toutes classes"
          accentBgClass="bg-indigo-50 dark:bg-indigo-900/30"
          icon={<ChartBarIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />}
        />
        <StatCard
          label="Excellents"
          value={excellent}
          sub="Moyenne ≥ 16/20"
          accentBgClass="bg-emerald-50 dark:bg-emerald-900/30"
          icon={<StarIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />}
        />
        <StatCard
          label="En difficulté"
          value={atRisk}
          sub="Moyenne < 10/20"
          accentBgClass="bg-rose-50 dark:bg-rose-900/30"
          icon={<ExclamationTriangleIcon className="w-6 h-6 text-rose-600 dark:text-rose-400" />}
        />
      </div>

      <Card>
        {/* ── Filters ── */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute inset-y-0 left-3 my-auto w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Rechercher un étudiant…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm text-gray-900 dark:text-white"
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={classFilter}
              onChange={e => setClass(e.target.value)}
              options={classes.map(c => ({ value: c, label: c }))}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={statusFilter}
              onChange={e => setStatus(e.target.value)}
              options={statuses.map(s => ({ value: s, label: s }))}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={sortKey}
              onChange={e => setSort(e.target.value)}
              options={[
                { value: 'rank', label: 'Classement' },
                { value: 'avg', label: 'Moyenne' },
                { value: 'name', label: 'Nom' }
              ]}
            />
          </div>
        </div>

        {/* ── Student List ── */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-gray-400 dark:text-gray-500 font-bold text-sm">
              Aucun étudiant trouvé.
            </div>
          ) : filtered.map((s, i) => {
            const sc     = STATUS_CONFIG[s.status] || STATUS_CONFIG['Passable'];
            const trend  = TREND_ICONS[s.trend];
            const TrendIcon = trend.Icon;
            const isOpen = selected === s.id;

            return (
              <div
                key={s.id}
                className="border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setSelected(isOpen ? null : s.id)}
                  className="w-full text-left bg-white dark:bg-gray-900"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    {/* Rank */}
                    <span className="text-xs font-black text-gray-400 dark:text-gray-500 w-5 text-right flex-shrink-0">#{i + 1}</span>

                    <Avatar name={s.name}/>

                    {/* Name + class */}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 dark:text-white truncate">{s.name}</p>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{s.class}</p>
                    </div>

                    {/* Score bar – hidden on mobile */}
                    <div className="hidden sm:block flex-1 max-w-[200px]">
                      <ScoreBar avg={s.avg} barColor={sc.bar}/>
                    </div>

                    {/* Trend */}
                    <div className={`w-6 flex justify-center ${trend.color}`}>
                      <TrendIcon className="w-5 h-5 stroke-[3]" />
                    </div>

                    {/* Status badge */}
                    <div className="hidden sm:block w-28 text-right">
                      <Badge variant={sc.variant}>{s.status}</Badge>
                    </div>

                    {/* Chevron */}
                    <ChevronDownIcon 
                      className={`w-5 h-5 text-gray-400 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </div>
                </button>

                {/* Expandable detail */}
                {isOpen && (
                  <div className="border-t border-gray-100 dark:border-gray-700 px-5 py-4 bg-gray-50/50 dark:bg-gray-800/50 grid grid-cols-2 sm:grid-cols-4 gap-6">
                    {[
                      { label: 'Moyenne', value: `${s.avg.toFixed(1)} / 20` },
                      { label: 'Classement', value: `#${s.rank}` },
                      { label: 'Absences', value: `${s.absences} jours` },
                      { label: 'Mention', value: s.status },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">{label}</p>
                        <p className="text-sm font-black text-gray-900 dark:text-white">{value}</p>
                      </div>
                    ))}
                    <div className="col-span-2 sm:col-span-4 flex gap-3 mt-2">
                      <Button variant="secondary" size="sm">
                        Voir le bulletin complet
                      </Button>
                      <Button variant="secondary" size="sm" className="bg-white dark:bg-gray-900">
                        Contacter les parents
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
