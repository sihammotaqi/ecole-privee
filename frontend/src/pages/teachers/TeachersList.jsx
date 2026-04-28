import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/* ───────── MOCK DATA ───────── */
const MOCK_TEACHERS = [
  { id: 1, firstName: 'Sophie', lastName: 'Martin', email: 'sophie.martin@school.fr', subject: 'Mathématiques', status: 'active', phone: '06 12 34 56 78', hireDate: '2018-09-01', avatar: 'SM' },
  { id: 2, firstName: 'Julien', lastName: 'Bernard', email: 'julien.bernard@school.fr', subject: 'Physique-Chimie', status: 'active', phone: '06 23 45 67 89', hireDate: '2020-09-01', avatar: 'JB' },
  { id: 3, firstName: 'Amina', lastName: 'Kaci', email: 'amina.kaci@school.fr', subject: 'Français', status: 'inactive', phone: '06 34 56 78 90', hireDate: '2015-09-01', avatar: 'AK' },
  { id: 4, firstName: 'Thomas', lastName: 'Dupont', email: 'thomas.dupont@school.fr', subject: 'Histoire-Géo', status: 'active', phone: '06 45 67 89 01', hireDate: '2022-01-15', avatar: 'TD' },
  { id: 5, firstName: 'Clara', lastName: 'Rousseau', email: 'clara.rousseau@school.fr', subject: 'Anglais', status: 'active', phone: '06 56 78 90 12', hireDate: '2019-09-01', avatar: 'CR' },
  { id: 6, firstName: 'Marc', lastName: 'Leroy', email: 'marc.leroy@school.fr', subject: 'EPS', status: 'inactive', phone: '06 67 89 01 23', hireDate: '2016-09-01', avatar: 'ML' },
];

const SUBJECT_COLORS = {
  'Mathématiques': '#4361ee',
  'Physique-Chimie': '#7209b7',
  'Français': '#f72585',
  'Histoire-Géo': '#e76f51',
  'Anglais': '#2ec4b6',
  'EPS': '#06d6a0',
};

