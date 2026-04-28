import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubjects } from '../../contexts/SubjectsContext'; // ✅ matières dynamiques depuis le Context

const INITIAL_FORM = {
  firstName: '', lastName: '', email: '', phone: '',
  subject: '', gender: '', address: '', hireDate: '', status: 'active', bio: '',
};

const INITIAL_ERRORS = Object.fromEntries(Object.keys(INITIAL_FORM).map(k => [k, '']));

/* ───────── STYLES ───────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

  .ct-root { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg-page); min-height: 100vh; padding: 2rem; transition: background .25s; }
  .ct-back { display: inline-flex; align-items: center; gap: .5rem; color: var(--accent); font-weight: 600; font-size: .9rem; cursor: pointer; margin-bottom: 1.5rem; border: none; background: none; padding: 0; }
  .ct-back:hover { text-decoration: underline; }

  .ct-header { margin-bottom: 2rem; }
  .ct-title { font-size: 1.75rem; font-weight: 800; color: var(--text-primary); margin: 0 0 .25rem; }
  .ct-title span { color: var(--accent); }
  .ct-subtitle { color: var(--text-muted); font-size: .9rem; margin: 0; }

  .ct-progress { display: flex; align-items: center; margin-bottom: 2rem; }
  .ct-step { display: flex; flex-direction: column; align-items: center; flex: 1; }
  .ct-step-circle { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: .85rem; border: 2px solid var(--border); background: var(--bg-card); color: var(--text-muted); transition: all .2s; }
  .ct-step-circle.done { background: var(--accent); border-color: var(--accent); color: #fff; }
  .ct-step-circle.active { border-color: var(--accent); color: var(--accent); }
  .ct-step-label { font-size: .75rem; color: var(--text-muted); margin-top: .35rem; font-weight: 500; text-align: center; }
  .ct-step-label.active { color: var(--accent); }
  .ct-step-line { flex: 1; height: 2px; background: var(--border); margin: 0 .5rem; margin-bottom: 1.5rem; transition: background .2s; }
  .ct-step-line.done { background: var(--accent); }

  .ct-card { background: var(--bg-card); border-radius: 20px; box-shadow: var(--shadow-md); overflow: hidden; }
  .ct-card-header { background: linear-gradient(135deg, #4361ee, #7209b7); padding: 1.5rem 2rem; color: #fff; display: flex; align-items: center; gap: 1rem; }
  .ct-card-icon { width: 48px; height: 48px; background: rgba(255,255,255,.2); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; }
  .ct-card-htitle { font-size: 1.1rem; font-weight: 700; margin: 0; }
  .ct-card-hsub { font-size: .82rem; opacity: .8; margin: .2rem 0 0; }
  .ct-card-body { padding: 2rem; background: var(--bg-card); }

  .ct-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; }
  .ct-field { display: flex; flex-direction: column; gap: .4rem; }
  .ct-field.full { grid-column: 1 / -1; }
  .ct-label { font-size: .82rem; font-weight: 600; color: var(--text-secondary); }
  .ct-label .req { color: #ef4444; margin-left: .15rem; }
  .ct-input { padding: .65rem 1rem; border: 1.5px solid var(--border); border-radius: 10px; font-size: .9rem; outline: none; background: var(--bg-input); color: var(--text-primary); transition: border-color .2s, box-shadow .2s; font-family: inherit; }
  .ct-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(67,97,238,.12); }
  .ct-input.error { border-color: #ef4444; }
  .ct-input.error:focus { box-shadow: 0 0 0 3px rgba(239,68,68,.12); }
  .ct-error { font-size: .75rem; color: #ef4444; display: flex; align-items: center; gap: .3rem; }
  .ct-textarea { resize: vertical; min-height: 90px; }
  .ct-radio-group { display: flex; gap: .75rem; flex-wrap: wrap; }
  .ct-radio-label { display: flex; align-items: center; gap: .45rem; cursor: pointer; font-size: .88rem; color: var(--text-secondary); }
  .ct-radio-label input { accent-color: var(--accent); width: 16px; height: 16px; }

  .ct-avatar-preview { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 1.5rem; }
  .ct-avatar { width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, #4361ee, #7209b7); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; font-weight: 800; color: #fff; flex-shrink: 0; border: 3px solid var(--border); }
  .ct-avatar-info { font-size: .85rem; color: var(--text-muted); }

  .ct-footer { display: flex; justify-content: space-between; padding: 1.5rem 2rem; border-top: 1px solid var(--border-light); background: var(--bg-thead); }
  .ct-btn { padding: .65rem 1.6rem; border-radius: 10px; border: none; cursor: pointer; font-weight: 600; font-size: .9rem; display: flex; align-items: center; gap: .5rem; transition: transform .1s, opacity .2s; font-family: inherit; }
  .ct-btn:hover { transform: translateY(-1px); }
  .ct-btn-primary { background: var(--accent); color: #fff; }
  .ct-btn-secondary { background: var(--bg-card-hover); color: var(--text-secondary); }
  .ct-btn-success { background: #06d6a0; color: #fff; }

  .ct-success { text-align: center; padding: 3rem 2rem; }
  .ct-success-icon { font-size: 4rem; margin-bottom: 1rem; animation: bounceIn .6s; }
  .ct-success-title { font-size: 1.5rem; font-weight: 800; color: var(--text-primary); margin: 0 0 .5rem; }
  .ct-success-sub { color: var(--text-muted); margin: 0 0 2rem; }

  @keyframes bounceIn { 0%{transform:scale(.3);opacity:0} 50%{transform:scale(1.05)} 70%{transform:scale(.9)} 100%{transform:scale(1);opacity:1} }

  @media (max-width: 640px) {
    .ct-root { padding: 1rem; }
    .ct-grid-2 { grid-template-columns: 1fr; }
    .ct-field.full { grid-column: 1; }
    .ct-card-header { padding: 1.2rem; }
    .ct-card-body { padding: 1.2rem; }
    .ct-footer { padding: 1.2rem; flex-direction: column; gap: .75rem; }
    .ct-btn { justify-content: center; }
  }
`;

/* ───────── STEPS CONFIG ───────── */
const STEPS = [
  { label: 'Identité', icon: '👤' },
  { label: 'Contact', icon: '📞' },
  { label: 'Profil pro', icon: '🏫' },
  { label: 'Confirmation', icon: '✅' },
];

/* ───────── COMPONENT ───────── */
const CreateTeacher = () => {
  const navigate = useNavigate();
  const { subjectNames } = useSubjects(); // ✅ matières dynamiques du Context
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [submitted, setSubmitted] = useState(false);

  const go = (path) => navigate(path);

  const update = useCallback((field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  }, []);

  const validate = (currentStep) => {
    const newErrors = { ...INITIAL_ERRORS };
    let valid = true;

    if (currentStep === 0) {
      if (!form.firstName.trim()) { newErrors.firstName = 'Le prénom est requis'; valid = false; }
      if (!form.lastName.trim()) { newErrors.lastName = 'Le nom est requis'; valid = false; }
      if (!form.gender) { newErrors.gender = 'Le genre est requis'; valid = false; }
    }
    if (currentStep === 1) {
      if (!form.email.trim()) { newErrors.email = "L'email est requis"; valid = false; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { newErrors.email = 'Email invalide'; valid = false; }
      if (!form.phone.trim()) { newErrors.phone = 'Le téléphone est requis'; valid = false; }
    }
    if (currentStep === 2) {
      if (!form.subject) { newErrors.subject = 'La matière est requise'; valid = false; }
      if (!form.hireDate) { newErrors.hireDate = "La date d'embauche est requise"; valid = false; }
    }

    setErrors(newErrors);
    return valid;
  };

  const next = () => { if (validate(step)) setStep(s => s + 1); };
  const prev = () => setStep(s => s - 1);
  const handleSubmit = () => {
    if (validate(step)) {
      console.log('New Teacher:', form);
      setSubmitted(true);
    }
  };

  const initials = `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.toUpperCase() || '?';

  if (submitted) {
    return (
      <>
        <style>{styles}</style>
        <div className="ct-root">
          <div className="ct-card">
            <div className="ct-success">
              <div className="ct-success-icon">🎉</div>
              <h2 className="ct-success-title">Enseignant créé avec succès !</h2>
              <p className="ct-success-sub">{form.firstName} {form.lastName} a été ajouté à la liste des enseignants.</p>
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className="ct-btn ct-btn-primary" onClick={() => go('/teachers')}>
                  Voir la liste
                </button>
                <button className="ct-btn ct-btn-secondary" onClick={() => { setForm(INITIAL_FORM); setErrors(INITIAL_ERRORS); setStep(0); setSubmitted(false); }}>
                  Ajouter un autre
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="ct-root">
        <button className="ct-back" onClick={() => go('/teachers')}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          Retour
        </button>

        <div className="ct-header">
          <h1 className="ct-title">Ajouter un <span>Enseignant</span></h1>
          <p className="ct-subtitle">Remplissez le formulaire en {STEPS.length} étapes</p>
        </div>

        {/* Progress Stepper */}
        <div className="ct-progress">
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <div className="ct-step">
                <div className={`ct-step-circle ${i < step ? 'done' : i === step ? 'active' : ''}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className={`ct-step-label ${i === step ? 'active' : ''}`}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`ct-step-line ${i < step ? 'done' : ''}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="ct-card">
          {/* Card Header */}
          <div className="ct-card-header">
            <div className="ct-card-icon">{STEPS[step].icon}</div>
            <div>
              <p className="ct-card-htitle">Étape {step + 1} : {STEPS[step].label}</p>
              <p className="ct-card-hsub">Étape {step + 1} sur {STEPS.length}</p>
            </div>
          </div>

          <div className="ct-card-body">
            {/* Avatar Preview */}
            {(form.firstName || form.lastName) && (
              <div className="ct-avatar-preview">
                <div className="ct-avatar">{initials}</div>
                <div className="ct-avatar-info">
                  <strong>{form.firstName} {form.lastName}</strong><br />
                  {form.subject && <span>{form.subject}</span>}
                </div>
              </div>
            )}

            {/* ── STEP 0 : Identité ── */}
            {step === 0 && (
              <div className="ct-grid-2">
                <div className="ct-field">
                  <label className="ct-label">Prénom <span className="req">*</span></label>
                  <input className={`ct-input ${errors.firstName ? 'error' : ''}`}
                    placeholder="Ex: Sophie" value={form.firstName}
                    onChange={e => update('firstName', e.target.value)} />
                  {errors.firstName && <span className="ct-error">⚠ {errors.firstName}</span>}
                </div>
                <div className="ct-field">
                  <label className="ct-label">Nom <span className="req">*</span></label>
                  <input className={`ct-input ${errors.lastName ? 'error' : ''}`}
                    placeholder="Ex: Martin" value={form.lastName}
                    onChange={e => update('lastName', e.target.value)} />
                  {errors.lastName && <span className="ct-error">⚠ {errors.lastName}</span>}
                </div>
                <div className="ct-field full">
                  <label className="ct-label">Genre <span className="req">*</span></label>
                  <div className="ct-radio-group">
                    {['Homme', 'Femme', 'Autre'].map(g => (
                      <label key={g} className="ct-radio-label">
                        <input type="radio" name="gender" value={g}
                          checked={form.gender === g} onChange={() => update('gender', g)} />
                        {g}
                      </label>
                    ))}
                  </div>
                  {errors.gender && <span className="ct-error">⚠ {errors.gender}</span>}
                </div>
              </div>
            )}

            {/* ── STEP 1 : Contact ── */}
            {step === 1 && (
              <div className="ct-grid-2">
                <div className="ct-field">
                  <label className="ct-label">Email <span className="req">*</span></label>
                  <input type="email" className={`ct-input ${errors.email ? 'error' : ''}`}
                    placeholder="email@school.fr" value={form.email}
                    onChange={e => update('email', e.target.value)} />
                  {errors.email && <span className="ct-error">⚠ {errors.email}</span>}
                </div>
                <div className="ct-field">
                  <label className="ct-label">Téléphone <span className="req">*</span></label>
                  <input className={`ct-input ${errors.phone ? 'error' : ''}`}
                    placeholder="06 XX XX XX XX" value={form.phone}
                    onChange={e => update('phone', e.target.value)} />
                  {errors.phone && <span className="ct-error">⚠ {errors.phone}</span>}
                </div>
                <div className="ct-field full">
                  <label className="ct-label">Adresse</label>
                  <input className="ct-input" placeholder="Adresse complète"
                    value={form.address} onChange={e => update('address', e.target.value)} />
                </div>
              </div>
            )}

            {/* ── STEP 2 : Profil pro ── */}
            {step === 2 && (
              <div className="ct-grid-2">
                <div className="ct-field">
                  <label className="ct-label">Matière <span className="req">*</span></label>
                  <select className={`ct-input ${errors.subject ? 'error' : ''}`}
                    value={form.subject} onChange={e => update('subject', e.target.value)}>
                    <option value="">Sélectionner une matière</option>
                    {subjectNames.length === 0 ? (
                      <option disabled>Aucune matière disponible — ajoutez-en dans "Matières"</option>
                    ) : (
                      subjectNames.map(s => <option key={s} value={s}>{s}</option>)
                    )}
                  </select>
                  {errors.subject && <span className="ct-error">⚠ {errors.subject}</span>}
                </div>
                <div className="ct-field">
                  <label className="ct-label">Date d'embauche <span className="req">*</span></label>
                  <input type="date" className={`ct-input ${errors.hireDate ? 'error' : ''}`}
                    value={form.hireDate} onChange={e => update('hireDate', e.target.value)} />
                  {errors.hireDate && <span className="ct-error">⚠ {errors.hireDate}</span>}
                </div>
                <div className="ct-field">
                  <label className="ct-label">Statut</label>
                  <select className="ct-input" value={form.status}
                    onChange={e => update('status', e.target.value)}>
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                  </select>
                </div>
                <div className="ct-field full">
                  <label className="ct-label">Biographie</label>
                  <textarea className="ct-input ct-textarea"
                    placeholder="Décrivez l'expérience et les qualifications de l'enseignant..."
                    value={form.bio} onChange={e => update('bio', e.target.value)} />
                </div>
              </div>
            )}

            {/* ── STEP 3 : Confirmation ── */}
            {step === 3 && (
              <div>
                <p style={{ color: '#6b7280', marginBottom: '1.2rem', fontSize: '.9rem' }}>
                  Vérifiez les informations avant de créer l'enseignant.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {[
                    ['Prénom', form.firstName], ['Nom', form.lastName],
                    ['Genre', form.gender], ['Email', form.email],
                    ['Téléphone', form.phone], ['Adresse', form.address || '—'],
                    ['Matière', form.subject], ['Date d\'embauche', form.hireDate ? new Date(form.hireDate).toLocaleDateString('fr-FR') : '—'],
                    ['Statut', form.status === 'active' ? 'Actif' : 'Inactif'],
                  ].map(([l, v]) => (
                    <div key={l} style={{ background: '#f8f9ff', borderRadius: '10px', padding: '.8rem 1rem' }}>
                      <div style={{ fontSize: '.75rem', color: '#9ca3af', fontWeight: 600, marginBottom: '.2rem' }}>{l}</div>
                      <div style={{ fontSize: '.9rem', fontWeight: 600, color: '#1a1d2e' }}>{v || '—'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="ct-footer">
            <button className="ct-btn ct-btn-secondary" onClick={step === 0 ? () => go('/teachers') : prev}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
              {step === 0 ? 'Annuler' : 'Précédent'}
            </button>
            {step < STEPS.length - 1 ? (
              <button className="ct-btn ct-btn-primary" onClick={next}>
                Suivant
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
            ) : (
              <button className="ct-btn ct-btn-success" onClick={handleSubmit}>
                ✓ Créer l'enseignant
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateTeacher;