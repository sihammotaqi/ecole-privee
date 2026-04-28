import React, { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSubjects } from '../../contexts/SubjectsContext'; // ✅ matières dynamiques depuis le Context

/* ───────── MOCK DATA ───────── */
const MOCK_TEACHERS = {
  1: {
    id: 1, firstName: 'Sophie', lastName: 'Martin', email: 'sophie.martin@school.fr',
    subject: 'Mathématiques', status: 'active', phone: '06 12 34 56 78',
    hireDate: '2018-09-01', gender: 'Femme', address: '12 rue des Lilas, 75001 Paris',
    bio: 'Enseignante passionnée avec 10 ans d\'expérience.',
  },
};
// ✅ Plus de liste SUBJECTS codée en dur — récupérée depuis SubjectsContext

/* ───────── STYLES ───────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

  .et-root { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg-page); min-height: 100vh; padding: 2rem; transition: background .25s; }
  .et-back { display: inline-flex; align-items: center; gap: .5rem; color: var(--accent); font-weight: 600; font-size: .9rem; cursor: pointer; margin-bottom: 1.5rem; border: none; background: none; padding: 0; }
  .et-back:hover { text-decoration: underline; }

  .et-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
  .et-title { font-size: 1.75rem; font-weight: 800; color: var(--text-primary); margin: 0 0 .25rem; }
  .et-title span { color: var(--accent); }
  .et-subtitle { color: var(--text-muted); font-size: .9rem; margin: 0; }
  .et-status-toggle { display: flex; align-items: center; gap: .75rem; background: var(--bg-card); border-radius: 12px; padding: .75rem 1.2rem; box-shadow: var(--shadow-md); }
  .et-toggle { width: 46px; height: 24px; background: var(--border); border-radius: 12px; position: relative; cursor: pointer; transition: background .2s; border: none; }
  .et-toggle.on { background: #06d6a0; }
  .et-toggle::after { content:''; position:absolute; left:3px; top:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition:left .2s; box-shadow:0 1px 3px rgba(0,0,0,.2); }
  .et-toggle.on::after { left:25px; }
  .et-toggle-label { font-size: .85rem; font-weight: 600; color: var(--text-secondary); }

  .et-layout { display: grid; grid-template-columns: 280px 1fr; gap: 1.5rem; }

  /* Sidebar */
  .et-sidebar { display: flex; flex-direction: column; gap: 1rem; }
  .et-card { background: var(--bg-card); border-radius: 16px; box-shadow: var(--shadow-md); overflow: hidden; }
  .et-profile-card { text-align: center; padding: 2rem 1.5rem; }
  .et-avatar-wrap { position: relative; display: inline-block; margin-bottom: 1rem; }
  .et-avatar { width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, #4361ee, #7209b7); display: flex; align-items: center; justify-content: center; font-size: 1.6rem; font-weight: 800; color: #fff; margin: 0 auto; border: 4px solid var(--border); }
  .et-avatar-edit-btn { position: absolute; bottom: 0; right: 0; width: 26px; height: 26px; background: var(--accent); border: 2px solid var(--bg-card); border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #fff; }
  .et-profile-name { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); margin: 0 0 .25rem; }
  .et-profile-sub { font-size: .82rem; color: var(--text-muted); margin: 0; }

  .et-nav { padding: .5rem; }
  .et-nav-item { display: flex; align-items: center; gap: .75rem; padding: .65rem .9rem; border-radius: 10px; cursor: pointer; font-size: .88rem; font-weight: 500; color: var(--text-muted); transition: all .15s; border: none; background: none; width: 100%; text-align: left; }
  .et-nav-item:hover { background: var(--bg-card-hover); color: var(--accent); }
  .et-nav-item.active { background: var(--accent-light); color: var(--accent); font-weight: 600; }
  .et-nav-dot { width: 8px; height: 8px; border-radius: 50%; background: #ef4444; margin-left: auto; }

  /* Form */
  .et-form-card { background: var(--bg-card); border-radius: 16px; box-shadow: var(--shadow-md); }
  .et-form-header { padding: 1.5rem 2rem; border-bottom: 1px solid var(--border-light); display: flex; align-items: center; gap: .75rem; }
  .et-form-htitle { font-size: 1rem; font-weight: 700; color: var(--text-primary); margin: 0; }
  .et-form-body { padding: 2rem; }
  .et-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; }
  .et-field { display: flex; flex-direction: column; gap: .4rem; }
  .et-field.full { grid-column: 1 / -1; }
  .et-label { font-size: .82rem; font-weight: 600; color: var(--text-secondary); }
  .et-label .req { color: #ef4444; margin-left: .15rem; }
  .et-input { padding: .65rem 1rem; border: 1.5px solid var(--border); border-radius: 10px; font-size: .9rem; outline: none; background: var(--bg-input); color: var(--text-primary); transition: border-color .2s, box-shadow .2s; font-family: inherit; }
  .et-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(67,97,238,.12); }
  .et-input.error { border-color: #ef4444; }
  .et-error { font-size: .75rem; color: #ef4444; }
  .et-textarea { resize: vertical; min-height: 90px; }
  .et-radio-group { display: flex; gap: .75rem; flex-wrap: wrap; }
  .et-radio-label { display: flex; align-items: center; gap: .45rem; cursor: pointer; font-size: .88rem; color: var(--text-secondary); }
  .et-radio-label input { accent-color: var(--accent); width: 16px; height: 16px; }

  .et-form-footer { padding: 1.2rem 2rem; border-top: 1px solid var(--border-light); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: .75rem; background: var(--bg-thead); }
  .et-changed-badge { font-size: .78rem; color: #f59e0b; background: #3d2c00; padding: .3rem .75rem; border-radius: 8px; font-weight: 600; }
  .et-btn-row { display: flex; gap: .75rem; }
  .et-btn { padding: .65rem 1.4rem; border-radius: 10px; border: none; cursor: pointer; font-weight: 600; font-size: .9rem; display: flex; align-items: center; gap: .5rem; transition: transform .1s; font-family: inherit; }
  .et-btn:hover { transform: translateY(-1px); }
  .et-btn-primary { background: var(--accent); color: #fff; }
  .et-btn-secondary { background: var(--bg-card-hover); color: var(--text-secondary); }
  .et-btn-danger { background: var(--btn-del-bg); color: var(--btn-del-fg); }

  .et-toast { position: fixed; top: 1.5rem; right: 1.5rem; background: var(--text-primary); color: var(--bg-page); padding: 1rem 1.5rem; border-radius: 12px; font-size: .9rem; font-weight: 500; display: flex; align-items: center; gap: .75rem; box-shadow: var(--shadow-lg); animation: slideInRight .3s; z-index: 9999; }
  .et-toast-icon { font-size: 1.2rem; }
  @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

  @media (max-width: 900px) {
    .et-layout { grid-template-columns: 1fr; }
    .et-sidebar { display: grid; grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 600px) {
    .et-root { padding: 1rem; }
    .et-sidebar { grid-template-columns: 1fr; }
    .et-grid-2 { grid-template-columns: 1fr; }
    .et-field.full { grid-column: 1; }
    .et-form-body { padding: 1.2rem; }
    .et-form-header { padding: 1.2rem; }
    .et-form-footer { flex-direction: column; }
    .et-btn-row { width: 100%; }
    .et-btn { flex: 1; justify-content: center; }
  }
`;

const SECTIONS = [
  { key: 'identity', label: 'Identité', icon: '👤' },
  { key: 'contact', label: 'Contact', icon: '📞' },
  { key: 'professional', label: 'Professionnel', icon: '🏫' },
];

/* ───────── COMPONENT ───────── */
const EditTeacher = () => {
  const params = useParams();
  const navigate = useNavigate();
  const { subjectNames } = useSubjects(); // ✅ matières dynamiques depuis le Context
  const [activeSection, setActiveSection] = useState('identity');
  const [toast, setToast] = useState(null);

  const original = MOCK_TEACHERS[params.id] || MOCK_TEACHERS[1];
  const [form, setForm] = useState({ ...original });
  const [errors, setErrors] = useState({});

  const go = (path) => navigate(path);

  const hasChanged = JSON.stringify(form) !== JSON.stringify(original);

  const update = useCallback((field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  }, []);

  const showToast = (msg, icon = '✅') => {
    setToast({ msg, icon });
    setTimeout(() => setToast(null), 3000);
  };

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Requis';
    if (!form.lastName.trim()) e.lastName = 'Requis';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email invalide';
    if (!form.phone.trim()) e.phone = 'Requis';
    if (!form.subject) e.subject = 'Requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) { showToast('Veuillez corriger les erreurs', '⚠️'); return; }
    console.log('Updated teacher:', form);
    showToast(`${form.firstName} ${form.lastName} mis à jour avec succès`);
    setTimeout(() => go('/teachers'), 1500);
  };

  const handleReset = () => { setForm({ ...original }); setErrors({}); };

  const initials = `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.toUpperCase();

  return (
    <>
      <style>{styles}</style>
      <div className="et-root">

        {toast && (
          <div className="et-toast">
            <span className="et-toast-icon">{toast.icon}</span>
            {toast.msg}
          </div>
        )}

        <button className="et-back" onClick={() => go(`/teachers/${original.id}`)}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          Retour aux détails
        </button>

        <div className="et-header">
          <div>
            <h1 className="et-title">Modifier l'<span>Enseignant</span></h1>
            <p className="et-subtitle">Modifiez les informations de {original.firstName} {original.lastName}</p>
          </div>
          <div className="et-status-toggle">
            <span className="et-toggle-label">Statut :</span>
            <button
              className={`et-toggle ${form.status === 'active' ? 'on' : ''}`}
              onClick={() => update('status', form.status === 'active' ? 'inactive' : 'active')}
              aria-label="Basculer le statut"
            />
            <span style={{ fontSize: '.85rem', fontWeight: 600, color: form.status === 'active' ? '#059669' : '#dc2626' }}>
              {form.status === 'active' ? 'Actif' : 'Inactif'}
            </span>
          </div>
        </div>

        <div className="et-layout">
          {/* Sidebar */}
          <div className="et-sidebar">
            <div className="et-card et-profile-card">
              <div className="et-avatar-wrap">
                <div className="et-avatar">{initials}</div>
                <div className="et-avatar-edit-btn">
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </div>
              </div>
              <p className="et-profile-name">{form.firstName} {form.lastName}</p>
              <p className="et-profile-sub">{form.subject || 'Matière non définie'}</p>
            </div>

            <div className="et-card">
              <div className="et-nav">
                {SECTIONS.map(s => (
                  <button key={s.key} className={`et-nav-item ${activeSection === s.key ? 'active' : ''}`}
                    onClick={() => setActiveSection(s.key)}>
                    <span>{s.icon}</span>
                    {s.label}
                    {errors[s.key] && <span className="et-nav-dot" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="et-form-card">
            <div className="et-form-header">
              <span style={{ fontSize: '1.4rem' }}>{SECTIONS.find(s => s.key === activeSection)?.icon}</span>
              <h2 className="et-form-htitle">{SECTIONS.find(s => s.key === activeSection)?.label}</h2>
              {hasChanged && <span className="et-changed-badge" style={{ marginLeft: 'auto' }}>● Modifications non sauvegardées</span>}
            </div>

            <div className="et-form-body">
              {/* IDENTITY */}
              {activeSection === 'identity' && (
                <div className="et-grid-2">
                  <div className="et-field">
                    <label className="et-label">Prénom <span className="req">*</span></label>
                    <input className={`et-input ${errors.firstName ? 'error' : ''}`}
                      value={form.firstName} onChange={e => update('firstName', e.target.value)} />
                    {errors.firstName && <span className="et-error">⚠ {errors.firstName}</span>}
                  </div>
                  <div className="et-field">
                    <label className="et-label">Nom <span className="req">*</span></label>
                    <input className={`et-input ${errors.lastName ? 'error' : ''}`}
                      value={form.lastName} onChange={e => update('lastName', e.target.value)} />
                    {errors.lastName && <span className="et-error">⚠ {errors.lastName}</span>}
                  </div>
                  <div className="et-field full">
                    <label className="et-label">Genre</label>
                    <div className="et-radio-group">
                      {['Homme', 'Femme', 'Autre'].map(g => (
                        <label key={g} className="et-radio-label">
                          <input type="radio" name="et-gender" value={g}
                            checked={form.gender === g} onChange={() => update('gender', g)} />
                          {g}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* CONTACT */}
              {activeSection === 'contact' && (
                <div className="et-grid-2">
                  <div className="et-field">
                    <label className="et-label">Email <span className="req">*</span></label>
                    <input type="email" className={`et-input ${errors.email ? 'error' : ''}`}
                      value={form.email} onChange={e => update('email', e.target.value)} />
                    {errors.email && <span className="et-error">⚠ {errors.email}</span>}
                  </div>
                  <div className="et-field">
                    <label className="et-label">Téléphone <span className="req">*</span></label>
                    <input className={`et-input ${errors.phone ? 'error' : ''}`}
                      value={form.phone} onChange={e => update('phone', e.target.value)} />
                    {errors.phone && <span className="et-error">⚠ {errors.phone}</span>}
                  </div>
                  <div className="et-field full">
                    <label className="et-label">Adresse</label>
                    <input className="et-input" value={form.address || ''}
                      onChange={e => update('address', e.target.value)} />
                  </div>
                </div>
              )}

              {/* PROFESSIONAL */}
              {activeSection === 'professional' && (
                <div className="et-grid-2">
                  <div className="et-field">
                    <label className="et-label">Matière <span className="req">*</span></label>
                    <select className={`et-input ${errors.subject ? 'error' : ''}`}
                      value={form.subject} onChange={e => update('subject', e.target.value)}>
                      <option value="">Sélectionner</option>
                      {subjectNames.length === 0 ? (
                        <option disabled>Aucune matière disponible — ajoutez-en dans "Matières"</option>
                      ) : (
                        subjectNames.map(s => <option key={s} value={s}>{s}</option>)
                      )}
                    </select>
                    {errors.subject && <span className="et-error">⚠ {errors.subject}</span>}
                  </div>
                  <div className="et-field">
                    <label className="et-label">Date d'embauche</label>
                    <input type="date" className="et-input" value={form.hireDate}
                      onChange={e => update('hireDate', e.target.value)} />
                  </div>
                  <div className="et-field full">
                    <label className="et-label">Biographie</label>
                    <textarea className="et-input et-textarea" value={form.bio || ''}
                      onChange={e => update('bio', e.target.value)}
                      placeholder="Expérience et qualifications..." />
                  </div>
                </div>
              )}
            </div>

            <div className="et-form-footer">
              <button className="et-btn et-btn-danger" onClick={handleReset} disabled={!hasChanged}
                style={{ opacity: hasChanged ? 1 : .4 }}>
                ↺ Réinitialiser
              </button>
              <div className="et-btn-row">
                <button className="et-btn et-btn-secondary" onClick={() => go(`/teachers/${original.id}`)}>
                  Annuler
                </button>
                <button className="et-btn et-btn-primary" onClick={handleSave}>
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditTeacher;