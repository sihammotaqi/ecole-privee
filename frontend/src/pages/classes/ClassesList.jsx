import React, { useState, useMemo, useCallback } from 'react';

// ─── Données de démo ──────────────────────────────────────────────────────────
const DEMO_CLASSES = [
  { id: 1, name: '6ème A', level: '6ème', teacher: 'M. Dupont', students: 28, room: 'B101', schedule: 'Lun/Mer/Ven', status: 'active', subject: 'Mathématiques', color: '#4F46E5' },
  { id: 2, name: '6ème B', level: '6ème', teacher: 'Mme Martin', students: 30, room: 'B102', schedule: 'Mar/Jeu', status: 'active', subject: 'Français', color: '#0891B2' },
  { id: 3, name: '5ème A', level: '5ème', teacher: 'M. Bernard', students: 25, room: 'C201', schedule: 'Lun/Mer', status: 'active', subject: 'Histoire-Géo', color: '#059669' },
  { id: 4, name: '5ème B', level: '5ème', teacher: 'Mme Petit', students: 27, room: 'C202', schedule: 'Mar/Ven', status: 'inactive', subject: 'Sciences', color: '#D97706' },
  { id: 5, name: '4ème A', level: '4ème', teacher: 'M. Robert', students: 29, room: 'D301', schedule: 'Lun/Jeu', status: 'active', subject: 'Anglais', color: '#7C3AED' },
  { id: 6, name: '3ème A', level: '3ème', teacher: 'Mme Leroy', students: 24, room: 'D401', schedule: 'Mer/Ven', status: 'active', subject: 'Physique', color: '#DB2777' },
];

// ─── Sous-composants ──────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    active: { bg: '#ECFDF5', color: '#065F46', label: 'Active' },
    inactive: { bg: '#FEF3C7', color: '#92400E', label: 'Inactive' },
  };
  const s = styles[status] || styles.inactive;
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 99, letterSpacing: '0.02em', textTransform: 'uppercase' }}>
      {s.label}
    </span>
  );
};

const Avatar = ({ name, color }) => {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div style={{ width: 32, height: 32, borderRadius: '50%', background: color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color, flexShrink: 0, border: `1.5px solid ${color}40` }}>
      {initials}
    </div>
  );
};

