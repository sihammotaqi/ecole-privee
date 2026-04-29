import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  BookOpenIcon,
  CalendarIcon,
  ChartBarIcon,
  DocumentTextIcon,
  TruckIcon,
  BellIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { classNames } from '../../utils/classNames';
import { useStudentDashboard } from '../../hooks/useDashboard';

// ─── Animation Variants ──────────────────────────────────────────────────────
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { y: 24, opacity: 0 }, show: { y: 0, opacity: 1 } };

const StudentDashboard = () => {
  const { user } = useAuth();
  const { data: dashData, isLoading } = useStudentDashboard();

  const infoStats = dashData?.data ? [
    { label: 'Classe', value: dashData.data.class_name, color: 'from-blue-500 to-indigo-600' },
    { label: 'N° Élève', value: dashData.data.student_number, color: 'from-teal-400 to-emerald-600' },
    { label: 'Moyenne', value: `${dashData.data.overall_average}/20`, color: 'from-violet-500 to-purple-700' },
    { label: 'Présence', value: `${dashData.data.attendance_rate}%`, color: 'from-amber-400 to-orange-600' },
  ] : [];

  const recentGrades = dashData?.data?.recent_grades?.map(g => ({
    id: g.id,
    subject: g.evaluation?.subject?.name ?? 'Matière',
    evaluation: g.evaluation?.title ?? 'Évaluation',
    grade: `${g.points_obtained}/20`,
    date: new Date(g.created_at).toLocaleDateString('fr-FR'),
    coefficient: g.evaluation?.coefficient ?? 1
  })) ?? [];

  const todaySchedule = dashData?.data?.today_schedule?.map(s => ({
    id: s.id,
    time: `${s.start_time.substring(0, 5)} – ${s.end_time.substring(0, 5)}`,
    subject: s.subject?.name ?? 'Matière',
    teacher: `Prof. ${s.teacher?.user?.last_name ?? 'Enseignant'}`,
    room: s.room ?? 'Salle',
    status: (new Date(`1970-01-01T${s.end_time}`) < new Date(`1970-01-01T${new Date().toTimeString().split(' ')[0]}`)) ? 'completed' : 'upcoming'
  })) ?? [];

  const upcomingEvaluations = dashData?.data?.upcoming_evaluations?.map(e => ({
    id: e.id,
    subject: e.subject?.name ?? 'Matière',
    type: e.type ?? 'Évaluation',
    date: new Date(e.date).toLocaleDateString('fr-FR'),
    time: e.time ?? '08:00',
    room: e.room ?? 'Salle'
  })) ?? [];

  const notifications = [
    { id: 1, message: 'Nouvelle note publiée en Mathématiques', time: 'Il y a 2 heures', icon: ChartBarIcon, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
    { id: 2, message: 'Examen de Physique prévu pour le 28 Janvier', time: 'Il y a 1 jour', icon: DocumentTextIcon, color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400' },
    { id: 3, message: 'Votre bus est en retard de 10 minutes', time: 'Il y a 2 jours', icon: TruckIcon, color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400' },
  ];

  const quickActions = [
    { name: 'Mes Notes', description: 'Consulter mes résultats', icon: ChartBarIcon, href: '/grades', color: 'bg-blue-600 shadow-blue-500/30' },
    { name: 'Emploi du Temps', description: 'Mon planning hebdo', icon: CalendarIcon, href: '/schedule', color: 'bg-emerald-600 shadow-emerald-500/30' },
    { name: 'Messagerie', description: 'Contacter mes profs', icon: BellIcon, href: '/messages', color: 'bg-violet-600 shadow-violet-500/30' },
    { name: 'Transport', description: 'Suivre mon bus', icon: TruckIcon, href: '/transport', color: 'bg-amber-600 shadow-amber-500/30' },
  ];

  const gradeColor = (g) => {
    const v = parseFloat(g);
    if (v >= 16) return 'text-emerald-600 dark:text-emerald-400';
    if (v >= 14) return 'text-blue-600 dark:text-blue-400';
    if (v >= 10) return 'text-amber-600 dark:text-amber-400';
    return 'text-red-600 dark:text-red-400';
  };

  const statusStyle = (status) =>
    status === 'completed'
      ? 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700'
      : status === 'current'
      ? 'bg-blue-50 border-blue-400 dark:bg-blue-900/20 dark:border-blue-500'
      : 'bg-white border-gray-100 dark:bg-gray-900 dark:border-gray-700';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* Header */}
      <motion.div variants={item}>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Tableau de Bord Élève</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Bonjour, {user?.first_name || 'Élève'} ! Voici vos informations scolaires.
        </p>
      </motion.div>

      {/* Info Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {infoStats.map((s) => (
          <motion.div key={s.label} variants={item}>
            <div className={classNames(
              'relative bg-gradient-to-br rounded-2xl p-5 text-white overflow-hidden shadow-md',
              s.color
            )}>
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-white/10 rounded-full" />
              <p className="text-[10px] font-black opacity-70 uppercase tracking-widest">{s.label}</p>
              <p className="text-xl font-black mt-1 relative z-10">{s.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <motion.div variants={item} className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Emploi du Temps du Jour</h3>
            <Link to="/schedule" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Complet →</Link>
          </div>
          <div className="space-y-3">
            {todaySchedule.map((course) => (
              <div key={course.id} className={classNames('p-4 rounded-xl border-l-4', statusStyle(course.status))}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <ClockIcon className="h-3.5 w-3.5 text-gray-400" />
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{course.time}</span>
                    </div>
                    <p className="text-sm font-black text-gray-900 dark:text-white mt-1">{course.subject}</p>
                    <p className="text-xs text-gray-400">{course.teacher} · {course.room}</p>
                  </div>
                  <span className={classNames(
                    'text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider',
                    course.status === 'current'
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      : course.status === 'completed'
                      ? 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                  )}>
                    {course.status === 'current' ? 'En cours' : course.status === 'completed' ? 'Terminé' : 'À venir'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={item} className="space-y-3">
          <h3 className="text-base font-black text-gray-900 dark:text-white px-1">Actions Rapides</h3>
          {quickActions.map((action) => (
            <Link
              key={action.name}
              to={action.href}
              className={classNames(
                'flex items-center gap-3 w-full p-4 rounded-xl text-white text-sm font-bold transition-all hover:scale-[1.02] shadow-lg',
                action.color
              )}
            >
              <action.icon className="h-5 w-5 flex-shrink-0" />
              <div>
                <p className="font-bold">{action.name}</p>
                <p className="text-[11px] opacity-80 font-medium">{action.description}</p>
              </div>
            </Link>
          ))}
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Grades */}
        <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Notes Récentes</h3>
            <Link to="/grades" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Voir tout →</Link>
          </div>
          <div className="space-y-3">
            {recentGrades.map((grade) => (
              <div key={grade.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{grade.subject}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{grade.evaluation} · Coef. {grade.coefficient} · {grade.date}</p>
                </div>
                <span className={classNames('text-2xl font-black', gradeColor(grade.grade))}>
                  {grade.grade}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Upcoming Evaluations + Notifications */}
        <div className="space-y-4">
          <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-gray-900 dark:text-white">Évaluations à Venir</h3>
              <Link to="/evaluations" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Voir tout →</Link>
            </div>
            <div className="space-y-3">
              {upcomingEvaluations.map((e) => (
                <div key={e.id} className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border-l-4 border-amber-400">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{e.subject}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{e.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-gray-900 dark:text-white">{e.date}</p>
                    <p className="text-[10px] text-gray-400">{e.time} · {e.room}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
            <h3 className="text-base font-black text-gray-900 dark:text-white mb-3">Notifications</h3>
            <div className="space-y-3">
              {notifications.map((n) => (
                <div key={n.id} className="flex items-start gap-3">
                  <div className={classNames('flex-shrink-0 p-2 rounded-xl', n.color)}>
                    <n.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-900 dark:text-white">{n.message}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default StudentDashboard;