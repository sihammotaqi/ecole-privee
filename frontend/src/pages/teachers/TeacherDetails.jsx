import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

/* ───────── MOCK DATA ───────── */
const MOCK_TEACHERS = {
  1: {
    id: 1, firstName: 'Sophie', lastName: 'Martin', email: 'sophie.martin@school.fr',
    subject: 'Mathématiques', status: 'active', phone: '06 12 34 56 78',
    hireDate: '2018-09-01', avatar: 'SM', gender: 'Femme', address: '12 rue des Lilas, 75001 Paris',
    bio: 'Enseignante passionnée avec 10 ans d\'expérience en lycée et collège. Spécialisée en algèbre et géométrie.',
    classes: ['3ème A', '2nde B', 'Terminale S'],
    schedule: [
      { day: 'Lundi', time: '08h00 - 10h00', class: '3ème A', room: 'Salle 12' },
      { day: 'Mardi', time: '10h00 - 12h00', class: '2nde B', room: 'Salle 08' },
      { day: 'Mercredi', time: '14h00 - 16h00', class: 'Terminale S', room: 'Salle 21' },
      { day: 'Jeudi', time: '08h00 - 10h00', class: '3ème A', room: 'Salle 12' },
    ],
    stats: { studentsCount: 87, avgGrade: 13.4, coursesCount: 12 },
  },
};

