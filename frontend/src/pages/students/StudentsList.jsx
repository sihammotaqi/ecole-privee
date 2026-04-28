import React, { useState, useMemo, useCallback } from 'react';

/**
 * StudentsList — Liste principale des étudiants
 * Fonctionnalités : recherche, tri, filtrage, pagination, actions rapides
 */

const MOCK_STUDENTS = [
  { id: 1, firstName: 'Camille', lastName: 'Fontaine', email: 'c.fontaine@univ.fr', level: 'L3', group: 'A', gpa: 14.8, status: 'active', avatar: 'CF' },
  { id: 2, firstName: 'Thomas', lastName: 'Mercier', email: 't.mercier@univ.fr', level: 'M1', group: 'B', gpa: 16.2, status: 'active', avatar: 'TM' },
  { id: 3, firstName: 'Léa', lastName: 'Dubois', email: 'l.dubois@univ.fr', level: 'L2', group: 'A', gpa: 11.5, status: 'warning', avatar: 'LD' },
  { id: 4, firstName: 'Nathan', lastName: 'Bernard', email: 'n.bernard@univ.fr', level: 'M2', group: 'C', gpa: 17.1, status: 'active', avatar: 'NB' },
  { id: 5, firstName: 'Sophie', lastName: 'Laurent', email: 's.laurent@univ.fr', level: 'L3', group: 'B', gpa: 9.8, status: 'inactive', avatar: 'SL' },
  { id: 6, firstName: 'Mathieu', lastName: 'Petit', email: 'm.petit@univ.fr', level: 'L1', group: 'A', gpa: 13.4, status: 'active', avatar: 'MP' },
  { id: 7, firstName: 'Clara', lastName: 'Moreau', email: 'c.moreau@univ.fr', level: 'M1', group: 'C', gpa: 15.9, status: 'active', avatar: 'CM' },
  { id: 8, firstName: 'Hugo', lastName: 'Simon', email: 'h.simon@univ.fr', level: 'L2', group: 'B', gpa: 12.3, status: 'warning', avatar: 'HS' },
];

const STATUS_CONFIG = {
  active:   { label: 'Actif',      color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  warning:  { label: 'Attention',  color: 'bg-amber-100 text-amber-700 border-amber-200' },
  inactive: { label: 'Inactif',    color: 'bg-slate-100 text-slate-500 border-slate-200' },
};

const AVATAR_COLORS = [
  'bg-violet-500', 'bg-sky-500', 'bg-rose-500',
  'bg-amber-500', 'bg-teal-500', 'bg-indigo-500',
];

const getAvatarColor = (id) => AVATAR_COLORS[id % AVATAR_COLORS.length];

const GpaBar = ({ gpa }) => {
  const pct = (gpa / 20) * 100;
  const color = gpa >= 14 ? 'bg-emerald-400' : gpa >= 10 ? 'bg-amber-400' : 'bg-rose-400';
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-semibold text-slate-700">{gpa.toFixed(1)}</span>
    </div>
  );
};

