import React, { useState, useMemo } from 'react';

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
  'Excellent':   { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', bar: 'bg-emerald-500' },
  'Très Bien':   { bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    bar: 'bg-blue-500'    },
  'Bien':        { bg: 'bg-indigo-50',  text: 'text-indigo-700',  border: 'border-indigo-200',  bar: 'bg-indigo-400'  },
  'Assez Bien':  { bg: 'bg-violet-50',  text: 'text-violet-700',  border: 'border-violet-200',  bar: 'bg-violet-400'  },
  'Passable':    { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   bar: 'bg-amber-400'   },
  'Insuffisant': { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',    bar: 'bg-rose-500'    },
};

const TREND_ICONS = {
  up:     { icon: '↑', color: 'text-emerald-500' },
  down:   { icon: '↓', color: 'text-rose-500'    },
  stable: { icon: '→', color: 'text-slate-400'   },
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
  <div className="flex items-center gap-2">
    <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
      <div
        className={`h-full rounded-full ${barColor} transition-all duration-500`}
        style={{ width: `${(avg / 20) * 100}%` }}
      />
    </div>
    <span className="text-sm font-bold text-slate-700 tabular-nums w-8 text-right">{avg.toFixed(1)}</span>
  </div>
);

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, accent, sub }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start gap-4">
    <div className={`p-3 rounded-xl ${accent} flex-shrink-0`}>{icon}</div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{label}</p>
      <p className="text-2xl font-black text-slate-900 mt-0.5">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────
const StudentReports = () => {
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
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* ── Header ── */}
      <div className="bg-white border-b border-slate-100 px-6 py-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">🎓</span>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Rapports Étudiants</h1>
            </div>
            <p className="text-sm text-slate-500">Performances, présences et suivi individuel</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 text-sm font-semibold text-slate-700 bg-slate-100 px-4 py-2.5 rounded-xl hover:bg-slate-200 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
              </svg>
              Exporter
            </button>
            <button className="flex items-center gap-2 text-sm font-semibold text-white bg-blue-600 px-4 py-2.5 rounded-xl hover:bg-blue-700 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>
              </svg>
              Imprimer
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* ── Stats ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Étudiants"
            value={STUDENTS.length}
            sub="Total inscrits"
            accent="bg-blue-50"
            icon={<svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>}
          />
          <StatCard
            label="Moyenne Générale"
            value={avgGlobal + '/20'}
            sub="Toutes classes"
            accent="bg-indigo-50"
            icon={<svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>}
          />
          <StatCard
            label="Excellents"
            value={excellent}
            sub="Moyenne ≥ 16/20"
            accent="bg-emerald-50"
            icon={<svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>}
          />
          <StatCard
            label="En difficulté"
            value={atRisk}
            sub="Moyenne < 10/20"
            accent="bg-rose-50"
            icon={<svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>}
          />
        </div>

        {/* ── Filters ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="m21 21-4.35-4.35"/></svg>
              </span>
              <input
                type="text"
                placeholder="Rechercher un étudiant…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition"
              />
            </div>
            <select value={classFilter}  onChange={e => setClass(e.target.value)}
              className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none appearance-none cursor-pointer">
              {classes.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={statusFilter} onChange={e => setStatus(e.target.value)}
              className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none appearance-none cursor-pointer">
              {statuses.map(s => <option key={s}>{s}</option>)}
            </select>
            <select value={sortKey} onChange={e => setSort(e.target.value)}
              className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none appearance-none cursor-pointer">
              <option value="rank">Classement</option>
              <option value="avg">Moyenne</option>
              <option value="name">Nom</option>
            </select>
          </div>
        </div>

        {/* ── Student List ── */}
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-16 text-center text-slate-400">
              Aucun étudiant trouvé.
            </div>
          ) : filtered.map((s, i) => {
            const sc     = STATUS_CONFIG[s.status] || STATUS_CONFIG['Passable'];
            const trend  = TREND_ICONS[s.trend];
            const isOpen = selected === s.id;

            return (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setSelected(isOpen ? null : s.id)}
                  className="w-full text-left"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50/60 transition-colors">
                    {/* Rank */}
                    <span className="text-xs font-black text-slate-300 w-5 text-right flex-shrink-0">#{i + 1}</span>

                    <Avatar name={s.name}/>

                    {/* Name + class */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{s.name}</p>
                      <p className="text-xs text-slate-400">{s.class}</p>
                    </div>

                    {/* Score bar – hidden on mobile */}
                    <div className="hidden sm:block flex-1 max-w-[160px]">
                      <ScoreBar avg={s.avg} barColor={sc.bar}/>
                    </div>

                    {/* Trend */}
                    <span className={`text-sm font-bold ${trend.color} w-5 text-center`}>{trend.icon}</span>

                    {/* Status badge */}
                    <span className={`hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sc.bg} ${sc.text} ${sc.border}`}>
                      {s.status}
                    </span>

                    {/* Chevron */}
                    <svg className={`w-4 h-4 text-slate-300 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
                    </svg>
                  </div>
                </button>

                {/* Expandable detail */}
                {isOpen && (
                  <div className="border-t border-slate-50 px-5 py-4 bg-slate-50/50 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Moyenne', value: `${s.avg.toFixed(1)} / 20` },
                      { label: 'Classement', value: `#${s.rank}` },
                      { label: 'Absences', value: `${s.absences} jours` },
                      { label: 'Mention', value: s.status },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
                        <p className="text-sm font-bold text-slate-700">{value}</p>
                      </div>
                    ))}
                    <div className="col-span-2 sm:col-span-4 flex gap-2 mt-2">
                      <button className="px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition">
                        Voir le bulletin complet
                      </button>
                      <button className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition">
                        Contacter les parents
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StudentReports;