const DAY_COLORS = { Lundi:'#4361ee', Mardi:'#7209b7', Mercredi:'#f72585', Jeudi:'#e76f51', Vendredi:'#2ec4b6' };

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

  .td-root { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg-page); min-height: 100vh; padding: 2rem; transition: background .25s; }
  .td-back { display: inline-flex; align-items: center; gap: .5rem; color: var(--accent); font-weight: 600; font-size: .9rem; cursor: pointer; margin-bottom: 1.5rem; border: none; background: none; padding: 0; }
  .td-back:hover { text-decoration: underline; }

  .td-hero { background: linear-gradient(135deg, #1a1d2e 0%, #2d3160 100%); border-radius: 20px; padding: 2.5rem; color: #fff; display: flex; align-items: center; gap: 2rem; flex-wrap: wrap; margin-bottom: 1.5rem; position: relative; overflow: hidden; }
  .td-hero::before { content:''; position:absolute; right:-40px; top:-40px; width:200px; height:200px; border-radius:50%; background:rgba(67,97,238,.3); }
  .td-hero::after { content:''; position:absolute; right:40px; bottom:-60px; width:150px; height:150px; border-radius:50%; background:rgba(114,9,183,.2); }
  .td-hero-avatar { width: 90px; height: 90px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 800; border: 4px solid rgba(255,255,255,.3); flex-shrink: 0; position: relative; z-index: 1; }
  .td-hero-info { flex: 1; position: relative; z-index: 1; }
  .td-hero-name { font-size: 1.8rem; font-weight: 800; margin: 0 0 .25rem; }
  .td-hero-subject { font-size: .95rem; opacity: .8; margin: 0 0 .75rem; }
  .td-hero-badges { display: flex; gap: .5rem; flex-wrap: wrap; }
  .td-hero-badge { padding: .3rem .9rem; border-radius: 20px; font-size: .78rem; font-weight: 600; background: rgba(255,255,255,.15); backdrop-filter: blur(4px); }
  .td-hero-badge.active { background: rgba(6,214,160,.25); color: #06d6a0; }
  .td-hero-actions { display: flex; gap: .75rem; position: relative; z-index: 1; }
  .td-btn { padding: .6rem 1.3rem; border-radius: 10px; border: none; cursor: pointer; font-weight: 600; font-size: .88rem; display: flex; align-items: center; gap: .4rem; transition: transform .1s, opacity .2s; }
  .td-btn:hover { transform: translateY(-1px); opacity: .9; }
  .td-btn-primary { background: var(--accent); color: #fff; }
  .td-btn-outline { background: rgba(255,255,255,.15); color: #fff; border: 1.5px solid rgba(255,255,255,.3); }

  .td-grid { display: grid; grid-template-columns: 1fr 2fr; gap: 1.5rem; }
  .td-card { background: var(--bg-card); border-radius: 16px; padding: 1.5rem; box-shadow: var(--shadow-md); }
  .td-card-title { font-size: 1rem; font-weight: 700; color: var(--text-primary); margin: 0 0 1.2rem; display: flex; align-items: center; gap: .5rem; }
  .td-info-row { display: flex; justify-content: space-between; align-items: center; padding: .6rem 0; border-bottom: 1px solid var(--border-light); }
  .td-info-row:last-child { border-bottom: none; }
  .td-info-label { font-size: .82rem; color: var(--text-placeholder); font-weight: 500; }
  .td-info-val { font-size: .88rem; font-weight: 600; color: var(--text-secondary); text-align: right; max-width: 60%; }

  .td-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: .75rem; margin-bottom: 1.5rem; }
  .td-stat { background: var(--bg-card); border-radius: 12px; padding: 1.1rem; text-align: center; box-shadow: var(--shadow-md); }
  .td-stat-num { font-size: 1.6rem; font-weight: 800; color: var(--accent); }
  .td-stat-lbl { font-size: .75rem; color: var(--text-muted); margin-top: .2rem; }

  .td-classes { display: flex; gap: .5rem; flex-wrap: wrap; margin-top: .5rem; }
  .td-class-tag { padding: .3rem .8rem; background: var(--accent-light); color: var(--accent); border-radius: 8px; font-size: .8rem; font-weight: 600; }

  .td-schedule-item { display: flex; align-items: center; gap: 1rem; padding: .75rem; border-radius: 10px; background: var(--bg-card-hover); margin-bottom: .6rem; }
  .td-schedule-day { width: 80px; text-align: center; padding: .35rem .6rem; border-radius: 8px; font-size: .75rem; font-weight: 700; color: #fff; flex-shrink: 0; }
  .td-schedule-time { font-size: .82rem; font-weight: 600; color: var(--text-secondary); }
  .td-schedule-meta { font-size: .78rem; color: var(--text-muted); }

  .td-tab-bar { display: flex; gap: .5rem; margin-bottom: 1.5rem; border-bottom: 2px solid var(--border); }
  .td-tab { padding: .6rem 1.2rem; border: none; background: none; cursor: pointer; font-size: .9rem; font-weight: 600; color: var(--text-muted); border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all .15s; }
  .td-tab.active { color: var(--accent); border-bottom-color: var(--accent); }

  @media (max-width: 768px) {
    .td-root { padding: 1rem; }
    .td-grid { grid-template-columns: 1fr; }
    .td-stats { grid-template-columns: repeat(3,1fr); }
    .td-hero { flex-direction: column; text-align: center; }
    .td-hero-badges { justify-content: center; }
    .td-hero-actions { justify-content: center; }
  }
`;

const TeacherDetails = () => {
  const params = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('info');

  const teacher = MOCK_TEACHERS[params.id] || MOCK_TEACHERS[1];

  const go = (path) => navigate(path);

  const avatarBg = '#4361ee';

  return (
    <>
      <style>{styles}</style>
      <div className="td-root">
        <button className="td-back" onClick={() => go('/teachers')}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          Retour à la liste
        </button>

        {/* Hero Banner */}
        <div className="td-hero">
          <div className="td-hero-avatar" style={{ background: avatarBg }}>{teacher.avatar}</div>
          <div className="td-hero-info">
            <h1 className="td-hero-name">{teacher.firstName} {teacher.lastName}</h1>
            <p className="td-hero-subject">📚 {teacher.subject}</p>
            <div className="td-hero-badges">
              <span className={`td-hero-badge ${teacher.status === 'active' ? 'active' : ''}`}>
                {teacher.status === 'active' ? '✓ Actif' : '⏸ Inactif'}
              </span>
              <span className="td-hero-badge">📅 Depuis {new Date(teacher.hireDate).getFullYear()}</span>
              <span className="td-hero-badge">👩‍🎓 {teacher.stats.studentsCount} élèves</span>
            </div>
          </div>
          <div className="td-hero-actions">
            <button className="td-btn td-btn-outline" onClick={() => go(`/teachers/${teacher.id}/edit`)}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Modifier
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="td-stats">
          {[
            { num: teacher.stats.studentsCount, lbl: 'Élèves' },
            { num: teacher.stats.avgGrade + '/20', lbl: 'Moyenne classe' },
            { num: teacher.stats.coursesCount, lbl: 'Cours / semaine' },
          ].map(s => (
            <div key={s.lbl} className="td-stat">
              <div className="td-stat-num">{s.num}</div>
              <div className="td-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="td-tab-bar">
          {['info', 'schedule', 'classes'].map(tab => (
            <button key={tab} className={`td-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}>
              {{ info: '👤 Infos', schedule: '📅 Emploi du temps', classes: '🏫 Classes' }[tab]}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="td-grid">
          {activeTab === 'info' && (
            <>
              <div className="td-card">
                <div className="td-card-title">📋 Informations personnelles</div>
                {[
                  ['Prénom', teacher.firstName],
                  ['Nom', teacher.lastName],
                  ['Genre', teacher.gender],
                  ['Email', teacher.email],
                  ['Téléphone', teacher.phone],
                  ['Adresse', teacher.address],
                ].map(([label, val]) => (
                  <div key={label} className="td-info-row">
                    <span className="td-info-label">{label}</span>
                    <span className="td-info-val">{val}</span>
                  </div>
                ))}
              </div>
              <div className="td-card">
                <div className="td-card-title">🏫 Informations professionnelles</div>
                {[
                  ['Matière', teacher.subject],
                  ['Date d\'embauche', new Date(teacher.hireDate).toLocaleDateString('fr-FR')],
                  ['Statut', teacher.status === 'active' ? 'Actif' : 'Inactif'],
                ].map(([label, val]) => (
                  <div key={label} className="td-info-row">
                    <span className="td-info-label">{label}</span>
                    <span className="td-info-val">{val}</span>
                  </div>
                ))}
                <div style={{ marginTop: '1rem' }}>
                  <div className="td-info-label" style={{ marginBottom: '.5rem' }}>Bio</div>
                  <p style={{ fontSize: '.88rem', color: '#374151', lineHeight: '1.6', margin: 0 }}>{teacher.bio}</p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'schedule' && (
            <div className="td-card" style={{ gridColumn: '1 / -1' }}>
              <div className="td-card-title">📅 Emploi du temps</div>
              {teacher.schedule.map((s, i) => (
                <div key={i} className="td-schedule-item">
                  <div className="td-schedule-day" style={{ background: DAY_COLORS[s.day] || '#4361ee' }}>{s.day}</div>
                  <div style={{ flex: 1 }}>
                    <div className="td-schedule-time">{s.class}</div>
                    <div className="td-schedule-meta">{s.time} · {s.room}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'classes' && (
            <div className="td-card" style={{ gridColumn: '1 / -1' }}>
              <div className="td-card-title">🏫 Classes assignées</div>
              <div className="td-classes">
                {teacher.classes.map(c => (
                  <span key={c} className="td-class-tag">{c}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default TeacherDetails;