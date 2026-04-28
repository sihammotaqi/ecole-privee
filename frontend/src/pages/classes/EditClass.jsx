import React, { useState, useEffect, useCallback } from 'react';

// ─── Constantes (identiques à CreateClass pour la cohérence) ──────────────────
const LEVELS = ['6ème', '5ème', '4ème', '3ème', 'Seconde', 'Première', 'Terminale'];
const SUBJECTS = ['Mathématiques', 'Français', 'Histoire-Géographie', 'Anglais', 'Sciences', 'Physique-Chimie', 'SVT', 'Éducation Physique', 'Arts Plastiques', 'Musique'];
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
const COLOR_OPTIONS = ['#4F46E5', '#0891B2', '#059669', '#D97706', '#7C3AED', '#DB2777', '#DC2626', '#EA580C'];

// ─── Données de démo (en prod, chargées via API selon classId) ────────────────
const fetchClass = async (id) => ({
  id,
  name: '6ème A',
  level: '6ème',
  subject: 'Mathématiques',
  description: 'Classe de 6ème axée sur les mathématiques fondamentales.',
  teacher: 'M. Dupont',
  teacherEmail: 'dupont@lycee.fr',
  room: 'B101',
  capacity: 30,
  days: ['Lundi', 'Mercredi', 'Vendredi'],
  startTime: '08:00',
  endTime: '10:00',
  color: '#4F46E5',
  status: 'active',
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
const inputStyle = (hasError = false) => ({
  width: '100%', padding: '10px 14px', border: `1.5px solid ${hasError ? '#FCA5A5' : '#E5E7EB'}`,
  borderRadius: 9, fontSize: 14, outline: 'none', color: '#111827',
  background: hasError ? '#FFF7F7' : '#fff', boxSizing: 'border-box', transition: 'border-color 0.15s',
});

const FormField = ({ label, required, error, children, hint }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'flex', alignItems: 'center', gap: 4 }}>
      {label}{required && <span style={{ color: '#DC2626', fontSize: 11 }}>*</span>}
    </label>
    {children}
    {hint && !error && <p style={{ margin: 0, fontSize: 12, color: '#9CA3AF' }}>{hint}</p>}
    {error && <p style={{ margin: 0, fontSize: 12, color: '#DC2626' }}>⚠️ {error}</p>}
  </div>
);

