import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  UserGroupIcon,
  AcademicCapIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  DocumentChartBarIcon,
  BellAlertIcon,
  CheckBadgeIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { classNames } from '../../utils/classNames';

// ─── Animation Variants ──────────────────────────────────────────────────────
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { y: 24, opacity: 0 }, show: { y: 0, opacity: 1 } };

// ─── Sub-components ──────────────────────────────────────────────────────────

/** Strategic KPI with big gradient background */
const KpiCard = ({ kpi }) => (
  <motion.div variants={item}>
    <Link
      to={kpi.href}
      className={classNames(
        'relative flex flex-col justify-between p-6 rounded-3xl overflow-hidden h-full min-h-[160px] group transition-all hover:scale-[1.02]',
        kpi.bg
      )}
    >
      {/* Decorative circle */}
      <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full" />
      <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-white/10 rounded-full" />

      <div className="relative z-10 flex items-start justify-between">
        <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
          <kpi.icon className="h-5 w-5 text-white" />
        </div>
        <span className="text-[10px] font-black bg-white/20 text-white px-2 py-1 rounded-lg uppercase tracking-wider">
          {kpi.change}
        </span>
      </div>

      <div className="relative z-10">
        <p className="text-[10px] font-black text-white/70 uppercase tracking-widest">{kpi.name}</p>
        <p className="text-3xl font-black text-white mt-1">{kpi.value}</p>
      </div>
    </Link>
  </motion.div>
);

