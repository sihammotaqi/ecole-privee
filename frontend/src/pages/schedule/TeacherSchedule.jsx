import React, { useState, useMemo, useCallback } from 'react';
import {
  HOURS,
  DAYS_SHORT,
  TEACHERS,
  getWeekDates,
  formatDay,
  isToday,
  getWeekNumber,
  getMatiereColor,
} from './scheduleData';

// ─── Sous-composants ──────────────────────────────────────────────────────────

/** Carte statistique de charge horaire. */
const StatCard = ({ label, value, suffix = '', accent = false }) => (
  <div className={`rounded-lg p-4 ${accent ? 'bg-blue-50' : 'bg-gray-50'}`}>
    <p className={`text-xs mb-1 ${accent ? 'text-blue-500' : 'text-gray-500'}`}>{label}</p>
    <p className={`text-2xl font-medium ${accent ? 'text-blue-800' : 'text-gray-900'}`}>
      {value}
      {suffix && (
        <span className={`text-sm font-normal ml-0.5 ${accent ? 'text-blue-500' : 'text-gray-400'}`}>
          {suffix}
        </span>
      )}
    </p>
  </div>
);

/** Avatar + initiales pour un professeur. */
const TeacherAvatar = ({ name, size = 'md' }) => {
  const initials = name
    .replace(/^Prof\.\s*/i, '')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const sz = size === 'lg' ? 'w-12 h-12 text-sm' : 'w-8 h-8 text-xs';
  return (
    <div
      className={`${sz} rounded-full bg-blue-100 text-blue-800 flex items-center
                  justify-center font-medium shrink-0`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
};

/** Carte de sélection d'un professeur. */
const TeacherCard = ({ teacher, isSelected, onClick }) => (
  <button
    onClick={() => onClick(teacher.value)}
    aria-pressed={isSelected}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all w-full
      ${isSelected
        ? 'border-blue-300 bg-blue-50'
        : 'border-gray-200 bg-white hover:bg-gray-50'
      }`}
  >
    <TeacherAvatar name={teacher.label} />
    <div className="min-w-0">
      <p className={`text-sm font-medium truncate ${isSelected ? 'text-blue-800' : 'text-gray-900'}`}>
        {teacher.label.replace(/^Prof\.\s*/i, 'Prof. ')}
      </p>
      <p className={`text-xs truncate ${isSelected ? 'text-blue-500' : 'text-gray-400'}`}>
        {teacher.matiere}
      </p>
    </div>
    {isSelected && (
      <span className="ml-auto w-2 h-2 rounded-full bg-blue-400 shrink-0" aria-hidden="true" />
    )}
  </button>
);

/** Carte d'un événement dans la grille professeur. */
const TeacherEventCard = ({ event, onClick }) => {
  const color = getMatiereColor(event.matiere);
  return (
    <button
      onClick={() => onClick(event)}
      className={`w-full text-left rounded-md px-2 py-1.5 mb-1 border-l-2
        ${color.bg} ${color.border} ${color.text}
        hover:brightness-95 transition-all focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-blue-400`}
      aria-label={`${event.matiere} — ${event.classe} — ${event.salle}`}
    >
      <p className="text-xs font-medium leading-tight">{event.matiere}</p>
      <p className="text-xs opacity-70 mt-0.5">{event.classe}</p>
      <p className="text-xs opacity-60">{event.salle} · {event.effectif} ét.</p>
    </button>
  );
};

/** En-tête de colonne d'un jour. */
const DayHeader = ({ label, date }) => {
  const today = isToday(date);
  return (
    <div className="text-center py-2 border-l border-gray-100 first:border-l-0">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
      <span
        className={`inline-flex items-center justify-center w-7 h-7 mt-1 rounded-full text-sm font-medium
          ${today ? 'bg-blue-500 text-white' : 'text-gray-800'}`}
        aria-current={today ? 'date' : undefined}
      >
        {formatDay(date)}
      </span>
    </div>
  );
};

/** Modal de détail d'un cours. */
const TeacherEventModal = ({ event, onClose }) => {
  if (!event) return null;
  const color = getMatiereColor(event.matiere);
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
      role="dialog"
      aria-modal="true"
      aria-label={`Détail : ${event.matiere}`}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-gray-200 p-6 w-full max-w-sm mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-4 ${color.bg} ${color.text}`}>
          {event.matiere}
        </div>
        <h2 className="text-base font-medium text-gray-900 mb-3">{event.matiere}</h2>
        <dl className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between">
            <dt className="text-gray-400">Horaire</dt>
            <dd>{HOURS[event.slot]}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-400">Classe</dt>
            <dd>{event.classe}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-400">Salle</dt>
            <dd>{event.salle}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-400">Effectif</dt>
            <dd>{event.effectif} étudiants</dd>
          </div>
        </dl>
        <button
          onClick={onClose}
          className="mt-5 w-full py-2 rounded-lg border border-gray-200 text-sm text-gray-700
                     hover:bg-gray-50 transition-colors"
        >
          Fermer
        </button>
      </div>
    </div>
  );
};

// ─── Composant principal ──────────────────────────────────────────────────────

/**
 * TeacherSchedule — Emploi du temps par professeur avec indicateurs de charge.
 *
 * Props :
 * @prop {Array}  teachers        - Liste des professeurs (défaut : données de démo)
 * @prop {string} defaultTeacher  - Valeur du professeur sélectionné par défaut
 * @prop {string} title           - Titre du composant
 */