const StatCard = ({ label, value, icon, accent }) => (
  <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
    <div style={{ width: 40, height: 40, borderRadius: 10, background: accent + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{icon}</div>
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, color: '#111827', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>{label}</div>
    </div>
  </div>
);

// ─── Composant Principal ───────────────────────────────────────────────────────
const ClassesList = ({ onCreateClass, onViewClass, onEditClass }) => {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [sortBy, setSortBy] = useState('name');

  const levels = useMemo(() => ['all', ...new Set(DEMO_CLASSES.map(c => c.level))], []);

  const filtered = useMemo(() => {
    return DEMO_CLASSES
      .filter(c => {
        const q = search.toLowerCase();
        const matchSearch = !q || c.name.toLowerCase().includes(q) || c.teacher.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q);
        const matchLevel = levelFilter === 'all' || c.level === levelFilter;
        const matchStatus = statusFilter === 'all' || c.status === statusFilter;
        return matchSearch && matchLevel && matchStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'students') return b.students - a.students;
        if (sortBy === 'teacher') return a.teacher.localeCompare(b.teacher);
        return 0;
      });
  }, [search, levelFilter, statusFilter, sortBy]);

  const stats = useMemo(() => ({
    total: DEMO_CLASSES.length,
    active: DEMO_CLASSES.filter(c => c.status === 'active').length,
    students: DEMO_CLASSES.reduce((sum, c) => sum + c.students, 0),
    teachers: new Set(DEMO_CLASSES.map(c => c.teacher)).size,
  }), []);

  const handleView = useCallback((id) => onViewClass?.(id), [onViewClass]);
  const handleEdit = useCallback((id) => onEditClass?.(id), [onEditClass]);

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", background: '#F9FAFB', minHeight: '100vh', padding: '32px 24px' }}>
      {/* ── Header ── */}
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>Gestion des Classes</h1>
            <p style={{ color: '#6B7280', margin: '4px 0 0', fontSize: 14 }}>Gérez et suivez toutes vos classes académiques</p>
          </div>
          <button
            onClick={onCreateClass}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#4F46E5', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 8px rgba(79,70,229,0.35)', transition: 'all 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#4338CA'}
            onMouseLeave={e => e.currentTarget.style.background = '#4F46E5'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Nouvelle Classe
          </button>
        </div>

        {/* ── Stats ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 28 }}>
          <StatCard label="Total classes" value={stats.total} icon="🎓" accent="#4F46E5" />
          <StatCard label="Classes actives" value={stats.active} icon="✅" accent="#059669" />
          <StatCard label="Élèves inscrits" value={stats.students} icon="👥" accent="#0891B2" />
          <StatCard label="Enseignants" value={stats.teachers} icon="👨‍🏫" accent="#D97706" />
        </div>

        {/* ── Barre de filtres ── */}
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: '16px 20px', marginBottom: 24, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          {/* Recherche */}
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="text"
              placeholder="Rechercher classe, prof, matière..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', color: '#111827', background: '#F9FAFB' }}
            />
          </div>
          {/* Niveau */}
          <select
            value={levelFilter}
            onChange={e => setLevelFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, color: '#374151', background: '#F9FAFB', cursor: 'pointer', outline: 'none' }}
          >
            {levels.map(l => <option key={l} value={l}>{l === 'all' ? 'Tous niveaux' : l}</option>)}
          </select>
          {/* Statut */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, color: '#374151', background: '#F9FAFB', cursor: 'pointer', outline: 'none' }}
          >
            <option value="all">Tous statuts</option>
            <option value="active">Actives</option>
            <option value="inactive">Inactives</option>
          </select>
          {/* Tri */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, color: '#374151', background: '#F9FAFB', cursor: 'pointer', outline: 'none' }}
          >
            <option value="name">Trier par nom</option>
            <option value="students">Trier par effectif</option>
            <option value="teacher">Trier par prof</option>
          </select>
          {/* Toggle vue */}
          <div style={{ display: 'flex', gap: 4, background: '#F3F4F6', borderRadius: 8, padding: 3, marginLeft: 'auto' }}>
            {['grid', 'list'].map(mode => (
              <button key={mode} onClick={() => setViewMode(mode)} style={{ padding: '5px 10px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 13, background: viewMode === mode ? '#fff' : 'transparent', color: viewMode === mode ? '#111827' : '#6B7280', boxShadow: viewMode === mode ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.15s' }}>
                {mode === 'grid' ? '⊞' : '☰'}
              </button>
            ))}
          </div>
        </div>

        {/* ── Résultats ── */}
        <div style={{ marginBottom: 12 }}>
          <p style={{ fontSize: 13, color: '#6B7280', margin: 0 }}>{filtered.length} classe{filtered.length !== 1 ? 's' : ''} trouvée{filtered.length !== 1 ? 's' : ''}</p>
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 12, border: '1px solid #E5E7EB' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <h3 style={{ color: '#374151', margin: '0 0 8px', fontSize: 18 }}>Aucune classe trouvée</h3>
            <p style={{ color: '#9CA3AF', margin: 0, fontSize: 14 }}>Essayez de modifier vos filtres de recherche</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
            {filtered.map(cls => <ClassCard key={cls.id} cls={cls} onView={handleView} onEdit={handleEdit} />)}
          </div>
        ) : (
          <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden' }}>
            {filtered.map((cls, i) => <ClassRow key={cls.id} cls={cls} onView={handleView} onEdit={handleEdit} last={i === filtered.length - 1} />)}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Carte de classe (Vue Grille) ─────────────────────────────────────────────
const ClassCard = ({ cls, onView, onEdit }) => {
  const [hovered, setHovered] = useState(false);
  const occupancy = Math.round((cls.students / 32) * 100);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ background: '#fff', border: `1px solid ${hovered ? cls.color + '80' : '#E5E7EB'}`, borderRadius: 14, overflow: 'hidden', transition: 'all 0.2s', transform: hovered ? 'translateY(-2px)' : 'none', boxShadow: hovered ? `0 8px 24px ${cls.color}20` : '0 1px 3px rgba(0,0,0,0.05)' }}
    >
      {/* Bande colorée */}
      <div style={{ height: 5, background: `linear-gradient(90deg, ${cls.color}, ${cls.color}80)` }} />
      <div style={{ padding: '20px' }}>
        {/* Header carte */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: cls.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, color: cls.color, border: `1.5px solid ${cls.color}30` }}>
              {cls.name.replace('ème', '').replace(' ', '')}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#111827' }}>{cls.name}</h3>
              <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>{cls.subject}</p>
            </div>
          </div>
          <StatusBadge status={cls.status} />
        </div>

        {/* Infos */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          <InfoItem icon="👨‍🏫" label="Enseignant" value={cls.teacher} />
          <InfoItem icon="🚪" label="Salle" value={cls.room} />
          <InfoItem icon="📅" label="Jours" value={cls.schedule} />
          <InfoItem icon="👥" label="Élèves" value={`${cls.students} élèves`} />
        </div>

        {/* Barre d'occupation */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 500 }}>OCCUPATION</span>
            <span style={{ fontSize: 11, color: cls.color, fontWeight: 700 }}>{occupancy}%</span>
          </div>
          <div style={{ height: 6, background: '#F3F4F6', borderRadius: 99 }}>
            <div style={{ height: '100%', width: `${occupancy}%`, background: `linear-gradient(90deg, ${cls.color}, ${cls.color}90)`, borderRadius: 99, transition: 'width 0.5s ease' }} />
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => onView(cls.id)} style={{ flex: 1, padding: '8px 0', background: cls.color + '10', color: cls.color, border: `1px solid ${cls.color}30`, borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = cls.color; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={e => { e.currentTarget.style.background = cls.color + '10'; e.currentTarget.style.color = cls.color; }}
          >
            Voir détails
          </button>
          <button onClick={() => onEdit(cls.id)} style={{ padding: '8px 14px', background: 'transparent', color: '#6B7280', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#F3F4F6'; e.currentTarget.style.color = '#374151'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6B7280'; }}
          >
            ✏️
          </button>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ icon, label, value }) => (
  <div>
    <div style={{ fontSize: 10, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>{label}</div>
    <div style={{ fontSize: 13, color: '#374151', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ fontSize: 12 }}>{icon}</span> {value}
    </div>
  </div>
);

// ─── Ligne de classe (Vue Liste) ──────────────────────────────────────────────
const ClassRow = ({ cls, onView, onEdit, last }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', borderBottom: last ? 'none' : '1px solid #F3F4F6', background: hovered ? '#F9FAFB' : '#fff', transition: 'background 0.15s', cursor: 'pointer' }}
    >
      <div style={{ width: 38, height: 38, borderRadius: 10, background: cls.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: cls.color, flexShrink: 0 }}>
        {cls.name.replace('ème', '').replace(' ', '')}
      </div>
      <div style={{ flex: '1 1 120px', minWidth: 0 }}>
        <div style={{ fontWeight: 600, color: '#111827', fontSize: 14 }}>{cls.name}</div>
        <div style={{ fontSize: 12, color: '#6B7280' }}>{cls.subject}</div>
      </div>
      <div style={{ flex: '1 1 140px', minWidth: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Avatar name={cls.teacher} color={cls.color} />
        <span style={{ fontSize: 13, color: '#374151', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cls.teacher}</span>
      </div>
      <div style={{ fontSize: 13, color: '#374151', flexShrink: 0, width: 60, textAlign: 'center' }}>
        <span style={{ fontWeight: 700 }}>{cls.students}</span> <span style={{ color: '#9CA3AF' }}>élèves</span>
      </div>
      <div style={{ flexShrink: 0, width: 55 }}><StatusBadge status={cls.status} /></div>
      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
        <button onClick={() => onView(cls.id)} style={{ padding: '6px 14px', background: cls.color, color: '#fff', border: 'none', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', opacity: hovered ? 1 : 0.85, transition: 'opacity 0.15s' }}>Voir</button>
        <button onClick={() => onEdit(cls.id)} style={{ padding: '6px 10px', background: 'transparent', color: '#6B7280', border: '1px solid #E5E7EB', borderRadius: 7, fontSize: 12, cursor: 'pointer' }}>✏️</button>
      </div>
    </div>
  );
};

export default ClassesList;