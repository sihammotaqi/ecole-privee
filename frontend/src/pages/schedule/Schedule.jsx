import React, { useState, useMemo, useCallback } from 'react';
import {
  HOURS,
  DAYS_SHORT,
  STUDENT_EVENTS,
  getWeekDates,
  formatDay,
  isToday,
  getWeekNumber,
  getMatiereColor,
} from './scheduleData';

// ─── Sous-composants ──────────────────────────────────────────────────────────

/** Carte d'un événement dans une cellule horaire. */
const EventCard = ({ event, onClick }) => {
  const color = getMatiereColor(event.matiere);
  return (
    <button
      onClick={() => onClick(event)}
      className={`w-full text-left rounded-md px-2 py-1.5 mb-1 border-l-2
        ${color.bg} ${color.border} ${color.text}
        hover:brightness-95 transition-all focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-blue-400`}
      aria-label={`${event.matiere} — ${event.salle}`}
    >
      <p className="text-xs font-medium leading-tight">{event.matiere}</p>
      <p className="text-xs opacity-75 mt-0.5">{event.salle}</p>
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
const EventModal = ({ event, onClose }) => {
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
        className="bg-white rounded-xl border border-gray-200 p-6 w-full max-w-sm mx-4 shadow-sm"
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
            <dt className="text-gray-400">Jour</dt>
            <dd>{DAYS_SHORT[event.day]}</dd>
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

/** Légende des matières. */
const Legend = ({ matieres }) => (
  <div className="flex flex-wrap gap-3 mt-4" role="list" aria-label="Légende des matières">
    {matieres.map((m) => {
      const color = getMatiereColor(m);
      return (
        <div key={m} className="flex items-center gap-1.5 text-xs text-gray-500" role="listitem">
          <span className={`w-2.5 h-2.5 rounded-sm ${color.bg} border ${color.border}`} aria-hidden="true" />
          {m}
        </div>
      );
    })}
  </div>
);

// ─── Composant principal ──────────────────────────────────────────────────────

/**
 * Schedule — Emploi du temps personnel de l'étudiant.
 *
 * Props :
 * @prop {Array}  events  - Liste des événements (défaut : données de démo)
 * @prop {string} title   - Titre du composant
 */
const Schedule = ({
  events = STUDENT_EVENTS,
  title = 'Mon emploi du temps',
}) => {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // ── Semaine courante ───────────────────────────────────────────────────────
  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const weekNumber = useMemo(() => getWeekNumber(weekDates[0]), [weekDates]);

  const weekLabel = useMemo(() => {
    const fmt = (d) =>
      d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    return `${fmt(weekDates[0])} – ${fmt(weekDates[4])}`;
  }, [weekDates]);

  // ── Index des événements : {day_slot} → event ─────────────────────────────
  const eventMap = useMemo(() => {
    const map = {};
    events.forEach((e) => { map[`${e.day}_${e.slot}`] = e; });
    return map;
  }, [events]);

  // ── Matières uniques pour la légende ──────────────────────────────────────
  const uniqueMatieres = useMemo(
    () => [...new Set(events.map((e) => e.matiere))],
    [events]
  );

  const handlePrev = useCallback(() => setWeekOffset((w) => w - 1), []);
  const handleNext = useCallback(() => setWeekOffset((w) => w + 1), []);
  const handleToday = useCallback(() => setWeekOffset(0), []);
  const handleEventClick = useCallback((event) => setSelectedEvent(event), []);
  const handleCloseModal = useCallback(() => setSelectedEvent(null), []);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <div className="p-6 max-w-6xl mx-auto">
        {/* En-tête */}
        <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl font-medium text-gray-900">{title}</h1>
            <p className="text-sm text-gray-500 mt-0.5">Semaine {weekNumber} — {weekLabel}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleToday}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 bg-white
                         text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Aujourd'hui
            </button>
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
        </div>

        {/* Grille */}
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          {/* En-têtes des jours */}
          <div className="grid grid-cols-[56px_repeat(5,1fr)] bg-gray-50 border-b border-gray-200">
            <div aria-hidden="true" />
            {DAYS_SHORT.map((day, i) => (
              <DayHeader key={day} label={day} date={weekDates[i]} />
            ))}
          </div>

          {/* Corps de la grille */}
          <div
            role="grid"
            aria-label="Grille horaire de la semaine"
            className="grid grid-cols-[56px_repeat(5,1fr)]"
          >
            {HOURS.map((hour, slotIdx) => (
              <React.Fragment key={hour}>
                {/* Colonne heure */}
                <div
                  className="flex items-start justify-end pr-2 pt-2 text-xs text-gray-400
                              border-t border-gray-100"
                  aria-hidden="true"
                >
                  {hour}
                </div>

                {/* Colonnes jours */}
                {Array.from({ length: 5 }, (_, dayIdx) => {
                  const event = eventMap[`${dayIdx}_${slotIdx}`];
                  return (
                    <div
                      key={dayIdx}
                      role="gridcell"
                      aria-label={`${DAYS_SHORT[dayIdx]} ${hour}${event ? ` — ${event.matiere}` : ''}`}
                      className="border-l border-t border-gray-100 min-h-[56px] p-1.5"
                    >
                      {event ? (
                        <EventCard event={event} onClick={handleEventClick} />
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

        {/* Légende */}
        <Legend matieres={uniqueMatieres} />
      </div>

      {/* Modal */}
      <EventModal event={selectedEvent} onClose={handleCloseModal} />
    </>
  );
};

export default Schedule;