/** Department performance row */
const DeptRow = ({ dept }) => (
  <div className="flex items-center gap-4 py-3 border-b border-gray-50 dark:border-gray-800 last:border-0">
    <div className={classNames('w-2 h-2 rounded-full flex-shrink-0', dept.color)} />
    <span className="text-sm font-bold text-gray-900 dark:text-white flex-1">{dept.name}</span>
    <span className="text-sm font-black text-gray-900 dark:text-white w-16 text-right">{dept.average}</span>
    <div className="w-24 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
      <div
        className={classNames('h-full rounded-full', dept.color)}
        style={{ width: `${(parseFloat(dept.average) / 20) * 100}%` }}
      />
    </div>
    <span className={classNames(
      'text-[10px] font-black px-2 py-1 rounded-lg w-20 text-center',
      dept.trend === 'up' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    )}>
      {dept.trend === 'up' ? '↑' : '↓'} {dept.delta}
    </span>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const DirectorDashboard = () => {
  const { user } = useAuth();

  const kpis = [
    { name: 'Total Élèves', value: '1,234', change: '+5.2%', icon: UserGroupIcon, bg: 'bg-gradient-to-br from-blue-600 to-indigo-700', href: '/students' },
    { name: 'Total Enseignants', value: '89', change: '+2.3%', icon: AcademicCapIcon, bg: 'bg-gradient-to-br from-teal-500 to-emerald-700', href: '/teachers' },
    { name: 'Taux de Réussite', value: '89.5%', change: '+1.1%', icon: CheckBadgeIcon, bg: 'bg-gradient-to-br from-violet-600 to-purple-800', href: '/results' },
    { name: 'Budget Annuel', value: '€620K', change: '+8.3%', icon: CurrencyDollarIcon, bg: 'bg-gradient-to-br from-amber-500 to-orange-700', href: '/budget' },
  ];

  const departments = [
    { name: 'Mathématiques', average: '14.8', trend: 'up', delta: '0.6', color: 'bg-blue-500' },
    { name: 'Sciences Physiques', average: '15.2', trend: 'up', delta: '1.0', color: 'bg-teal-500' },
    { name: 'Français & Littérature', average: '13.1', trend: 'down', delta: '0.3', color: 'bg-purple-500' },
    { name: 'Histoire-Géographie', average: '14.0', trend: 'up', delta: '0.5', color: 'bg-amber-500' },
    { name: 'Langues Vivantes', average: '15.6', trend: 'up', delta: '0.9', color: 'bg-rose-500' },
  ];

  const alerts = [
    { id: 1, type: 'warning', message: '3 enseignants absents non remplacés cette semaine', icon: BellAlertIcon, color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400' },
    { id: 2, type: 'info', message: 'Rapport trimestriel à soumettre avant le 31 Janvier', icon: DocumentChartBarIcon, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
    { id: 3, type: 'success', message: 'Taux de présence en hausse : 97.1% cette semaine', icon: ChartBarIcon, color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400' },
  ];

  const agenda = [
    { id: 1, title: 'Conseil Pédagogique', date: '26 Jan', time: '09:00', type: 'meeting' },
    { id: 2, title: 'Réunion Parents – 3ème', date: '28 Jan', time: '18:00', type: 'parents' },
    { id: 3, title: 'Examen Semestriel', date: '02 Fév', time: '08:00', type: 'exam' },
    { id: 4, title: 'Comité de Direction', date: '05 Fév', time: '14:00', type: 'meeting' },
  ];

  const typeStyles = {
    meeting: 'bg-blue-500',
    parents: 'bg-violet-500',
    exam: 'bg-rose-500',
  };

  const strategicTargets = [
    { label: 'Réussite au Brevet', current: 89.5, target: 92 },
    { label: 'Taux de Présence', current: 97.1, target: 98 },
    { label: 'Satisfaction Parents', current: 84, target: 90 },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* Header */}
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Tableau de Bord Direction</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Bonjour, {user?.first_name || 'Directeur·ice'} · Année scolaire 2023–2024
          </p>
        </div>
        <Link
          to="/reports"
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-bold rounded-xl hover:opacity-90 transition-opacity shadow-lg"
        >
          <DocumentChartBarIcon className="h-4 w-4" />
          Rapports
        </Link>
      </motion.div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => <KpiCard key={kpi.name} kpi={kpi} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Performance */}
        <motion.div variants={item} className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Performance par Département</h3>
            <span className="text-xs text-gray-400 font-medium">Moyenne / 20</span>
          </div>
          <div className="flex text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-0">
            <span className="flex-1 ml-6">Département</span>
            <span className="w-16 text-right">Moy.</span>
            <span className="w-24 ml-4">Progression</span>
            <span className="w-20 text-center">Évolution</span>
          </div>
          {departments.map((dept) => <DeptRow key={dept.name} dept={dept} />)}
        </motion.div>

        {/* Agenda + Alerts */}
        <div className="space-y-4">
          {/* Alerts */}
          <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
            <h3 className="text-base font-black text-gray-900 dark:text-white mb-4">Alertes</h3>
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-start gap-3">
                  <div className={classNames('flex-shrink-0 p-2 rounded-xl', alert.color)}>
                    <alert.icon className="h-4 w-4" />
                  </div>
                  <p className="text-xs text-gray-700 dark:text-gray-300 font-medium leading-relaxed pt-1">{alert.message}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Agenda */}
          <motion.div variants={item} className="bg-gray-900 dark:bg-gray-950 rounded-2xl p-5 text-white shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDaysIcon className="h-4 w-4 opacity-60" />
              <h3 className="text-base font-black">Agenda Prochain</h3>
            </div>
            <div className="space-y-3">
              {agenda.map((event) => (
                <div key={event.id} className="flex items-center gap-3">
                  <div className={classNames('w-8 h-8 rounded-xl flex flex-col items-center justify-center text-[9px] font-black flex-shrink-0', typeStyles[event.type])}>
                    <span className="text-sm leading-none">{event.date.split(' ')[0]}</span>
                    <span className="opacity-70">{event.date.split(' ')[1]?.substring(0, 3)}</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold">{event.title}</p>
                    <p className="text-[10px] opacity-50">{event.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Strategic Targets */}
      <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
        <h3 className="text-base font-black text-gray-900 dark:text-white mb-6">Objectifs Stratégiques 2023–2024</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {strategicTargets.map((target) => (
            <div key={target.label}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{target.label}</span>
                <span className="text-xs font-black text-gray-900 dark:text-white">{target.current}% / {target.target}%</span>
              </div>
              <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={classNames(
                    'h-full rounded-full transition-all',
                    target.current >= target.target ? 'bg-emerald-500' : target.current >= target.target * 0.9 ? 'bg-amber-500' : 'bg-red-500'
                  )}
                  style={{ width: `${Math.min((target.current / target.target) * 100, 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-1.5 font-medium">
                {target.current >= target.target ? '✓ Objectif atteint' : `Écart : ${(target.target - target.current).toFixed(1)}pts`}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DirectorDashboard;