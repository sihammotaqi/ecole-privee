import React, { useState, useMemo, useCallback } from 'react';

// ─── Données de démonstration ───────────────────────────────────────────────
const EVALUATION_MOCK = {
  id: 'EVL-2024-042',
  titre: 'Contrôle sur les fractions — Chapitre 3',
  classe: '5ème A',
  matiere: 'Mathématiques',
  type: 'Contrôle de cours',
  typeIcon: '📋',
  date: '2024-03-15',
  periode: 'Trimestre 2',
  bareme: 20,
  coefficient: 2,
  description: 'Chapitres 1 à 3 — addition, soustraction et multiplication de fractions. Calculatrice non autorisée.',
  notifierParents: true,
  afficherEleve: true,
  rattrapage: false,
  creePar: 'M. Dupont',
  creeeLe: '2024-03-01',
  statut: 'notes_saisies', // 'brouillon' | 'publie' | 'notes_saisies' | 'cloture'
};

const ELEVES_MOCK = [
  { id: 1, nom: 'Amara', prenom: 'Fatoumata', note: 17.5, absent: false, commentaire: 'Excellent travail' },
  { id: 2, nom: 'Benali', prenom: 'Youcef', note: 12, absent: false, commentaire: '' },
  { id: 3, nom: 'Cissé', prenom: 'Moussa', note: null, absent: true, commentaire: 'Absent — justifié' },
  { id: 4, nom: 'Diallo', prenom: 'Aminata', note: 15, absent: false, commentaire: '' },
  { id: 5, nom: 'El Fassi', prenom: 'Karim', note: 8.5, absent: false, commentaire: 'Doit revoir le chapitre 2' },
  { id: 6, nom: 'Fontaine', prenom: 'Lucie', note: 19, absent: false, commentaire: 'Parfait' },
  { id: 7, nom: 'Gomis', prenom: 'Ibrahima', note: 11, absent: false, commentaire: '' },
  { id: 8, nom: 'Hadj', prenom: 'Samira', note: 14.5, absent: false, commentaire: '' },
  { id: 9, nom: 'Ibrahim', prenom: 'Ali', note: 6, absent: false, commentaire: 'En difficulté — prévoir soutien' },
  { id: 10, nom: 'Joly', prenom: 'Maxime', note: 16, absent: false, commentaire: '' },
  { id: 11, nom: 'Koné', prenom: 'Adama', note: 13, absent: false, commentaire: '' },
  { id: 12, nom: 'Laurent', prenom: 'Chloé', note: null, absent: true, commentaire: '' },
];

// ─── Utilitaires ─────────────────────────────────────────────────────────────

const noteColor = (note, bareme) => {
  if (note === null) return 'text-slate-400';
  const pct = note / bareme;
  if (pct >= 0.8) return 'text-emerald-600';
  if (pct >= 0.5) return 'text-amber-600';
  return 'text-rose-600';
};

const noteBg = (note, bareme) => {
  if (note === null) return 'bg-slate-50 border-slate-200';
  const pct = note / bareme;
  if (pct >= 0.8) return 'bg-emerald-50 border-emerald-200';
  if (pct >= 0.5) return 'bg-amber-50 border-amber-200';
  return 'bg-rose-50 border-rose-200';
};

