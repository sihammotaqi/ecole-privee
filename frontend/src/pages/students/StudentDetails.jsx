import React, { useState } from 'react';

/**
 * StudentDetails — Fiche détaillée d'un étudiant
 * Fonctionnalités : infos générales, notes par matière, historique, onglets
 */

// ── Mock data ────────────────────────────────────────────────────
const MOCK_STUDENT = {
  id: 2,
  firstName: 'Thomas',
  lastName: 'Mercier',
  email: 't.mercier@univ.fr',
  phone: '+33 6 12 34 56 78',
  level: 'M1',
  group: 'B',
  gpa: 16.2,
  status: 'active',
  avatar: 'TM',
  birthDate: '2001-04-14',
  address: '12 rue des Lilas, 75011 Paris',
  enrolledSince: '2020-09-01',
  courses: [
    { name: 'Algorithmique avancée', code: 'INF501', credits: 6, grade: 17.5, coeff: 2 },
    { name: 'Base de données',       code: 'INF502', credits: 4, grade: 15.0, coeff: 1.5 },
    { name: 'Réseaux',               code: 'INF503', credits: 4, grade: 16.0, coeff: 1.5 },
    { name: 'Projet logiciel',        code: 'INF504', credits: 6, grade: 18.0, coeff: 2 },
    { name: 'Anglais technique',      code: 'LAN501', credits: 2, grade: 14.5, coeff: 1 },
  ],
  history: [
    { date: '2024-10-03', event: 'Note modifiée — INF501', type: 'grade' },
    { date: '2024-09-15', event: 'Inscription M1 validée', type: 'enroll' },
    { date: '2024-06-20', event: 'Passage en M1 — mention Bien', type: 'success' },
    { date: '2023-09-10', event: 'Inscription L3 validée', type: 'enroll' },
  ],
};

const STATUS_CONFIG = {
  active:   { label: 'Actif',     color: 'bg-emerald-100 text-emerald-700' },
  warning:  { label: 'Attention', color: 'bg-amber-100 text-amber-700' },
  inactive: { label: 'Inactif',   color: 'bg-slate-100 text-slate-500' },
};

