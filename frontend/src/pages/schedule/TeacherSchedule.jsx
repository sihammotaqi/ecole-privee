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
  TEACHERS,
  getWeekDates,
  formatDay,
  isToday,
  getWeekNumber,
  getMatiereColor,
} from './scheduleData';

// ─── Sous-composants ──────────────────────────────────────────────────────────

/** Carte statistique de charge horaire. */
const StatCard = ({ label, value, suffix = '', Icon, colorClass, bgClass }) => (
  <Card padding="p-4" className="flex items-center gap-3 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bgClass}`}>
      <Icon className={`w-5 h-5 ${colorClass}`} />
    </div>
    <div>
      <div className="text-xl font-bold text-gray-900 dark:text-white leading-none mb-1">
        {value}
        {suffix && <span className="text-sm font-medium text-gray-500 ml-1">{suffix}</span>}
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">{label}</div>
    </div>
  </Card>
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
      className={`${sz} rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300 flex items-center justify-center font-bold shrink-0`}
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
        ? 'border-indigo-300 dark:border-indigo-500/50 bg-indigo-50 dark:bg-indigo-900/20 shadow-sm'
        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50'
      }`}
  >
    <TeacherAvatar name={teacher.label} />
    <div className="min-w-0">
      <p className={`text-sm font-bold truncate ${isSelected ? 'text-indigo-800 dark:text-indigo-300' : 'text-gray-900 dark:text-white'}`}>
        {teacher.label.replace(/^Prof\.\s*/i, 'Prof. ')}
      </p>
      <p className={`text-xs font-medium truncate ${isSelected ? 'text-indigo-500 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400'}`}>
        {teacher.matiere}
      </p>
    </div>
    {isSelected && (
      <span className="ml-auto w-2 h-2 rounded-full bg-indigo-500 shrink-0" aria-hidden="true" />
    )}
  </button>
);

/** Carte d'un événement dans la grille professeur. */
const TeacherEventCard = ({ event, onClick }) => {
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
      aria-label={`${event.matiere} — ${event.classe} — ${event.salle}`}
    >
      <p className="text-xs font-bold leading-tight line-clamp-1">{event.matiere}</p>
      <p className="text-[10px] font-medium opacity-80 mt-1 line-clamp-1">{event.classe}</p>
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

/** Modal de détail d'un cours. */
const TeacherEventModal = ({ event, onClose }) => {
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
            <dt className="text-gray-500 dark:text-gray-400 font-medium">Classe</dt>
            <dd className="font-bold text-gray-900 dark:text-white">{event.classe}</dd>
          </div>
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
            <dt className="text-gray-500 dark:text-gray-400 font-medium">Salle</dt>
            <dd className="font-bold text-gray-900 dark:text-white">{event.salle}</dd>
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

export default function TeacherSchedule({
  teachers = TEACHERS,
  defaultTeacher = 'amrani',
  title = 'Emploi du temps — professeurs',
}) {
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
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <PageHeader 
          title={title} 
          subtitle={`Semaine ${weekNumber} — charge hebdomadaire`} 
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

      <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-6">
        {/* Panneau de sélection des professeurs */}
        <aside aria-label="Liste des professeurs" className="space-y-4">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-2">
            Professeurs
          </h3>
          <div className="space-y-3">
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
        <div className="min-w-0 space-y-6">
          {/* Profil + stats */}
          <Card padding="p-5" className="flex flex-wrap items-center gap-6">
            <TeacherAvatar name={teacher.label} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-xl font-bold text-gray-900 dark:text-white mb-1">{teacher.label}</p>
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{teacher.matiere}</p>
            </div>
            {/* Barre de charge */}
            <div className="w-full sm:w-auto sm:min-w-[200px]">
              <div className="flex justify-between text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                <span>Charge hebdomadaire</span>
                <span className="text-gray-900 dark:text-white">{teacher.stats.hours}h / 18h</span>
              </div>
              <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500
                    ${loadPercent >= 85 ? 'bg-red-500' : loadPercent >= 60 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  style={{ width: `${loadPercent}%` }}
                  role="progressbar"
                  aria-valuenow={teacher.stats.hours}
                  aria-valuemin={0}
                  aria-valuemax={18}
                  aria-label={`Charge : ${teacher.stats.hours}h sur 18h`}
                />
              </div>
            </div>
          </Card>

          {/* Statistiques */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" role="region" aria-label="Statistiques du professeur">
            <StatCard label="Heures / sem."  value={teacher.stats.hours}    suffix="h" Icon={ClockIcon} colorClass="text-indigo-600 dark:text-indigo-400" bgClass="bg-indigo-100 dark:bg-indigo-900/40" />
            <StatCard label="Classes"        value={teacher.stats.classes}  Icon={AcademicCapIcon} colorClass="text-emerald-600 dark:text-emerald-400" bgClass="bg-emerald-100 dark:bg-emerald-900/40" />
            <StatCard label="Étudiants"      value={teacher.stats.students} Icon={UsersIcon} colorClass="text-blue-600 dark:text-blue-400" bgClass="bg-blue-100 dark:bg-blue-900/40" />
            <StatCard label="Salles"         value={teacher.stats.rooms}    Icon={MapPinIcon} colorClass="text-amber-600 dark:text-amber-400" bgClass="bg-amber-100 dark:bg-amber-900/40" />
          </div>

          {/* Grille horaire */}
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
                  aria-label={`Grille horaire — ${teacher.label}`}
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
          </Card>
        </div>
      </div>

      <TeacherEventModal event={selectedEvent} onClose={handleCloseModal} />
    </div>
  );
}