// ─── Composant Principal ───────────────────────────────────────────────────────
const EditClass = ({ classId = 1, onSuccess, onCancel, onDelete }) => {
  const [form, setForm] = useState(null);
  const [original, setOriginal] = useState(null);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activeSection, setActiveSection] = useState('general');

  // Chargement initial
  useEffect(() => {
    setIsLoading(true);
    fetchClass(classId).then(data => {
      setForm({ ...data });
      setOriginal({ ...data });
      setIsLoading(false);
    });
  }, [classId]);

  const update = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
    setSaved(false);
  }, [errors]);

  const toggleDay = (day) => {
    const days = form.days.includes(day) ? form.days.filter(d => d !== day) : [...form.days, day];
    update('days', days);
  };

  // Détection de modifications
  const hasChanges = form && original && JSON.stringify(form) !== JSON.stringify(original);

  const validate = () => {
    const errs = {};
    if (!form.name?.trim()) errs.name = 'Le nom est requis';
    if (!form.level) errs.level = 'Le niveau est requis';
    if (!form.subject) errs.subject = 'La matière est requise';
    if (!form.teacher?.trim()) errs.teacher = 'L\'enseignant est requis';
    if (!form.room?.trim()) errs.room = 'La salle est requise';
    if (form.days?.length === 0) errs.days = 'Sélectionnez au moins un jour';
    if (form.teacherEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.teacherEmail)) errs.teacherEmail = 'Email invalide';
    return errs;
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    setIsSaving(false);
    setSaved(true);
    setOriginal({ ...form });
    setTimeout(() => setSaved(false), 3000);
    onSuccess?.(form);
  };

  const handleReset = () => {
    setForm({ ...original });
    setErrors({});
    setSaved(false);
  };

  const handleDelete = async () => {
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setIsSaving(false);
    onDelete?.(classId);
  };

  // ── Loading ──
  if (isLoading) return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F9FAFB' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #E5E7EB', borderTopColor: '#4F46E5', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: '#6B7280', fontSize: 14 }}>Chargement de la classe...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );

  const SECTIONS = [
    { id: 'general', label: 'Informations générales', icon: '📋' },
    { id: 'assignment', label: 'Enseignant & Salle', icon: '👨‍🏫' },
    { id: 'schedule', label: 'Planning', icon: '📅' },
    { id: 'danger', label: 'Zone de danger', icon: '⚠️' },
  ];

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", minHeight: '100vh', background: '#F9FAFB', padding: '32px 24px' }}>
      <div style={{ maxWidth: 880, margin: '0 auto' }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontSize: 13, color: '#6B7280' }}>
              <button onClick={onCancel} style={{ background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer', padding: 0, fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15,18 9,12 15,6"/></svg>
                Classes
              </button>
              <span>/</span>
              <span style={{ color: '#374151', fontWeight: 500 }}>{original?.name}</span>
              <span>/</span>
              <span style={{ color: '#111827', fontWeight: 600 }}>Modifier</span>
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#111827', margin: 0, letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 10 }}>
              Modifier la classe
              {hasChanges && <span style={{ background: '#FEF3C7', color: '#92400E', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Non sauvegardé</span>}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {hasChanges && (
              <button onClick={handleReset} style={{ padding: '10px 18px', border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff', color: '#374151', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
                ↺ Réinitialiser
              </button>
            )}
            <button onClick={handleSave} disabled={isSaving || !hasChanges} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', border: 'none', borderRadius: 10, background: saved ? '#059669' : hasChanges ? form.color : '#9CA3AF', color: '#fff', fontSize: 14, fontWeight: 700, cursor: hasChanges && !isSaving ? 'pointer' : 'not-allowed', transition: 'background 0.3s', minWidth: 140, justifyContent: 'center' }}>
              {isSaving ? <><span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />Sauvegarde...</>
                : saved ? '✅ Sauvegardé !'
                : hasChanges ? '💾 Sauvegarder'
                : '💾 Sauvegarder'}
            </button>
          </div>
        </div>

        {/* ── Layout 2 colonnes : Nav + Contenu ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20, alignItems: 'start' }}>
          {/* Sidebar de navigation */}
          <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 14, padding: 8, position: 'sticky', top: 20 }}>
            {SECTIONS.map(section => (
              <button key={section.id} onClick={() => setActiveSection(section.id)} style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: 'none', borderRadius: 9, background: activeSection === section.id ? form.color + '12' : 'transparent', color: activeSection === section.id ? form.color : '#374151', fontSize: 13, fontWeight: activeSection === section.id ? 700 : 400, cursor: 'pointer', transition: 'all 0.15s', borderLeft: `3px solid ${activeSection === section.id ? form.color : 'transparent'}`, marginBottom: 2 }}>
                <span style={{ fontSize: 16 }}>{section.icon}</span>
                {section.label}
              </button>
            ))}
          </div>

          {/* Panneau de contenu */}
          <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 14, padding: '28px' }}>

            {/* SECTION : Informations générales */}
            {activeSection === 'general' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ marginBottom: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#111827' }}>Informations générales</h2>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6B7280' }}>Identité et contenu de la classe</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                  <FormField label="Nom de la classe" required error={errors.name}>
                    <input style={inputStyle(!!errors.name)} type="text" value={form.name} onChange={e => update('name', e.target.value)} />
                  </FormField>
                  <FormField label="Niveau scolaire" required error={errors.level}>
                    <div style={{ position: 'relative' }}>
                      <select style={{ ...inputStyle(), appearance: 'none', cursor: 'pointer' }} value={form.level} onChange={e => update('level', e.target.value)}>
                        <option value="">-- Sélectionner --</option>
                        {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                      </select>
                      <svg style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#9CA3AF' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6,9 12,15 18,9"/></svg>
                    </div>
                  </FormField>
                </div>
                <FormField label="Matière principale" required error={errors.subject}>
                  <div style={{ position: 'relative' }}>
                    <select style={{ ...inputStyle(), appearance: 'none', cursor: 'pointer' }} value={form.subject} onChange={e => update('subject', e.target.value)}>
                      <option value="">-- Sélectionner --</option>
                      {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <svg style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#9CA3AF' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6,9 12,15 18,9"/></svg>
                  </div>
                </FormField>
                <FormField label="Description" hint="Optionnel">
                  <textarea style={{ ...inputStyle(), resize: 'vertical', minHeight: 90, lineHeight: 1.6 }} value={form.description} onChange={e => update('description', e.target.value)} />
                </FormField>
                <FormField label="Couleur d'identification">
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {COLOR_OPTIONS.map(c => (
                      <button key={c} onClick={() => update('color', c)} style={{ width: 34, height: 34, borderRadius: '50%', background: c, border: form.color === c ? `3px solid ${c}` : '3px solid transparent', outline: form.color === c ? `2px solid ${c}` : 'none', outlineOffset: 2, cursor: 'pointer', transition: 'all 0.15s' }} />
                    ))}
                  </div>
                </FormField>
                <FormField label="Statut">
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

            {/* SECTION : Enseignant & Salle */}
            {activeSection === 'assignment' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ marginBottom: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#111827' }}>Enseignant & Salle</h2>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6B7280' }}>Affectation de l'enseignant et localisation</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                  <FormField label="Nom de l'enseignant" required error={errors.teacher}>
                    <input style={inputStyle(!!errors.teacher)} type="text" value={form.teacher} onChange={e => update('teacher', e.target.value)} />
                  </FormField>
                  <FormField label="Email de l'enseignant" error={errors.teacherEmail} hint="Optionnel">
                    <input style={inputStyle(!!errors.teacherEmail)} type="email" value={form.teacherEmail} onChange={e => update('teacherEmail', e.target.value)} />
                  </FormField>
                  <FormField label="Salle" required error={errors.room}>
                    <input style={inputStyle(!!errors.room)} type="text" value={form.room} onChange={e => update('room', e.target.value)} />
                  </FormField>
                  <FormField label="Capacité" hint="Nombre max d'élèves">
                    <input style={inputStyle()} type="number" min={1} max={60} value={form.capacity} onChange={e => update('capacity', parseInt(e.target.value) || 30)} />
                  </FormField>
                </div>
              </div>
            )}

            {/* SECTION : Planning */}
            {activeSection === 'schedule' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ marginBottom: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#111827' }}>Emploi du temps</h2>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6B7280' }}>Jours et horaires de la classe</p>
                </div>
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
                      📅 {form.days.join(', ')} · {form.startTime} – {form.endTime}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* SECTION : Zone de danger */}
            {activeSection === 'danger' && (
              <div>
                <div style={{ marginBottom: 20 }}>
                  <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#111827' }}>Zone de danger</h2>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6B7280' }}>Actions irréversibles sur cette classe</p>
                </div>
                <div style={{ border: '1px solid #FECACA', borderRadius: 12, padding: '20px', background: '#FFF7F7' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700, color: '#991B1B' }}>Supprimer cette classe</h3>
                      <p style={{ margin: 0, fontSize: 13, color: '#6B7280', maxWidth: 360 }}>
                        Cette action est irréversible. Tous les élèves, notes et données associées à <strong>{original?.name}</strong> seront définitivement supprimés.
                      </p>
                    </div>
                    {!showDeleteConfirm ? (
                      <button onClick={() => setShowDeleteConfirm(true)} style={{ padding: '10px 18px', border: '1.5px solid #FECACA', borderRadius: 9, background: '#fff', color: '#DC2626', fontSize: 14, fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}>
                        🗑️ Supprimer la classe
                      </button>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end', flexShrink: 0 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#DC2626' }}>Êtes-vous sûr(e) ?</p>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button onClick={() => setShowDeleteConfirm(false)} style={{ padding: '8px 16px', border: '1px solid #E5E7EB', borderRadius: 8, background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer' }}>Annuler</button>
                          <button onClick={handleDelete} disabled={isSaving} style={{ padding: '8px 16px', border: 'none', borderRadius: 8, background: '#DC2626', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                            {isSaving ? 'Suppression...' : 'Oui, supprimer'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );
};

export default EditClass;