const HISTORY_ICON = {
  grade:   { path: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 0 2-2h2a2 2 0 0 0 2 2', bg: 'bg-sky-100 text-sky-600' },
  enroll:  { path: 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM3 20a6 6 0 0 1 12 0v1H3v-1z', bg: 'bg-violet-100 text-violet-600' },
  success: { path: 'M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z', bg: 'bg-emerald-100 text-emerald-600' },
};

const TABS = ['Aperçu', 'Notes', 'Historique'];

// ── Helpers ──────────────────────────────────────────────────────

const gradeColor = (g) =>
  g >= 14 ? 'text-emerald-600' : g >= 10 ? 'text-amber-600' : 'text-rose-500';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

// ── Main Component ────────────────────────────────────────────────

export default function StudentDetails({ student = MOCK_STUDENT, onBack, onEdit }) {
  const [tab, setTab] = useState(0);

  const weighted = student.courses.reduce((acc, c) => acc + c.grade * c.coeff, 0);
  const totalCoeff = student.courses.reduce((acc, c) => acc + c.coeff, 0);
  const avg = weighted / totalCoeff;
  const mention = avg >= 16 ? 'Très Bien' : avg >= 14 ? 'Bien' : avg >= 12 ? 'Assez Bien' : avg >= 10 ? 'Passable' : 'Ajourné';

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      {/* ── Back + Actions ── */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors"
          aria-label="Retour à la liste"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Retour
        </button>
        <button
          onClick={() => onEdit?.(student)}
          className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 active:scale-95 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Modifier
        </button>
      </div>

      {/* ── Profile card ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <div className="w-16 h-16 rounded-2xl bg-violet-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0" aria-hidden="true">
            {student.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-xl font-bold text-slate-900">{student.firstName} {student.lastName}</h1>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${STATUS_CONFIG[student.status].color}`}>
                {STATUS_CONFIG[student.status].label}
              </span>
            </div>
            <p className="text-sm text-slate-500">{student.email}</p>
            <div className="flex flex-wrap gap-3 mt-3">
              <Chip icon="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" label={student.level} />
              <Chip icon="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0" label={`Groupe ${student.group}`} />
              <Chip icon="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z" label={`Inscrit le ${formatDate(student.enrolledSince)}`} />
            </div>
          </div>
          {/* GPA summary */}
          <div className="sm:text-right shrink-0">
            <p className={`text-3xl font-extrabold ${gradeColor(avg)}`}>{avg.toFixed(2)}<span className="text-base font-semibold text-slate-400">/20</span></p>
            <p className="text-sm font-semibold text-slate-500">{mention}</p>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-6 w-fit">
        {TABS.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            role="tab"
            aria-selected={tab === i}
            className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all ${tab === i ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >{t}</button>
        ))}
      </div>

      {/* ── Tab content ── */}
      {tab === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InfoCard title="Informations personnelles" items={[
            { label: 'Date de naissance', value: formatDate(student.birthDate) },
            { label: 'Téléphone',         value: student.phone },
            { label: 'Adresse',           value: student.address },
          ]} />
          <InfoCard title="Informations académiques" items={[
            { label: 'Niveau',     value: student.level },
            { label: 'Groupe',     value: student.group },
            { label: 'Inscription', value: formatDate(student.enrolledSince) },
          ]} />
          {/* Stat cards */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Résumé des notes</h2>
            <div className="flex justify-around">
              <StatMini label="Meilleure note" value={Math.max(...student.courses.map(c => c.grade)).toFixed(1)} color="text-emerald-600" />
              <StatMini label="Moyenne pondérée" value={avg.toFixed(2)} color="text-violet-600" />
              <StatMini label="Crédits ECTS" value={student.courses.reduce((a, c) => a + c.credits, 0)} color="text-sky-600" />
            </div>
          </div>
        </div>
      )}

      {tab === 1 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                <th className="px-5 py-3 text-left font-semibold">Matière</th>
                <th className="px-5 py-3 text-left font-semibold">Code</th>
                <th className="px-5 py-3 text-center font-semibold">Crédits</th>
                <th className="px-5 py-3 text-center font-semibold">Coeff.</th>
                <th className="px-5 py-3 text-right font-semibold">Note</th>
              </tr>
            </thead>
            <tbody>
              {student.courses.map((c, i) => (
                <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-800">{c.name}</td>
                  <td className="px-5 py-3.5 text-slate-400 font-mono text-xs">{c.code}</td>
                  <td className="px-5 py-3.5 text-center text-slate-600">{c.credits}</td>
                  <td className="px-5 py-3.5 text-center text-slate-600">{c.coeff}</td>
                  <td className={`px-5 py-3.5 text-right font-bold ${gradeColor(c.grade)}`}>{c.grade.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50">
                <td colSpan={4} className="px-5 py-3 text-sm font-semibold text-slate-600">Moyenne pondérée</td>
                <td className={`px-5 py-3 text-right font-extrabold text-base ${gradeColor(avg)}`}>{avg.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {tab === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <ol className="relative border-l border-slate-200 space-y-6 ml-2">
            {student.history.map((h, i) => {
              const cfg = HISTORY_ICON[h.type] || HISTORY_ICON.enroll;
              return (
                <li key={i} className="ml-6">
                  <span className={`absolute -left-3 w-6 h-6 rounded-full flex items-center justify-center ${cfg.bg}`} aria-hidden="true">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={cfg.path} />
                    </svg>
                  </span>
                  <p className="text-sm font-semibold text-slate-800">{h.event}</p>
                  <time className="text-xs text-slate-400">{formatDate(h.date)}</time>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}

/* ── Sub-components ── */

const Chip = ({ icon, label }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
    <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={icon} />
    </svg>
    {label}
  </span>
);

const InfoCard = ({ title, items }) => (
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
    <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">{title}</h2>
    <dl className="space-y-3">
      {items.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-sm text-slate-400 shrink-0">{label}</dt>
          <dd className="text-sm font-semibold text-slate-800 text-right">{value}</dd>
        </div>
      ))}
    </dl>
  </div>
);

const StatMini = ({ label, value, color }) => (
  <div className="text-center">
    <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
    <p className="text-xs text-slate-400 mt-0.5">{label}</p>
  </div>
);