const STATUT_CONFIG = {
  brouillon: { label: 'Brouillon', color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
  publie: { label: 'Publié', color: 'bg-sky-100 text-sky-700', dot: 'bg-sky-500' },
  notes_saisies: { label: 'Notes saisies', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  cloture: { label: 'Clôturé', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
};

// ─── Composants ───────────────────────────────────────────────────────────────

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className={`rounded-xl border p-4 flex items-start gap-3 ${color}`}>
    <span className="text-2xl mt-0.5">{icon}</span>
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-0.5">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const Badge = ({ children, className }) => (
  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${className}`}>
    {children}
  </span>
);

// Barre de distribution des notes
const DistributionBar = ({ eleves, bareme }) => {
  const buckets = [
    { label: '0–5', min: 0, max: 5, color: 'bg-rose-500' },
    { label: '5–10', min: 5, max: 10, color: 'bg-orange-400' },
    { label: '10–15', min: 10, max: 15, color: 'bg-amber-400' },
    { label: '15–20', min: 15, max: bareme, color: 'bg-emerald-500' },
  ];

  const noted = eleves.filter((e) => !e.absent && e.note !== null);
  const total = noted.length || 1;

  return (
    <div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Répartition des notes</p>
      <div className="flex items-end gap-1.5 h-20">
        {buckets.map((b) => {
          const count = noted.filter((e) => e.note >= b.min && e.note < b.max).length;
          const pct = (count / total) * 100;
          return (
            <div key={b.label} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs font-bold text-slate-600">{count > 0 ? count : ''}</span>
              <div
                className={`w-full rounded-t-md ${b.color} transition-all duration-500`}
                style={{ height: `${Math.max(pct * 0.6, count > 0 ? 8 : 2)}px` }}
              />
              <span className="text-[10px] text-slate-400 whitespace-nowrap">{b.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Ligne d'élève avec saisie de note inline
const EleveRow = ({ eleve, bareme, onEdit }) => {
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState(eleve.note?.toString() ?? '');

  const commit = () => {
    const v = parseFloat(inputVal);
    if (!isNaN(v) && v >= 0 && v <= bareme) {
      onEdit(eleve.id, 'note', v);
    } else if (inputVal === '') {
      onEdit(eleve.id, 'note', null);
    }
    setEditing(false);
  };

  return (
    <tr className="group hover:bg-slate-50/80 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
            {eleve.prenom[0]}{eleve.nom[0]}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">{eleve.nom} {eleve.prenom}</p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3">
        {eleve.absent ? (
          <Badge className="bg-slate-100 text-slate-500">ABS</Badge>
        ) : editing ? (
          <div className="flex items-center gap-1">
            <input
              type="number"
              min={0}
              max={bareme}
              step={0.5}
              value={inputVal}
              autoFocus
              onChange={(e) => setInputVal(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => e.key === 'Enter' && commit()}
              className="w-20 px-2 py-1 text-sm border-2 border-indigo-400 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <span className="text-xs text-slate-400">/{bareme}</span>
          </div>
        ) : (
          <button
            onClick={() => {
              setInputVal(eleve.note?.toString() ?? '');
              setEditing(true);
            }}
            className={`px-3 py-1 rounded-lg border text-sm font-bold transition-all ${noteBg(eleve.note, bareme)} ${noteColor(eleve.note, bareme)} hover:opacity-80 hover:shadow-sm`}
          >
            {eleve.note !== null ? `${eleve.note}` : <span className="text-slate-400 font-normal text-xs">Saisir</span>}
            {eleve.note !== null && <span className="text-xs font-normal text-slate-400">/{bareme}</span>}
          </button>
        )}
      </td>

      <td className="px-4 py-3 hidden md:table-cell">
        {eleve.note !== null && !eleve.absent && (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden max-w-[80px]">
              <div
                className={`h-full rounded-full transition-all ${eleve.note / bareme >= 0.8 ? 'bg-emerald-500' : eleve.note / bareme >= 0.5 ? 'bg-amber-400' : 'bg-rose-500'}`}
                style={{ width: `${(eleve.note / bareme) * 100}%` }}
              />
            </div>
            <span className="text-xs text-slate-400">{Math.round((eleve.note / bareme) * 100)}%</span>
          </div>
        )}
      </td>

      <td className="px-4 py-3 hidden lg:table-cell">
        <span className="text-xs text-slate-500 italic">
          {eleve.commentaire || <span className="text-slate-300">—</span>}
        </span>
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            title={eleve.absent ? 'Marquer présent' : 'Marquer absent'}
            onClick={() => onEdit(eleve.id, 'absent', !eleve.absent)}
            className="w-7 h-7 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center text-sm transition"
          >
            {eleve.absent ? '✓' : '✗'}
          </button>
        </div>
      </td>
    </tr>
  );
};

// ─── Composant principal ──────────────────────────────────────────────────────
const EvaluationDetails = ({ evaluationId, onBack }) => {
  const [eleves, setEleves] = useState(ELEVES_MOCK);
  const [activeTab, setActiveTab] = useState('notes');
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('tous');

  const eval_ = EVALUATION_MOCK; // Dans un vrai projet : fetch par evaluationId
  const statut = STATUT_CONFIG[eval_.statut];

  const handleEdit = useCallback((id, key, val) => {
    setEleves((prev) => prev.map((e) => (e.id === id ? { ...e, [key]: val } : e)));
  }, []);

  // Stats calculées
  const stats = useMemo(() => {
    const notes = eleves.filter((e) => !e.absent && e.note !== null).map((e) => e.note);
    const absents = eleves.filter((e) => e.absent).length;
    const nonNotes = eleves.filter((e) => !e.absent && e.note === null).length;
    if (!notes.length) return { moy: null, min: null, max: null, absents, nonNotes, total: eleves.length };
    const moy = notes.reduce((a, b) => a + b, 0) / notes.length;
    return {
      moy: moy.toFixed(2),
      min: Math.min(...notes),
      max: Math.max(...notes),
      absents,
      nonNotes,
      total: eleves.length,
    };
  }, [eleves]);

  // Filtrage
  const filteredEleves = useMemo(() => {
    return eleves.filter((e) => {
      const matchSearch = search === '' ||
        `${e.nom} ${e.prenom}`.toLowerCase().includes(search.toLowerCase());
      const matchStatut =
        filterStatut === 'tous' ||
        (filterStatut === 'notes' && e.note !== null && !e.absent) ||
        (filterStatut === 'manquants' && e.note === null && !e.absent) ||
        (filterStatut === 'absents' && e.absent);
      return matchSearch && matchStatut;
    });
  }, [eleves, search, filterStatut]);

  const TABS = [
    { id: 'notes', label: 'Saisie des notes', icon: '📝' },
    { id: 'stats', label: 'Statistiques', icon: '📊' },
    { id: 'infos', label: 'Informations', icon: 'ℹ️' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 px-6 py-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-white/70 text-sm">{eval_.typeIcon} {eval_.type}</span>
                <span className="text-white/40">·</span>
                <span className="text-white/70 text-sm">{eval_.periode}</span>
              </div>
              <h1 className="text-xl font-bold text-white">{eval_.titre}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="text-white/80 text-sm">🏫 {eval_.classe}</span>
                <span className="text-white/40">·</span>
                <span className="text-white/80 text-sm">🧪 {eval_.matiere}</span>
                <span className="text-white/40">·</span>
                <span className="text-white/80 text-sm">
                  📅 {new Date(eval_.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statut.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statut.dot}`} />
                {statut.label}
              </div>
              <div className="text-white/90 text-sm font-semibold">
                {eval_.bareme} pts · coef. {eval_.coefficient}
              </div>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="flex border-b border-slate-100 px-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all
                ${activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Onglet Notes ── */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          {/* Résumé rapide */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard icon="👥" label="Élèves" value={stats.total} color="bg-white border-slate-200" />
            <StatCard icon="📊" label="Moyenne" value={stats.moy ?? '—'} sub={stats.moy ? `/ ${eval_.bareme}` : 'Non calculée'} color="bg-white border-slate-200" />
            <StatCard icon="✅" label="Notes saisies" value={stats.total - (stats.nonNotes ?? 0) - (stats.absents ?? 0)} sub={`sur ${stats.total}`} color="bg-white border-slate-200" />
            <StatCard icon="❌" label="Absents" value={stats.absents ?? 0} color="bg-white border-slate-200" />
          </div>

          {/* Filtres */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap gap-3 items-center">
            <input
              type="text"
              placeholder="🔍 Rechercher un élève…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-[180px] px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
            <div className="flex gap-1">
              {[
                { id: 'tous', label: 'Tous' },
                { id: 'notes', label: 'Notés' },
                { id: 'manquants', label: 'Manquants' },
                { id: 'absents', label: 'Absents' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilterStatut(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                    ${filterStatut === f.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Élève</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Note</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Progression</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Commentaire</th>
                  <th className="px-4 py-3 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredEleves.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-400">
                      Aucun élève ne correspond aux critères.
                    </td>
                  </tr>
                ) : (
                  filteredEleves.map((eleve) => (
                    <EleveRow
                      key={eleve.id}
                      eleve={eleve}
                      bareme={eval_.bareme}
                      onEdit={handleEdit}
                    />
                  ))
                )}
              </tbody>
            </table>
            <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {filteredEleves.length} élève{filteredEleves.length > 1 ? 's' : ''} affiché{filteredEleves.length > 1 ? 's' : ''}
              </span>
              <span className="text-xs text-slate-400">
                Cliquez sur une note pour la modifier · ✗ pour marquer absent
              </span>
            </div>
          </div>

          {/* Actions principales */}
          <div className="flex flex-wrap justify-end gap-3">
            <button className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition flex items-center gap-2">
              📥 Exporter (.xlsx)
            </button>
            <button className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition flex items-center gap-2">
              🖨 Imprimer le relevé
            </button>
            <button className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition shadow-sm shadow-indigo-200 flex items-center gap-2">
              💾 Sauvegarder les notes
            </button>
          </div>
        </div>
      )}

      {/* ── Onglet Stats ── */}
      {activeTab === 'stats' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatCard icon="📊" label="Moyenne" value={stats.moy ?? '—'} sub={`/ ${eval_.bareme}`} color="bg-indigo-50 border-indigo-100" />
            <StatCard icon="🏆" label="Note max" value={stats.max ?? '—'} sub={`/ ${eval_.bareme}`} color="bg-emerald-50 border-emerald-100" />
            <StatCard icon="📉" label="Note min" value={stats.min ?? '—'} sub={`/ ${eval_.bareme}`} color="bg-rose-50 border-rose-100" />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <DistributionBar eleves={eleves} bareme={eval_.bareme} />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-4">Résumé de classe</p>
            <div className="space-y-3">
              {[
                { label: 'Taux de réussite (≥ 10)', value: `${Math.round((eleves.filter(e => !e.absent && e.note !== null && e.note >= 10).length / Math.max(eleves.filter(e => !e.absent && e.note !== null).length, 1)) * 100)}%`, color: 'bg-emerald-500' },
                { label: 'Notes ≥ 15 (mention)', value: `${eleves.filter(e => !e.absent && e.note !== null && e.note >= 15).length} élève(s)`, color: 'bg-indigo-500' },
                { label: 'Notes < 10', value: `${eleves.filter(e => !e.absent && e.note !== null && e.note < 10).length} élève(s)`, color: 'bg-rose-500' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span className="text-sm font-semibold text-slate-800">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Onglet Infos ── */}
      {activeTab === 'infos' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {[
              { icon: '🆔', label: 'Identifiant', value: eval_.id },
              { icon: '🏫', label: 'Classe', value: eval_.classe },
              { icon: '🧪', label: 'Matière', value: eval_.matiere },
              { icon: eval_.typeIcon, label: 'Type', value: eval_.type },
              { icon: '📅', label: 'Date', value: new Date(eval_.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) },
              { icon: '🗓', label: 'Période', value: eval_.periode },
              { icon: '🔢', label: 'Barème', value: `${eval_.bareme} points` },
              { icon: '⚖️', label: 'Coefficient', value: eval_.coefficient },
              { icon: '👤', label: 'Créé par', value: eval_.creePar },
              { icon: '🗓', label: 'Date de création', value: new Date(eval_.creeeLe).toLocaleDateString('fr-FR') },
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-center gap-4 px-5 py-3">
                <span className="text-base w-6 text-center">{icon}</span>
                <span className="text-sm text-slate-500 w-40 shrink-0">{label}</span>
                <span className="text-sm font-medium text-slate-800">{value}</span>
              </div>
            ))}
          </div>
          {eval_.description && (
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Description</p>
              <p className="text-sm text-slate-700">{eval_.description}</p>
            </div>
          )}

          <div className="px-5 py-4 border-t border-slate-100 flex flex-wrap gap-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide w-full mb-1">Options</p>
            {eval_.notifierParents && <Badge className="bg-amber-50 text-amber-700 border border-amber-200">🔔 Notification parents</Badge>}
            {eval_.afficherEleve && <Badge className="bg-sky-50 text-sky-700 border border-sky-200">👁 Visible élèves</Badge>}
            {eval_.rattrapage && <Badge className="bg-violet-50 text-violet-700 border border-violet-200">🔄 Rattrapage</Badge>}
          </div>

          <div className="px-5 py-4 border-t border-slate-100 flex flex-wrap gap-2 justify-end">
            <button className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition">
              ✏️ Modifier
            </button>
            <button className="px-4 py-2 rounded-lg border border-rose-200 text-sm font-medium text-rose-600 hover:bg-rose-50 transition">
              🗑 Supprimer
            </button>
          </div>
        </div>
      )}

      {/* Bouton retour */}
      {onBack && (
        <div>
          <button
            onClick={onBack}
            className="text-sm text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition"
          >
            ← Retour à la liste des évaluations
          </button>
        </div>
      )}
    </div>
  );
};

export default EvaluationDetails;