import React, { useState, useMemo } from 'react';
import { ChartBarIcon, UserGroupIcon, CalendarDaysIcon, DocumentTextIcon, CheckBadgeIcon, StarIcon } from '@heroicons/react/24/outline';
// ─── Données de démo ──────────────────────────────────────────────────────────
const DEMO_CLASS = {
  id: 1,
  name: '6ème A',
  level: '6ème',
  teacher: 'M. Dupont',
  subject: 'Mathématiques',
  room: 'B101',
  schedule: 'Lun/Mer/Ven',
  status: 'active',
  color: '#4F46E5',
  description: 'Classe de 6ème axée sur les mathématiques fondamentales et l\'éveil scientifique.',
  year: '2024-2025',
  capacity: 32,
};

const DEMO_STUDENTS = [
  { id: 1, name: 'Alice Dupont', gender: 'F', average: 15.5, attendance: 98, status: 'excellent' },
  { id: 2, name: 'Baptiste Martin', gender: 'M', average: 12.3, attendance: 92, status: 'good' },
  { id: 3, name: 'Clara Bernard', gender: 'F', average: 9.8, attendance: 85, status: 'attention' },
  { id: 4, name: 'David Petit', gender: 'M', average: 16.2, attendance: 100, status: 'excellent' },
  { id: 5, name: 'Emma Leroy', gender: 'F', average: 13.7, attendance: 94, status: 'good' },
  { id: 6, name: 'Félix Robert', gender: 'M', average: 7.4, attendance: 74, status: 'risk' },
  { id: 7, name: 'Gabi Moreau', gender: 'F', average: 14.9, attendance: 96, status: 'good' },
  { id: 8, name: 'Hugo Simon', gender: 'M', average: 11.2, attendance: 89, status: 'good' },
];

const SCHEDULE = [
  { day: 'Lundi', time: '08h00–10h00', subject: 'Mathématiques', room: 'B101', type: 'cours' },
  { day: 'Lundi', time: '14h00–16h00', subject: 'TD Maths', room: 'B104', type: 'td' },
  { day: 'Mercredi', time: '09h00–11h00', subject: 'Mathématiques', room: 'B101', type: 'cours' },
  { day: 'Vendredi', time: '10h00–12h00', subject: 'Évaluation', room: 'B101', type: 'exam' },
];

const GRADES = [
  { id: 1, title: 'Contrôle Ch.1 – Nombres entiers', date: '15/01/2025', average: 13.4, max: 18.5, min: 4.5 },
  { id: 2, title: 'DS Ch.2 – Fractions', date: '05/02/2025', average: 11.8, max: 19.0, min: 3.0 },
  { id: 3, title: 'Interrogation Ch.3', date: '20/02/2025', average: 14.2, max: 20.0, min: 7.5 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getStatusStyle = (status) => ({
  excellent: { bg: '#ECFDF5', color: '#065F46', label: 'Excellent' },
  good: { bg: '#EFF6FF', color: '#1E40AF', label: 'Bon niveau' },
  attention: { bg: '#FEF3C7', color: '#92400E', label: 'Attention' },
  risk: { bg: '#FEF2F2', color: '#991B1B', label: 'En difficulté' },
}[status] || { bg: '#F3F4F6', color: '#374151', label: status });

const getScheduleColor = (type) => ({
  cours: { bg: '#EEF2FF', color: '#4F46E5', border: '#C7D2FE' },
  td: { bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' },
  exam: { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
}[type] || { bg: '#F3F4F6', color: '#374151', border: '#E5E7EB' });

const AverageBar = ({ value, max = 20 }) => {
  const pct = Math.min(100, (value / max) * 100);
  const color = value >= 14 ? '#059669' : value >= 10 ? '#D97706' : '#DC2626';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 6, background: '#F3F4F6', borderRadius: 99 }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 99 }} />
      </div>
      <span style={{ fontSize: 13, fontWeight: 700, color, minWidth: 30, textAlign: 'right' }}>{value.toFixed(1)}</span>
    </div>
  );
};

// ─── Composant Principal ───────────────────────────────────────────────────────
const ClassDetails = ({ classId, onEdit, onBack }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [studentSearch, setStudentSearch] = useState('');

  const cls = DEMO_CLASS; // En prod : fetch par classId

  const filteredStudents = useMemo(() =>
    DEMO_STUDENTS.filter(s => s.name.toLowerCase().includes(studentSearch.toLowerCase())),
    [studentSearch]
  );

  const stats = useMemo(() => ({
    avgGrade: (DEMO_STUDENTS.reduce((sum, s) => sum + s.average, 0) / DEMO_STUDENTS.length).toFixed(1),
    avgAttendance: Math.round(DEMO_STUDENTS.reduce((sum, s) => sum + s.attendance, 0) / DEMO_STUDENTS.length),
    excellent: DEMO_STUDENTS.filter(s => s.status === 'excellent').length,
    risk: DEMO_STUDENTS.filter(s => s.status === 'risk').length,
  }), []);

  const TABS = [
    { id: 'overview', label: 'Vue générale', icon: <ChartBarIcon className="w-5 h-5" /> },
    { id: 'students', label: `Élèves (${DEMO_STUDENTS.length})`, icon: <UserGroupIcon className="w-5 h-5" /> },
    { id: 'schedule', label: 'Emploi du temps', icon: <CalendarDaysIcon className="w-5 h-5" /> },
    { id: 'grades', label: 'Évaluations', icon: <DocumentTextIcon className="w-5 h-5" /> },
  ];

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", background: '#F9FAFB', minHeight: '100vh' }}>
      {/* ── Hero Header ── */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E5E7EB' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 24px 0' }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: 13, color: '#6B7280' }}>
            <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer', padding: 0, fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15,18 9,12 15,6"/></svg>
              Classes
            </button>
            <span>/</span>
            <span style={{ color: '#111827', fontWeight: 500 }}>{cls.name}</span>
          </div>

          {/* Infos classe */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 60, height: 60, borderRadius: 16, background: cls.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 900, color: cls.color, border: `2px solid ${cls.color}30` }}>
                {cls.level[0]}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#111827', letterSpacing: '-0.5px' }}>{cls.name}</h1>
                  <span style={{ background: '#ECFDF5', color: '#065F46', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active</span>
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#6B7280' }}>{cls.subject} · {cls.teacher} · Salle {cls.room} · {cls.year}</p>
              </div>
            </div>
            <button
              onClick={() => onEdit?.(cls.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, background: cls.color, color: '#fff', border: 'none', borderRadius: 10, padding: '10px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="m18.5 2.5 3 3L12 15l-4 1 1-4z"/></svg>
              Modifier
            </button>
          </div>

          {/* Onglets */}
          <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid transparent', marginBottom: -1 }}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', border: 'none', borderBottom: activeTab === tab.id ? `2px solid ${cls.color}` : '2px solid transparent', background: 'none', cursor: 'pointer', fontSize: 14, fontWeight: activeTab === tab.id ? 600 : 400, color: activeTab === tab.id ? cls.color : '#6B7280', transition: 'all 0.15s', marginBottom: -2 }}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Contenu ── */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 24px' }}>

        {/* ── Onglet : Vue générale ── */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
            {/* Stat cards */}
            {[
              { label: 'Effectif', value: `${DEMO_STUDENTS.length} / ${cls.capacity}`, sub: `${Math.round((DEMO_STUDENTS.length / cls.capacity) * 100)}% de remplissage`, icon: <UserGroupIcon className="w-7 h-7" />, color: cls.color },
              { label: 'Moyenne classe', value: `${stats.avgGrade}/20`, sub: 'Toutes évaluations', icon: <ChartBarIcon className="w-7 h-7" />, color: '#059669' },
              { label: 'Taux de présence', value: `${stats.avgAttendance}%`, sub: 'Année en cours', icon: <CheckBadgeIcon className="w-7 h-7" />, color: '#0891B2' },
              { label: 'Élèves excellents', value: stats.excellent, sub: 'Moyenne ≥ 14/20', icon: <StarIcon className="w-7 h-7" />, color: '#D97706' },
            ].map((s, i) => (
              <div key={i} style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 14, padding: '20px', borderTop: `3px solid ${s.color}` }}>
                <div style={{ color: s.color, marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#111827', lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{s.sub}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: s.color, marginTop: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
              </div>
            ))}

            {/* Description */}
            <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 14, padding: '20px', gridColumn: '1 / -1' }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 700, color: '#111827' }}>À propos de cette classe</h3>
              <p style={{ margin: 0, fontSize: 14, color: '#374151', lineHeight: 1.7 }}>{cls.description}</p>
              <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {[['Niveau', cls.level], ['Enseignant', cls.teacher], ['Salle', cls.room], ['Jours', cls.schedule]].map(([k, v]) => (
                  <div key={k} style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: '6px 14px', fontSize: 13 }}>
                    <span style={{ color: '#9CA3AF' }}>{k} : </span><span style={{ color: '#111827', fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Onglet : Élèves ── */}
        {activeTab === 'students' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
              <div style={{ position: 'relative', flex: '1 1 250px', maxWidth: 360 }}>
                <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input type="text" placeholder="Rechercher un élève..." value={studentSearch} onChange={e => setStudentSearch(e.target.value)} style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 9, paddingBottom: 9, border: '1px solid #E5E7EB', borderRadius: 9, fontSize: 14, outline: 'none', boxSizing: 'border-box', background: '#fff' }} />
              </div>
              <button style={{ display: 'flex', alignItems: 'center', gap: 6, background: cls.color, color: '#fff', border: 'none', borderRadius: 9, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Ajouter un élève
              </button>
            </div>

            <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 14, overflow: 'hidden' }}>
              {/* En-tête tableau */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.5fr 1fr 1fr', gap: 12, padding: '10px 20px', background: '#F9FAFB', borderBottom: '1px solid #E5E7EB', fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                <span>Élève</span><span>Genre</span><span>Moyenne</span><span>Présence</span><span>Statut</span>
              </div>
              {filteredStudents.map((student, i) => {
                const st = getStatusStyle(student.status);
                return (
                  <div key={student.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.5fr 1fr 1fr', gap: 12, padding: '13px 20px', borderBottom: i === filteredStudents.length - 1 ? 'none' : '1px solid #F3F4F6', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: cls.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: cls.color, flexShrink: 0 }}>
                        {student.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 500, color: '#111827' }}>{student.name}</span>
                    </div>
                    <span style={{ fontSize: 13, color: '#6B7280' }}>{student.gender}</span>
                    <AverageBar value={student.average} />
                    <div>
                      <span style={{ fontSize: 13, fontWeight: 600, color: student.attendance >= 90 ? '#059669' : student.attendance >= 80 ? '#D97706' : '#DC2626' }}>{student.attendance}%</span>
                    </div>
                    <span style={{ background: st.bg, color: st.color, fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 99, textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Onglet : Emploi du temps ── */}
        {activeTab === 'schedule' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {SCHEDULE.map((slot, i) => {
              const sc = getScheduleColor(slot.type);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: '16px 20px', borderLeft: `4px solid ${sc.color}` }}>
                  <div style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', flexShrink: 0 }}>{slot.type}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: '#111827', fontSize: 15 }}>{slot.subject}</div>
                    <div style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>{slot.day} · {slot.time} · Salle {slot.room}</div>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="2"><polyline points="9,18 15,12 9,6"/></svg>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Onglet : Évaluations ── */}
        {activeTab === 'grades' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {GRADES.map(grade => (
              <div key={grade.id} style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: '18px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 700, color: '#111827' }}>{grade.title}</h4>
                    <p style={{ margin: 0, fontSize: 13, color: '#6B7280', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CalendarDaysIcon className="w-4 h-4" /> {grade.date}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 20 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: grade.average >= 14 ? '#059669' : grade.average >= 10 ? '#D97706' : '#DC2626' }}>{grade.average}</div>
                      <div style={{ fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Moyenne</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#059669' }}>{grade.max}</div>
                      <div style={{ fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Max</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#DC2626' }}>{grade.min}</div>
                      <div style={{ fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Min</div>
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: 14 }}>
                  <AverageBar value={grade.average} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassDetails;