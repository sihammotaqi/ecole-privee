import React, { useState, useCallback } from 'react';

// ─── Constantes ───────────────────────────────────────────────────────────────
const LEVELS = ['6ème', '5ème', '4ème', '3ème', 'Seconde', 'Première', 'Terminale'];
const SUBJECTS = ['Mathématiques', 'Français', 'Histoire-Géographie', 'Anglais', 'Sciences', 'Physique-Chimie', 'SVT', 'Éducation Physique', 'Arts Plastiques', 'Musique'];
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
const COLOR_OPTIONS = ['#4F46E5', '#0891B2', '#059669', '#D97706', '#7C3AED', '#DB2777', '#DC2626', '#EA580C'];

const STEPS = [
  { id: 1, title: 'Informations générales', icon: '📋', desc: 'Nom, niveau, matière' },
  { id: 2, title: 'Enseignant & Salle', icon: '👨‍🏫', desc: 'Affectation et localisation' },
  { id: 3, title: 'Planning', icon: '📅', desc: 'Jours et horaires' },
  { id: 4, title: 'Confirmation', icon: '✅', desc: 'Vérification finale' },
];

// ─── Sous-composants ──────────────────────────────────────────────────────────
const FormField = ({ label, required, error, children, hint }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'flex', alignItems: 'center', gap: 4 }}>
      {label}
      {required && <span style={{ color: '#DC2626', fontSize: 11 }}>*</span>}
    </label>
    {children}
    {hint && !error && <p style={{ margin: 0, fontSize: 12, color: '#9CA3AF' }}>{hint}</p>}
    {error && <p style={{ margin: 0, fontSize: 12, color: '#DC2626', display: 'flex', alignItems: 'center', gap: 4 }}>⚠️ {error}</p>}
  </div>
);

const inputStyle = (hasError = false) => ({
  width: '100%', padding: '10px 14px', border: `1.5px solid ${hasError ? '#FCA5A5' : '#E5E7EB'}`, borderRadius: 9, fontSize: 14, outline: 'none', color: '#111827', background: hasError ? '#FFF7F7' : '#fff', boxSizing: 'border-box', transition: 'border-color 0.15s',
});

const selectStyle = {
  width: '100%', padding: '10px 14px', border: '1.5px solid #E5E7EB', borderRadius: 9, fontSize: 14, outline: 'none', color: '#111827', background: '#fff', boxSizing: 'border-box', cursor: 'pointer', appearance: 'none',
};