const TeacherSchedule = ({
  teachers = TEACHERS,
  defaultTeacher = 'amrani',
  title = 'Emploi du temps — professeurs',
}) => {
  const [selectedTeacher, setSelectedTeacher] = useState(defaultTeacher);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // ── Semaine ────────────────────────────────────────────────────────────────
  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const weekNumber = useMemo(() => getWeekNumber(weekDates[0]), [weekDates]);

  // ── Données du professeur sélectionné ─────────────────────────────────────
  const teacher = useMemo(
    () => teachers.find((t) => t.value === selectedTeacher) ?? teachers[0],
    [teachers, selectedTeacher]
  );

  const eventMap = useMemo(() => {
    const map = {};
    teacher.events.forEach((e) => { map[`${e.day}_${e.slot}`] = e; });
    return map;
  }, [teacher]);

  // ── Indicateur de charge (% par rapport à 18h max) ────────────────────────
  const loadPercent = useMemo(
    () => Math.round((teacher.stats.hours / 18) * 100),
    [teacher]
  );

  const handlePrev = useCallback(() => setWeekOffset((w) => w - 1), []);
  const handleNext = useCallback(() => setWeekOffset((w) => w + 1), []);
  const handleEventClick = useCallback((event) => setSelectedEvent(event), []);
  const handleCloseModal = useCallback(() => setSelectedEvent(null), []);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <div className="p-6 max-w-6xl mx-auto">
        {/* En-tête */}
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h1 className="text-xl font-medium text-gray-900">{title}</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Semaine {weekNumber} — charge hebdomadaire
            </p>
          </div>
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={handlePrev}
              aria-label="Semaine précédente"
              className="px-3 py-1.5 text-gray-600 hover:bg-gray-50 transition-colors border-r border-gray-200"
            >
              ‹
            </button>
            <span className="px-3 text-xs font-medium text-gray-700">Sem. {weekNumber}</span>
            <button
              onClick={handleNext}
              aria-label="Semaine suivante"
              className="px-3 py-1.5 text-gray-600 hover:bg-gray-50 transition-colors border-l border-gray-200"
            >
              ›
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-5">
          {/* Panneau de sélection des professeurs */}
          <aside aria-label="Liste des professeurs">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2 px-1">
              Professeurs
            </p>
            <div className="space-y-2">
              {teachers.map((t) => (
                <TeacherCard
                  key={t.value}
                  teacher={t}
                  isSelected={selectedTeacher === t.value}
                  onClick={setSelectedTeacher}
                />
              ))}
            </div>
          </aside>

          {/* Panneau principal */}
          <div className="min-w-0">
            {/* Profil + stats */}
            <div className="flex flex-wrap items-center gap-4 mb-4 p-4 rounded-xl border border-gray-200 bg-white">
              <TeacherAvatar name={teacher.label} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-900">{teacher.label}</p>
                <p className="text-sm text-gray-400">{teacher.matiere}</p>
              </div>
              {/* Barre de charge */}
              <div className="w-full sm:w-auto sm:min-w-[160px]">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Charge hebdomadaire</span>
                  <span className="font-medium">{teacher.stats.hours}h / 18h</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500
                      ${loadPercent >= 85 ? 'bg-red-400' : loadPercent >= 60 ? 'bg-amber-400' : 'bg-teal-400'}`}
                    style={{ width: `${loadPercent}%` }}
                    role="progressbar"
                    aria-valuenow={teacher.stats.hours}
                    aria-valuemin={0}
                    aria-valuemax={18}
                    aria-label={`Charge : ${teacher.stats.hours}h sur 18h`}
                  />
                </div>
              </div>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4" role="region" aria-label="Statistiques du professeur">
              <StatCard label="Heures / sem."  value={teacher.stats.hours}    suffix="h" accent />
              <StatCard label="Classes"        value={teacher.stats.classes}  />
              <StatCard label="Étudiants"      value={teacher.stats.students} />
              <StatCard label="Salles"         value={teacher.stats.rooms}    />
            </div>

            {/* Grille horaire */}
            <div className="border border-gray-200 rounded-xl overflow-hidden overflow-x-auto">
              <div className="min-w-[480px]">
                <div className="grid grid-cols-[56px_repeat(5,1fr)] bg-gray-50 border-b border-gray-200">
                  <div aria-hidden="true" />
                  {DAYS_SHORT.map((day, i) => (
                    <DayHeader key={day} label={day} date={weekDates[i]} />
                  ))}
                </div>
                <div
                  role="grid"
                  aria-label={`Grille horaire — ${teacher.label}`}
                  className="grid grid-cols-[56px_repeat(5,1fr)]"
                >
                  {HOURS.map((hour, slotIdx) => (
                    <React.Fragment key={hour}>
                      <div
                        className="flex items-start justify-end pr-2 pt-2 text-xs text-gray-400
                                    border-t border-gray-100"
                        aria-hidden="true"
                      >
                        {hour}
                      </div>
                      {Array.from({ length: 5 }, (_, dayIdx) => {
                        const event = eventMap[`${dayIdx}_${slotIdx}`];
                        return (
                          <div
                            key={dayIdx}
                            role="gridcell"
                            aria-label={`${DAYS_SHORT[dayIdx]} ${hour}${event ? ` — ${event.matiere}` : ''}`}
                            className="border-l border-t border-gray-100 min-h-[60px] p-1.5"
                          >
                            {event ? (
                              <TeacherEventCard event={event} onClick={handleEventClick} />
                            ) : (
                              <span className="sr-only">Libre</span>
                            )}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <TeacherEventModal event={selectedEvent} onClose={handleCloseModal} />
    </>
  );
};

export default TeacherSchedule;