/* ───────── STYLES ───────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

  .tl-root { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg-page); min-height: 100vh; padding: 2rem; transition: background .25s; }
  .tl-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
  .tl-title { font-size: 1.75rem; font-weight: 700; color: var(--text-primary); margin: 0; }
  .tl-title span { color: var(--accent); }
  .tl-subtitle { color: var(--text-muted); font-size: 0.9rem; margin: 0.25rem 0 0; }
  .tl-btn-add { background: var(--accent); color: #fff; border: none; border-radius: 10px; padding: 0.6rem 1.4rem; font-weight: 600; font-size: 0.9rem; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; transition: background 0.2s, transform 0.1s; }
  .tl-btn-add:hover { background: var(--accent-hover); transform: translateY(-1px); }

  .tl-toolbar { display: flex; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
  .tl-search-wrap { flex: 1; min-width: 220px; position: relative; }
  .tl-search-wrap svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-placeholder); }
  .tl-search { width: 100%; padding: 0.6rem 1rem 0.6rem 2.5rem; border: 1.5px solid var(--border); border-radius: 10px; font-size: 0.9rem; outline: none; background: var(--bg-input); color: var(--text-primary); transition: border-color 0.2s; box-sizing: border-box; }
  .tl-search:focus { border-color: var(--accent); }
  .tl-filter { padding: 0.6rem 1rem; border: 1.5px solid var(--border); border-radius: 10px; font-size: 0.9rem; background: var(--bg-input); color: var(--text-primary); cursor: pointer; outline: none; }

  .tl-stats { display: flex; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
  .tl-stat-card { background: var(--bg-card); border-radius: 12px; padding: 1rem 1.4rem; flex: 1; min-width: 140px; display: flex; align-items: center; gap: 1rem; box-shadow: var(--shadow-sm); }
  .tl-stat-icon { width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
  .tl-stat-val { font-size: 1.4rem; font-weight: 700; color: var(--text-primary); }
  .tl-stat-lbl { font-size: 0.78rem; color: var(--text-muted); }

  .tl-table-card { background: var(--bg-card); border-radius: 16px; box-shadow: var(--shadow-md); overflow: hidden; }
  .tl-table { width: 100%; border-collapse: collapse; }
  .tl-table thead { background: var(--bg-thead); }
  .tl-table th { padding: 0.85rem 1.2rem; text-align: left; font-size: 0.78rem; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: var(--text-muted); white-space: nowrap; }
  .tl-table td { padding: 0.9rem 1.2rem; font-size: 0.9rem; color: var(--text-secondary); border-top: 1px solid var(--border-light); vertical-align: middle; }
  .tl-table tbody tr { transition: background 0.15s; }
  .tl-table tbody tr:hover { background: var(--bg-card-hover); }

  .tl-avatar { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.8rem; color: #fff; flex-shrink: 0; }
  .tl-teacher-info { display: flex; align-items: center; gap: 0.75rem; }
  .tl-teacher-name { font-weight: 600; color: var(--text-primary); }
  .tl-teacher-email { font-size: 0.8rem; color: var(--text-placeholder); }
  .tl-badge { display: inline-block; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
  .tl-badge-active   { background: var(--badge-active-bg);   color: var(--badge-active-text); }
  .tl-badge-inactive { background: var(--badge-inactive-bg); color: var(--badge-inactive-text); }
  .tl-subject-pill { display: inline-block; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.78rem; font-weight: 500; color: #fff; }

  .tl-actions { display: flex; gap: 0.5rem; }
  .tl-btn-icon { width: 32px; height: 32px; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.15s, transform 0.1s; }
  .tl-btn-icon:hover { transform: scale(1.1); }
  .tl-btn-view { background: var(--btn-view-bg); color: var(--btn-view-fg); }
  .tl-btn-edit { background: var(--btn-edit-bg); color: var(--btn-edit-fg); }
  .tl-btn-del  { background: var(--btn-del-bg);  color: var(--btn-del-fg); }

  .tl-empty { text-align: center; padding: 3rem; color: var(--text-muted); }
  .tl-pagination { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.2rem; border-top: 1px solid var(--border-light); flex-wrap: wrap; gap: 0.5rem; }
  .tl-pag-info { font-size: 0.85rem; color: var(--text-muted); }
  .tl-pag-btns { display: flex; gap: 0.3rem; }
  .tl-pag-btn { width: 32px; height: 32px; border-radius: 8px; border: 1.5px solid var(--border); background: var(--bg-card); color: var(--text-primary); cursor: pointer; font-size: 0.85rem; transition: all 0.15s; }
  .tl-pag-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }
  .tl-pag-btn:hover:not(.active) { background: var(--bg-card-hover); }

  .tl-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn .2s; }
  .tl-modal { background: var(--bg-card); border-radius: 16px; padding: 2rem; width: 90%; max-width: 400px; box-shadow: var(--shadow-lg); animation: slideUp .2s; }
  .tl-modal h3 { margin: 0 0 0.5rem; font-size: 1.2rem; font-weight: 700; color: var(--text-primary); }
  .tl-modal p { color: var(--text-muted); font-size: 0.9rem; margin: 0 0 1.5rem; }
  .tl-modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
  .tl-btn-cancel { padding: 0.55rem 1.2rem; border: 1.5px solid var(--border); border-radius: 8px; background: var(--bg-card); color: var(--text-primary); cursor: pointer; font-weight: 500; }
  .tl-btn-danger { padding: 0.55rem 1.2rem; border: none; border-radius: 8px; background: #dc2626; color: #fff; cursor: pointer; font-weight: 600; }

  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

  @media (max-width: 768px) {
    .tl-root { padding: 1rem; }
    .tl-table th:nth-child(4), .tl-table td:nth-child(4),
    .tl-table th:nth-child(5), .tl-table td:nth-child(5) { display: none; }
  }
`;

/* ───────── COMPONENT ───────── */
const TeachersList = () => {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState(MOCK_TEACHERS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const PER_PAGE = 5;

  // Navigate helper (works even without router)
  const go = useCallback((path) => {
    navigate(path);
  }, [navigate]);

  const filtered = useMemo(() => teachers.filter(t => {
    const matchSearch = `${t.firstName} ${t.lastName} ${t.email} ${t.subject}`
      .toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchSearch && matchStatus;
  }), [teachers, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleDelete = useCallback(() => {
    setTeachers(prev => prev.filter(t => t.id !== deleteTarget.id));
    setDeleteTarget(null);
  }, [deleteTarget]);

  const avatarColor = (name) => {
    const colors = ['#4361ee','#7209b7','#f72585','#e76f51','#2ec4b6','#06d6a0','#fb8500'];
    let hash = 0;
    for (let c of name) hash = (hash * 31 + c.charCodeAt(0)) % colors.length;
    return colors[hash];
  };

  const activeCount = teachers.filter(t => t.status === 'active').length;

  return (
    <>
      <style>{styles}</style>
      <div className="tl-root">

        {/* Header */}
        <div className="tl-header">
          <div>
            <h1 className="tl-title">Gestion des <span>Enseignants</span></h1>
            <p className="tl-subtitle">{teachers.length} enseignants enregistrés</p>
          </div>
          <button className="tl-btn-add" onClick={() => go('/teachers/create')}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
            Ajouter un enseignant
          </button>
        </div>

        {/* Stats */}
        <div className="tl-stats">
          {[
            { icon: '👩‍🏫', label: 'Total', val: teachers.length, bg: '#eff6ff', color: '#3b82f6' },
            { icon: '✅', label: 'Actifs', val: activeCount, bg: '#d1fae5', color: '#059669' },
            { icon: '⏸️', label: 'Inactifs', val: teachers.length - activeCount, bg: '#fee2e2', color: '#dc2626' },
          ].map(s => (
            <div key={s.label} className="tl-stat-card">
              <div className="tl-stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
              <div>
                <div className="tl-stat-val">{s.val}</div>
                <div className="tl-stat-lbl">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="tl-toolbar">
          <div className="tl-search-wrap">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input className="tl-search" placeholder="Rechercher un enseignant..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="tl-filter" value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="all">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </select>
        </div>

        {/* Table */}
        <div className="tl-table-card">
          <table className="tl-table">
            <thead>
              <tr>
                <th>Enseignant</th>
                <th>Matière</th>
                <th>Téléphone</th>
                <th>Date d'embauche</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan="6"><div className="tl-empty">
                  <div style={{fontSize:'2.5rem',marginBottom:'.5rem'}}>🔍</div>
                  Aucun enseignant trouvé
                </div></td></tr>
              ) : paginated.map(t => (
                <tr key={t.id}>
                  <td>
                    <div className="tl-teacher-info">
                      <div className="tl-avatar" style={{ background: avatarColor(t.lastName) }}>{t.avatar}</div>
                      <div>
                        <div className="tl-teacher-name">{t.firstName} {t.lastName}</div>
                        <div className="tl-teacher-email">{t.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="tl-subject-pill"
                      style={{ background: SUBJECT_COLORS[t.subject] || '#4361ee' }}>
                      {t.subject}
                    </span>
                  </td>
                  <td>{t.phone}</td>
                  <td>{new Date(t.hireDate).toLocaleDateString('fr-FR')}</td>
                  <td>
                    <span className={`tl-badge ${t.status === 'active' ? 'tl-badge-active' : 'tl-badge-inactive'}`}>
                      {t.status === 'active' ? '● Actif' : '● Inactif'}
                    </span>
                  </td>
                  <td>
                    <div className="tl-actions">
                      <button className="tl-btn-icon tl-btn-view" title="Voir" onClick={() => go(`/teachers/${t.id}`)}>
                        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                      <button className="tl-btn-icon tl-btn-edit" title="Modifier" onClick={() => go(`/teachers/${t.id}/edit`)}>
                        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button className="tl-btn-icon tl-btn-del" title="Supprimer" onClick={() => setDeleteTarget(t)}>
                        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="tl-pagination">
              <span className="tl-pag-info">
                {(page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE, filtered.length)} sur {filtered.length}
              </span>
              <div className="tl-pag-btns">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} className={`tl-pag-btn ${page === i+1 ? 'active' : ''}`}
                    onClick={() => setPage(i+1)}>{i+1}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Delete Modal */}
        {deleteTarget && (
          <div className="tl-modal-overlay" onClick={() => setDeleteTarget(null)}>
            <div className="tl-modal" onClick={e => e.stopPropagation()}>
              <h3>Supprimer l'enseignant</h3>
              <p>Êtes-vous sûr de vouloir supprimer <strong>{deleteTarget.firstName} {deleteTarget.lastName}</strong> ? Cette action est irréversible.</p>
              <div className="tl-modal-actions">
                <button className="tl-btn-cancel" onClick={() => setDeleteTarget(null)}>Annuler</button>
                <button className="tl-btn-danger" onClick={handleDelete}>Supprimer</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default TeachersList;