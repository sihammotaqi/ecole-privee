import React, { useState, useMemo, useCallback } from 'react';
import {
  HOURS,
  DAYS_SHORT,
  CLASSES,
  CLASS_EVENTS,
  getWeekDates,
  formatDay,
  isToday,
  getWeekNumber,
  getMatiereColor,
} from './scheduleData';

// ─── Sous-composants ──────────────────────────────────────────────────────────

/** Carte statistique (nombre de cours, heures, etc.) */
const StatCard = ({ label, value, suffix = '' }) => (
  <div className="bg-gray-50 rounded-lg p-4">
    <p className="text-xs text-gray-500 mb-1">{label}</p>
    <p className="text-2xl font-medium text-gray-900">
      {value}
      {suffix && (
        <span className="text-sm font-normal text-gray-400 ml-0.5">{suffix}</span>
      )}
    </p>
  </div>
);

/** Carte d'un événement de classe. */
const ClassEventCard = ({ event, onClick }) => {
  const color = getMatiereColor(event.matiere);
  return (
    <button
      onClick={() => onClick(event)}
      className={`w-full text-left rounded-md px-2 py-1.5 mb-1 border-l-2
        ${color.bg} ${color.border} ${color.text}
        hover:brightness-95 transition-all focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-blue-400`}
      aria-label={`${event.matiere} — ${event.salle} — ${event.prof}`}
    >
      <p className="text-xs font-medium leading-tight">{event.matiere}</p>
      <p className="text-xs opacity-70 mt-0.5">{event.prof}</p>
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

/** Modal de détail d'un cours de classe. */
const ClassEventModal = ({ event, onClose }) => {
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
            <dt className="text-gray-400">Salle</dt>
            <dd>{event.salle}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-400">Professeur</dt>
            <dd>{event.prof}</dd>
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
 * ClassSchedule — Emploi du temps filtré par classe.
 *
 * Props :
 * @prop {Array}   classes      - Liste des classes disponibles (défaut : données de démo)
 * @prop {Object}  classEvents  - Map classe → événements (défaut : données de démo)
 * @prop {string}  defaultClass - Classe sélectionnée par défaut
 * @prop {string}  title        - Titre du composant
 */
const ClassSchedule = ({
  classes = CLASSES,
  classEvents = CLASS_EVENTS,
  defaultClass = 'L2-INFO',
  title = 'Emploi du temps — par classe',
}) => {
  const [selectedClass, setSelectedClass] = useState(defaultClass);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // ── Semaine ────────────────────────────────────────────────────────────────
  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const weekNumber = useMemo(() => getWeekNumber(weekDates[0]), [weekDates]);

  // ── Événements de la classe sélectionnée ──────────────────────────────────
  const events = useMemo(
    () => classEvents[selectedClass] ?? [],
    [classEvents, selectedClass]
  );

  const eventMap = useMemo(() => {
    const map = {};
    events.forEach((e) => { map[`${e.day}_${e.slot}`] = e; });
    return map;
  }, [events]);

  // ── Statistiques ──────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const profs  = new Set(events.map((e) => e.prof));
    const salles = new Set(events.map((e) => e.salle));
    const heures = events.length * 1.5;
    return {
      count:   events.length,
      hours:   heures % 1 === 0 ? `${heures}` : heures.toFixed(1),
      profs:   profs.size,
      salles:  salles.size,
    };
  }, [events]);

  const handlePrev = useCallback(() => setWeekOffset((w) => w - 1), []);
  const handleNext = useCallback(() => setWeekOffset((w) => w + 1), []);
  const handleEventClick = useCallback((event) => setSelectedEvent(event), []);
  const handleCloseModal = useCallback(() => setSelectedEvent(null), []);

  const selectedClassLabel = classes.find((c) => c.value === selectedClass)?.label ?? '';

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <div className="p-6 max-w-6xl mx-auto">
        {/* En-tête */}
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h1 className="text-xl font-medium text-gray-900">{title}</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {selectedClassLabel} — Semaine {weekNumber}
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

        {/* Filtre classe */}
        <div className="flex flex-wrap gap-2 mb-5">
          {classes.map((cls) => (
            <button
              key={cls.value}
              onClick={() => setSelectedClass(cls.value)}
              aria-pressed={selectedClass === cls.value}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors
                ${selectedClass === cls.value
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
            >
              {cls.label}
            </button>
          ))}
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5" role="region" aria-label="Statistiques de la classe">
          <StatCard label="Cours / semaine" value={stats.count} />
          <StatCard label="Heures totales"  value={stats.hours} suffix="h" />
          <StatCard label="Professeurs"     value={stats.profs} />
          <StatCard label="Salles utilisées" value={stats.salles} />
        </div>

        {/* Grille */}
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="grid grid-cols-[56px_repeat(5,1fr)] bg-gray-50 border-b border-gray-200">
            <div aria-hidden="true" />
            {DAYS_SHORT.map((day, i) => (
              <DayHeader key={day} label={day} date={weekDates[i]} />
            ))}
          </div>
          <div
            role="grid"
            aria-label={`Grille horaire — ${selectedClassLabel}`}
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
                        <ClassEventCard event={event} onClick={handleEventClick} />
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

      <ClassEventModal event={selectedEvent} onClose={handleCloseModal} />
    </>
  );
};

export default ClassSchedule;
