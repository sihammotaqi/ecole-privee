import React, { useState, useMemo, useCallback } from 'react';
import { PageHeader, Card, Button, Badge } from '../../components/ui';
import { 
  ChevronLeftIcon,
  ChevronRightIcon,
  CalendarDaysIcon,
  XMarkIcon,
  AcademicCapIcon,
  ClockIcon,
  UsersIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';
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
const StatCard = ({ label, value, suffix = '', Icon, colorClass, bgClass }) => (
  <Card padding="p-5" className="flex items-center gap-4 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgClass}`}>
      <Icon className={`w-6 h-6 ${colorClass}`} />
    </div>
    <div>
      <div className="text-2xl font-bold text-gray-900 dark:text-white leading-none mb-1">
        {value}
        {suffix && <span className="text-sm font-medium text-gray-500 ml-1">{suffix}</span>}
      </div>
      <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</div>
    </div>
  </Card>
);

/** Carte d'un événement de classe. */
const ClassEventCard = ({ event, onClick }) => {
  const color = getMatiereColor(event.matiere);
  
  // Convert standard bg-color to a softer dark mode compatible version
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
      aria-label={`${event.matiere} — ${event.salle} — ${event.prof}`}
    >
      <p className="text-xs font-bold leading-tight line-clamp-1">{event.matiere}</p>
      <p className="text-[10px] font-medium opacity-80 mt-1 line-clamp-1">{event.prof}</p>
      <p className="text-[9px] font-medium opacity-70 mt-0.5 flex items-center justify-between gap-1">
        <span>{event.salle}</span>
        <span className="flex items-center gap-0.5"><UsersIcon className="w-2.5 h-2.5" />{event.effectif}</span>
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

/** Modal de détail d'un cours de classe. */
const ClassEventModal = ({ event, onClose }) => {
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
            <dt className="text-gray-500 dark:text-gray-400 font-medium">Effectif</dt>
            <dd className="font-bold text-gray-900 dark:text-white">{event.effectif} étudiants</dd>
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

// ─── Composant principal ──────────────────────────────────────────────────────

export default function ClassSchedule({
  classes = CLASSES,
  classEvents = CLASS_EVENTS,
  defaultClass = 'L2-INFO',
  title = 'Emploi du temps — par classe',
}) {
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
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <PageHeader 
          title={title} 
          subtitle={`${selectedClassLabel} — Semaine ${weekNumber}`} 
        />
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm w-full md:w-auto">
            <button
              onClick={handlePrev}
              aria-label="Semaine précédente"
              className="p-2 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-r border-gray-200 dark:border-gray-700 rounded-l-lg"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <div className="px-4 py-2 text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center justify-center gap-2 flex-1 md:flex-none">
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

      {/* Filtre classe */}
      <div className="flex flex-wrap gap-2">
        {classes.map((cls) => (
          <button
            key={cls.value}
            onClick={() => setSelectedClass(cls.value)}
            aria-pressed={selectedClass === cls.value}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all
              ${selectedClass === cls.value
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
          >
            {cls.label}
          </button>
        ))}
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="region" aria-label="Statistiques de la classe">
        <StatCard label="Cours / semaine" value={stats.count} Icon={AcademicCapIcon} colorClass="text-indigo-600 dark:text-indigo-400" bgClass="bg-indigo-100 dark:bg-indigo-900/40" />
        <StatCard label="Heures totales"  value={stats.hours} suffix="h" Icon={ClockIcon} colorClass="text-emerald-600 dark:text-emerald-400" bgClass="bg-emerald-100 dark:bg-emerald-900/40" />
        <StatCard label="Professeurs"     value={stats.profs} Icon={UsersIcon} colorClass="text-amber-600 dark:text-amber-400" bgClass="bg-amber-100 dark:bg-amber-900/40" />
        <StatCard label="Salles utilisées" value={stats.salles} Icon={MapPinIcon} colorClass="text-rose-600 dark:text-rose-400" bgClass="bg-rose-100 dark:bg-rose-900/40" />
      </div>

      {/* Grille */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="grid grid-cols-[80px_repeat(5,1fr)] bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-200 dark:border-gray-700">
              <div aria-hidden="true" className="border-r border-gray-200 dark:border-gray-700" />
              {DAYS_SHORT.map((day, i) => (
                <DayHeader key={day} label={day} date={weekDates[i]} />
              ))}
            </div>
            <div
              role="grid"
              aria-label={`Grille horaire — ${selectedClassLabel}`}
              className="grid grid-cols-[80px_repeat(5,1fr)]"
            >
              {HOURS.map((hour, slotIdx) => (
                <React.Fragment key={hour}>
                  <div
                    className="flex items-start justify-end pr-3 pt-3 pb-3 text-xs font-medium text-gray-500 dark:text-gray-400
                                border-t border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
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
                        className="border-t border-l border-gray-100 dark:border-gray-800 min-h-[90px] p-1.5 transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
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
      </Card>

      <ClassEventModal event={selectedEvent} onClose={handleCloseModal} />
    </div>
  );
}
