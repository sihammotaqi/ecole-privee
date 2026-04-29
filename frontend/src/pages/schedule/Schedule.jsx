import React, { useState, useMemo, useCallback } from 'react';
import { PageHeader, Card, Button, Badge } from '../../components/ui';
import { 
  ChevronLeftIcon,
  ChevronRightIcon,
  CalendarDaysIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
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
  
  // Convert standard bg-color to a softer dark mode compatible version
  // e.g. bg-blue-100 -> bg-blue-100 dark:bg-blue-900/40
  const bgParts = color.bg.split('-');
  const colorName = bgParts[1];
  const darkBgClass = colorName ? `dark:bg-${colorName}-900/40` : '';
  const darkTextClass = colorName ? `dark:text-${colorName}-300` : '';
  const darkBorderClass = colorName ? `dark:border-${colorName}-500/50` : '';

  return (
    <button
      onClick={() => onClick(event)}
      className={`w-full h-full text-left rounded-md px-2 py-1.5 border-l-4
        ${color.bg} ${darkBgClass} ${color.border} ${darkBorderClass} ${color.text} ${darkTextClass}
        hover:brightness-95 dark:hover:brightness-110 transition-all focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-indigo-500`}
      aria-label={`${event.matiere} — ${event.salle}`}
    >
      <p className="text-xs font-bold leading-tight line-clamp-2">{event.matiere}</p>
      <p className="text-[10px] font-medium opacity-80 mt-1 flex items-center gap-1">
        <span className="w-1 h-1 rounded-full bg-current opacity-50"></span>
        {event.salle}
      </p>
    </button>
  );
};

/** En-tête de colonne d'un jour. */
const DayHeader = ({ label, date }) => {
  const today = isToday(date);
  return (
    <div className="text-center py-3 border-l border-gray-200 dark:border-gray-700 first:border-l-0 flex flex-col items-center">
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-1">{label}</p>
      <span
        className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-colors
          ${today ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800'}`}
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
  
  const bgParts = color.bg.split('-');
  const colorName = bgParts[1];
  const badgeVariant = ['red', 'blue', 'green', 'yellow', 'purple', 'indigo', 'pink', 'teal'].includes(colorName) 
    ? (colorName === 'red' ? 'danger' : colorName === 'yellow' ? 'warning' : colorName === 'green' ? 'success' : 'primary') 
    : 'gray';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Détail : ${event.matiere}`}
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-sm shadow-xl transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-4">
          <Badge variant={badgeVariant}>{event.matiere}</Badge>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
        
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">{event.matiere}</h2>
        
        <dl className="space-y-4 text-sm">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
            <dt className="text-gray-500 dark:text-gray-400 font-medium">Horaire</dt>
            <dd className="font-bold text-gray-900 dark:text-white">{HOURS[event.slot]}</dd>
          </div>
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
            <dt className="text-gray-500 dark:text-gray-400 font-medium">Salle</dt>
            <dd className="font-bold text-gray-900 dark:text-white">{event.salle}</dd>
          </div>
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
            <dt className="text-gray-500 dark:text-gray-400 font-medium">Professeur</dt>
            <dd className="font-bold text-gray-900 dark:text-white">{event.prof}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-gray-500 dark:text-gray-400 font-medium">Jour</dt>
            <dd className="font-bold text-gray-900 dark:text-white">{DAYS_SHORT[event.day]}</dd>
          </div>
        </dl>
        
        <Button
          variant="secondary"
          onClick={onClose}
          className="mt-8 w-full justify-center"
        >
          Fermer
        </Button>
      </div>
    </div>
  );
};

/** Légende des matières. */
const Legend = ({ matieres }) => (
  <div className="flex flex-wrap gap-4 mt-6" role="list" aria-label="Légende des matières">
    {matieres.map((m) => {
      const color = getMatiereColor(m);
      const bgParts = color.bg.split('-');
      const colorName = bgParts[1];
      const darkBgClass = colorName ? `dark:bg-${colorName}-900/60` : '';
      const darkBorderClass = colorName ? `dark:border-${colorName}-500` : '';

      return (
        <div key={m} className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300" role="listitem">
          <span className={`w-3 h-3 rounded-full ${color.bg} ${darkBgClass} border ${color.border} ${darkBorderClass}`} aria-hidden="true" />
          {m}
        </div>
      );
    })}
  </div>
);

// ─── Composant principal ──────────────────────────────────────────────────────

export default function Schedule({
  events = STUDENT_EVENTS,
  title = 'Mon emploi du temps',
}) {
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
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <PageHeader 
          title={title} 
          subtitle={`Semaine ${weekNumber} — ${weekLabel}`} 
        />
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Button
            variant="secondary"
            onClick={handleToday}
            className="flex-1 md:flex-none justify-center"
          >
            Aujourd'hui
          </Button>
          <div className="flex items-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
            <button
              onClick={handlePrev}
              aria-label="Semaine précédente"
              className="p-2 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-r border-gray-200 dark:border-gray-700 rounded-l-lg"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <div className="px-4 py-2 text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <CalendarDaysIcon className="w-4 h-4 text-gray-400" />
              Sem. {weekNumber}
            </div>
            <button
              onClick={handleNext}
              aria-label="Semaine suivante"
              className="p-2 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-l border-gray-200 dark:border-gray-700 rounded-r-lg"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <Card padding="p-0" className="overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            {/* En-têtes des jours */}
            <div className="grid grid-cols-[80px_repeat(5,1fr)] bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-200 dark:border-gray-700">
              <div aria-hidden="true" className="border-r border-gray-200 dark:border-gray-700" />
              {DAYS_SHORT.map((day, i) => (
                <DayHeader key={day} label={day} date={weekDates[i]} />
              ))}
            </div>

            {/* Corps de la grille */}
            <div
              role="grid"
              aria-label="Grille horaire de la semaine"
              className="grid grid-cols-[80px_repeat(5,1fr)]"
            >
              {HOURS.map((hour, slotIdx) => (
                <React.Fragment key={hour}>
                  {/* Colonne heure */}
                  <div
                    className="flex items-start justify-end pr-3 pt-3 pb-3 text-xs font-medium text-gray-500 dark:text-gray-400
                                border-t border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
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
                        className="border-t border-l border-gray-100 dark:border-gray-800 min-h-[80px] p-1.5 transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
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
        </div>
      </Card>

      {/* Légende */}
      <Card padding="p-5">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-2">Légende</h3>
        <Legend matieres={uniqueMatieres} />
      </Card>

      {/* Modal */}
      <EventModal event={selectedEvent} onClose={handleCloseModal} />
    </div>
  );
}