const ReviewRow = ({ label, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F3F4F6' }}>
    <span style={{ fontSize: 13, color: '#6B7280' }}>{label}</span>
    <span style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{value || '—'}</span>
  </div>
);

// ─── Composant Principal ───────────────────────────────────────────────────────
const CreateClass = ({ onSuccess, onCancel }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    name: '', level: '', subject: '', description: '',
    teacher: '', teacherEmail: '', room: '', capacity: 30,
    days: [], startTime: '08:00', endTime: '10:00',
    color: '#4F46E5', status: 'active',
  });

  const [errors, setErrors] = useState({});

  const update = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  }, [errors]);

  const toggleDay = (day) => {
    const days = form.days.includes(day) ? form.days.filter(d => d !== day) : [...form.days, day];
    update('days', days);
  };

  const validate = (targetStep) => {
    const errs = {};
    if (targetStep >= 1) {
      if (!form.name.trim()) errs.name = 'Le nom de la classe est requis';
      if (!form.level) errs.level = 'Veuillez sélectionner un niveau';
      if (!form.subject) errs.subject = 'Veuillez sélectionner une matière';
    }
    if (targetStep >= 2) {
      if (!form.teacher.trim()) errs.teacher = 'Le nom de l\'enseignant est requis';
      if (!form.room.trim()) errs.room = 'La salle est requise';
      if (form.teacherEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.teacherEmail)) errs.teacherEmail = 'Email invalide';
    }
    if (targetStep >= 3) {
      if (form.days.length === 0) errs.days = 'Sélectionnez au moins un jour';
    }
    return errs;
  };

  const goNext = () => {
    const errs = validate(step);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    const errs = validate(3);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 1400)); // Simule appel API
    setIsSubmitting(false);
    setSubmitted(true);
    setTimeout(() => onSuccess?.(form), 1600);
  };

  // ── Succès ──
  if (submitted) return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", minHeight: '100vh', background: '#F9FAFB', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ textAlign: 'center', maxWidth: 420 }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, margin: '0 auto 20px' }}>✅</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#111827', margin: '0 0 8px' }}>Classe créée avec succès !</h2>
        <p style={{ color: '#6B7280', fontSize: 15, margin: '0 0 24px' }}>La classe <strong>{form.name}</strong> a été ajoutée à votre établissement.</p>
        <div style={{ width: '100%', height: 4, background: '#E5E7EB', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '100%', background: form.color, animation: 'progress 1.5s linear forwards', borderRadius: 99 }} />
        </div>
        <style>{`@keyframes progress { from { width: 0% } to { width: 100% } }`}</style>
      </div>
    </div>
  );

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", minHeight: '100vh', background: '#F9FAFB', padding: '32px 24px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>Nouvelle Classe</h1>
            <p style={{ color: '#6B7280', margin: '4px 0 0', fontSize: 14 }}>Étape {step} sur {STEPS.length}</p>
          </div>
          <button onClick={onCancel} style={{ background: 'none', border: '1px solid #E5E7EB', borderRadius: 9, padding: '8px 14px', fontSize: 13, color: '#374151', cursor: 'pointer' }}>Annuler</button>
        </div>

        {/* ── Stepper ── */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 32, background: '#fff', border: '1px solid #E5E7EB', borderRadius: 14, overflow: 'hidden' }}>
          {STEPS.map((s, i) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} style={{ flex: 1, padding: '14px 12px', borderRight: i < STEPS.length - 1 ? '1px solid #E5E7EB' : 'none', background: active ? form.color + '08' : '#fff', borderBottom: active ? `2px solid ${form.color}` : '2px solid transparent', textAlign: 'center', cursor: done ? 'pointer' : 'default', transition: 'all 0.2s' }} onClick={() => done && setStep(s.id)}>
                <div style={{ fontSize: 20, marginBottom: 2, filter: !active && !done ? 'grayscale(1) opacity(0.4)' : 'none' }}>{done ? '✅' : s.icon}</div>
                <div style={{ fontSize: 12, fontWeight: active ? 700 : 500, color: active ? form.color : done ? '#374151' : '#9CA3AF', lineHeight: 1.3 }}>{s.title}</div>
              </div>
            );
          })}
        </div>

        {/* ── Formulaire ── */}
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 14, padding: '28px 28px' }}>

          {/* STEP 1 : Infos générales */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: '#111827' }}>Informations générales</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <FormField label="Nom de la classe" required error={errors.name}>
                  <input style={inputStyle(!!errors.name)} type="text" placeholder="ex : 6ème A, Seconde B..." value={form.name} onChange={e => update('name', e.target.value)} />
                </FormField>
                <FormField label="Niveau" required error={errors.level}>
                  <div style={{ position: 'relative' }}>
                    <select style={selectStyle} value={form.level} onChange={e => update('level', e.target.value)}>
                      <option value="">Sélectionner un niveau</option>
                      {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                    <svg style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#9CA3AF' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6,9 12,15 18,9"/></svg>
                  </div>
                </FormField>
              </div>
              <FormField label="Matière principale" required error={errors.subject}>
                <div style={{ position: 'relative' }}>
                  <select style={selectStyle} value={form.subject} onChange={e => update('subject', e.target.value)}>
                    <option value="">Sélectionner une matière</option>
                    {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <svg style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#9CA3AF' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6,9 12,15 18,9"/></svg>
                </div>
              </FormField>
              <FormField label="Description" hint="Objectifs, particularités de la classe (optionnel)">
                <textarea style={{ ...inputStyle(), resize: 'vertical', minHeight: 90, lineHeight: 1.6 }} placeholder="Décrivez cette classe..." value={form.description} onChange={e => update('description', e.target.value)} />
              </FormField>
              <FormField label="Couleur d'identification">
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {COLOR_OPTIONS.map(c => (
                    <button key={c} onClick={() => update('color', c)} style={{ width: 34, height: 34, borderRadius: '50%', background: c, border: form.color === c ? `3px solid ${c}` : '3px solid transparent', outline: form.color === c ? `2px solid ${c}` : 'none', outlineOffset: 2, cursor: 'pointer', transition: 'all 0.15s' }} />
                  ))}
                </div>
              </FormField>
            </div>
          )}

          {/* STEP 2 : Enseignant & Salle */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: '#111827' }}>Enseignant & Salle</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <FormField label="Nom de l'enseignant" required error={errors.teacher}>
                  <input style={inputStyle(!!errors.teacher)} type="text" placeholder="ex : M. Dupont, Mme Martin..." value={form.teacher} onChange={e => update('teacher', e.target.value)} />
                </FormField>
                <FormField label="Email de l'enseignant" error={errors.teacherEmail} hint="Optionnel">
                  <input style={inputStyle(!!errors.teacherEmail)} type="email" placeholder="enseignant@etablissement.fr" value={form.teacherEmail} onChange={e => update('teacherEmail', e.target.value)} />
                </FormField>
                <FormField label="Numéro de salle" required error={errors.room}>
                  <input style={inputStyle(!!errors.room)} type="text" placeholder="ex : B101, Salle informatique..." value={form.room} onChange={e => update('room', e.target.value)} />
                </FormField>
                <FormField label="Capacité maximale" hint="Nombre maximum d'élèves">
                  <input style={inputStyle()} type="number" min={1} max={60} value={form.capacity} onChange={e => update('capacity', parseInt(e.target.value) || 30)} />
                </FormField>
              </div>
              <FormField label="Statut de la classe">
                <div style={{ display: 'flex', gap: 10 }}>
                  {[['active', '✅ Active'], ['inactive', '⏸️ Inactive']].map(([val, label]) => (
                    <button key={val} onClick={() => update('status', val)} style={{ flex: 1, padding: '10px 0', border: `2px solid ${form.status === val ? form.color : '#E5E7EB'}`, borderRadius: 9, background: form.status === val ? form.color + '12' : '#fff', color: form.status === val ? form.color : '#374151', fontWeight: form.status === val ? 700 : 400, fontSize: 14, cursor: 'pointer', transition: 'all 0.15s' }}>
                      {label}
                    </button>
                  ))}
                </div>
              </FormField>
            </div>
          )}

          {/* STEP 3 : Planning */}
          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: '#111827' }}>Emploi du temps</h2>
              <FormField label="Jours de cours" required error={errors.days}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {DAYS.map(day => {
                    const selected = form.days.includes(day);
                    return (
                      <button key={day} onClick={() => toggleDay(day)} style={{ padding: '8px 16px', border: `2px solid ${selected ? form.color : '#E5E7EB'}`, borderRadius: 9, background: selected ? form.color : '#fff', color: selected ? '#fff' : '#374151', fontSize: 14, fontWeight: selected ? 600 : 400, cursor: 'pointer', transition: 'all 0.15s' }}>
                        {day}
                      </button>
                    );
                  })}
                </div>
              </FormField>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <FormField label="Heure de début">
                  <input style={inputStyle()} type="time" value={form.startTime} onChange={e => update('startTime', e.target.value)} />
                </FormField>
                <FormField label="Heure de fin">
                  <input style={inputStyle()} type="time" value={form.endTime} onChange={e => update('endTime', e.target.value)} />
                </FormField>
              </div>
              {form.days.length > 0 && (
                <div style={{ background: form.color + '08', border: `1px solid ${form.color}30`, borderRadius: 10, padding: '14px 18px' }}>
                  <p style={{ margin: 0, fontSize: 13, color: form.color, fontWeight: 600 }}>
                    📅 Cours programmés : {form.days.join(', ')} de {form.startTime} à {form.endTime}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 4 : Confirmation */}
          {step === 4 && (
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: '#111827' }}>Vérification finale</h2>
              <p style={{ margin: '0 0 20px', fontSize: 14, color: '#6B7280' }}>Vérifiez les informations avant de créer la classe.</p>

              {/* Preview */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: form.color + '10', border: `1px solid ${form.color}30`, borderRadius: 12, padding: '16px', marginBottom: 20 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: form.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900, color: form.color, border: `2px solid ${form.color}40`, flexShrink: 0 }}>
                  {form.name ? form.name[0] : '?'}
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>{form.name || '—'}</div>
                  <div style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>{form.subject} · {form.level}</div>
                </div>
              </div>

              <div style={{ borderRadius: 12, border: '1px solid #E5E7EB', padding: '0 16px', overflow: 'hidden' }}>
                <ReviewRow label="Niveau" value={form.level} />
                <ReviewRow label="Matière" value={form.subject} />
                <ReviewRow label="Enseignant" value={form.teacher} />
                <ReviewRow label="Email" value={form.teacherEmail || 'Non renseigné'} />
                <ReviewRow label="Salle" value={form.room} />
                <ReviewRow label="Capacité" value={`${form.capacity} élèves`} />
                <ReviewRow label="Jours" value={form.days.join(', ')} />
                <ReviewRow label="Horaires" value={`${form.startTime} – ${form.endTime}`} />
                <ReviewRow label="Statut" value={form.status === 'active' ? 'Active' : 'Inactive'} />
              </div>
            </div>
          )}
        </div>

        {/* ── Navigation ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
          <button onClick={() => step > 1 ? setStep(s => s - 1) : onCancel?.()} style={{ padding: '11px 22px', border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            {step === 1 ? 'Annuler' : '← Retour'}
          </button>
          {step < 4 ? (
            <button onClick={goNext} style={{ padding: '11px 28px', border: 'none', borderRadius: 10, background: form.color, color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: `0 2px 10px ${form.color}50` }}>
              Suivant →
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={isSubmitting} style={{ padding: '11px 28px', border: 'none', borderRadius: 10, background: isSubmitting ? '#9CA3AF' : '#059669', color: '#fff', fontSize: 14, fontWeight: 700, cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.2s' }}>
              {isSubmitting ? (
                <><span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />Création en cours...</>
              ) : '✅ Créer la classe'}
            </button>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );
};

export default CreateClass;