export default function StudentsList({ onView, onCreate, onEdit, onDelete }) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortKey, setSortKey] = useState('lastName');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(new Set());
  const PER_PAGE = 5;

  const handleSort = useCallback((key) => {
    setSortDir(prev => (sortKey === key && prev === 'asc') ? 'desc' : 'asc');
    setSortKey(key);
  }, [sortKey]);

  const filtered = useMemo(() => {
    return MOCK_STUDENTS
      .filter(s => {
        const q = search.toLowerCase();
        const matchSearch = !q ||
          s.firstName.toLowerCase().includes(q) ||
          s.lastName.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q);
        const matchLevel  = levelFilter === 'all' || s.level === levelFilter;
        const matchStatus = statusFilter === 'all' || s.status === statusFilter;
        return matchSearch && matchLevel && matchStatus;
      })
      .sort((a, b) => {
        const va = a[sortKey], vb = b[sortKey];
        const cmp = typeof va === 'number' ? va - vb : va.localeCompare(vb);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [search, levelFilter, statusFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const allSelected = paginated.length > 0 && paginated.every(s => selected.has(s.id));
  const toggleAll = () => {
    if (allSelected) setSelected(prev => { const n = new Set(prev); paginated.forEach(s => n.delete(s.id)); return n; });
    else setSelected(prev => { const n = new Set(prev); paginated.forEach(s => n.add(s.id)); return n; });
  };

  const levels = [...new Set(MOCK_STUDENTS.map(s => s.level))].sort();

  const SortIcon = ({ col }) => (
    <span className={`ml-1 text-xs transition-opacity ${sortKey === col ? 'opacity-100' : 'opacity-30'}`}>
      {sortKey === col && sortDir === 'desc' ? '↓' : '↑'}
    </span>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Étudiants</h1>
          <p className="text-slate-500 text-sm mt-0.5">{filtered.length} résultat{filtered.length !== 1 ? 's' : ''} trouvé{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={onCreate}
          className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 active:scale-95 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm transition-all duration-150"
          aria-label="Ajouter un étudiant"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Ajouter
        </button>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" /></svg>
          <input
            type="search"
            placeholder="Rechercher un étudiant…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
            aria-label="Recherche"
          />
        </div>
        <select
          value={levelFilter}
          onChange={e => { setLevelFilter(e.target.value); setPage(1); }}
          className="px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 cursor-pointer"
          aria-label="Filtrer par niveau"
        >
          <option value="all">Tous les niveaux</option>
          {levels.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 cursor-pointer"
          aria-label="Filtrer par statut"
        >
          <option value="all">Tous les statuts</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* ── Bulk action bar ── */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 bg-violet-50 border border-violet-200 rounded-xl px-4 py-2.5 mb-4 text-sm font-medium text-violet-700 animate-fade-in">
          <span>{selected.size} sélectionné{selected.size > 1 ? 's' : ''}</span>
          <button className="ml-auto text-rose-500 hover:text-rose-700 transition-colors">Supprimer</button>
          <button onClick={() => setSelected(new Set())} className="text-slate-400 hover:text-slate-600 transition-colors">Annuler</button>
        </div>
      )}

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="grid">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="w-10 px-4 py-3">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded accent-violet-600 cursor-pointer" aria-label="Sélectionner tout" />
                </th>
                {[
                  { key: 'lastName', label: 'Étudiant' },
                  { key: 'level',    label: 'Niveau' },
                  { key: 'group',    label: 'Groupe' },
                  { key: 'gpa',      label: 'Moyenne' },
                  { key: 'status',   label: 'Statut' },
                ].map(col => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide cursor-pointer hover:text-slate-800 select-none transition-colors"
                  >
                    {col.label}<SortIcon col={col.key} />
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-slate-400 text-sm">Aucun étudiant trouvé.</td></tr>
              ) : paginated.map((student, i) => (
                <tr
                  key={student.id}
                  className={`border-b border-slate-50 last:border-0 transition-colors ${selected.has(student.id) ? 'bg-violet-50' : 'hover:bg-slate-50'}`}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <td className="px-4 py-3.5">
                    <input type="checkbox" checked={selected.has(student.id)} onChange={() => toggleSelect(student.id)} className="rounded accent-violet-600 cursor-pointer" aria-label={`Sélectionner ${student.firstName}`} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg ${getAvatarColor(student.id)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}
                        aria-hidden="true">{student.avatar}</div>
                      <div>
                        <p className="font-semibold text-slate-900">{student.firstName} {student.lastName}</p>
                        <p className="text-slate-400 text-xs">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-md">{student.level}</span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 font-medium">{student.group}</td>
                  <td className="px-4 py-3.5"><GpaBar gpa={student.gpa} /></td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_CONFIG[student.status].color}`}>
                      {STATUS_CONFIG[student.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <ActionBtn title="Voir" onClick={() => onView?.(student)} icon="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      <ActionBtn title="Modifier" onClick={() => onEdit?.(student)} icon="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.828l8.586-8.586z" color="text-sky-500 hover:bg-sky-50" />
                      <ActionBtn title="Supprimer" onClick={() => onDelete?.(student)} icon="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3M4 7h16" color="text-rose-400 hover:bg-rose-50" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50">
          <p className="text-xs text-slate-400">
            {Math.min((page - 1) * PER_PAGE + 1, filtered.length)}–{Math.min(page * PER_PAGE, filtered.length)} sur {filtered.length}
          </p>
          <div className="flex gap-1">
            <PaginBtn onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} label="Précédent">‹</PaginBtn>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 text-xs rounded-lg font-semibold transition-all ${p === page ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                aria-current={p === page ? 'page' : undefined}
              >{p}</button>
            ))}
            <PaginBtn onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} label="Suivant">›</PaginBtn>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Sub-components ── */

const ActionBtn = ({ title, onClick, icon, color = 'text-slate-400 hover:bg-slate-100' }) => (
  <button
    title={title}
    aria-label={title}
    onClick={onClick}
    className={`p-1.5 rounded-lg transition-colors ${color}`}
  >
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={icon} />
    </svg>
  </button>
);

const PaginBtn = ({ children, onClick, disabled, label }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    className="w-8 h-8 text-sm rounded-lg text-slate-500 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
  >{children}</button>
);