import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  UserGroupIcon,
  BookOpenIcon,
  CalendarIcon,
  ChartBarIcon,
  ClockIcon,
  DocumentTextIcon,
  BuildingOfficeIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { classNames } from '../../utils/classNames';
import { useTeacherDashboard } from '../../hooks/useDashboard';

// ─── Animation Variants ──────────────────────────────────────────────────────
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { y: 24, opacity: 0 }, show: { y: 0, opacity: 1 } };

const TeacherDashboard = () => {
  const { user } = useAuth();
  const { data: dashData, isLoading } = useTeacherDashboard();

  const teacherStats = dashData?.data ? [
    { name: 'Classes Assignées', value: dashData.data.total_classes?.toString() ?? '0', icon: BuildingOfficeIcon, color: 'from-blue-500 to-indigo-600', href: '/schedule' },
    { name: 'Total Élèves', value: dashData.data.total_students?.toString() ?? '0', icon: UserGroupIcon, color: 'from-teal-400 to-emerald-600', href: '/students' },
    { name: 'Matières', value: dashData.data.total_subjects?.toString() ?? '0', icon: BookOpenIcon, color: 'from-violet-500 to-purple-700', href: '/subjects' },
    { name: 'Évaluations Actives', value: dashData.data.upcoming_evaluations?.length?.toString() ?? '0', icon: ChartBarIcon, color: 'from-amber-400 to-orange-600', href: '/evaluations' },
  ] : [];

  const todaySchedule = dashData?.data?.today_schedule?.map(s => ({
    id: s.id,
    time: `${s.start_time.substring(0, 5)} – ${s.end_time.substring(0, 5)}`,
    class: s.academic_class?.name ?? 'Classe',
    subject: s.subject?.name ?? 'Matière',
    room: s.room ?? 'Salle',
    status: (new Date(`1970-01-01T${s.end_time}`) < new Date(`1970-01-01T${new Date().toTimeString().split(' ')[0]}`)) ? 'completed' : 'upcoming'
  })) ?? [];

  const quickActions = [
    { name: 'Saisir des Notes', description: 'Ajouter des notes', icon: ChartBarIcon, href: '/grades/create', color: 'bg-blue-600 shadow-blue-500/30' },
    { name: 'Créer une Évaluation', description: 'Planifier un contrôle', icon: DocumentTextIcon, href: '/evaluations/create', color: 'bg-emerald-600 shadow-emerald-500/30' },
    { name: 'Emploi du Temps', description: 'Voir mon planning', icon: CalendarIcon, href: '/schedule', color: 'bg-violet-600 shadow-violet-500/30' },
    { name: 'Messagerie', description: 'Parents & élèves', icon: ChatBubbleLeftRightIcon, href: '/messages', color: 'bg-amber-600 shadow-amber-500/30' },
  ];

  const recentGrades = dashData?.data?.recent_evaluations?.map(e => ({
    id: e.id,
    className: e.academic_class?.name ?? 'Classe',
    subject: e.subject?.name ?? 'Matière',
    evaluation: e.title,
    date: new Date(e.date).toLocaleDateString('fr-FR'),
    status: e.is_published ? 'published' : 'draft',
    average: e.average_grade ? `${e.average_grade}/20` : '-'
  })) ?? [];

  const upcomingEvaluations = dashData?.data?.upcoming_evaluations?.map(e => ({
    id: e.id,
    class: e.academic_class?.name ?? 'Classe',
    subject: e.subject?.name ?? 'Matière',
    type: e.type ?? 'Évaluation',
    date: new Date(e.date).toLocaleDateString('fr-FR'),
    time: e.time ?? '08:00',
    room: e.room ?? 'Salle'
  })) ?? [];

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
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Tableau de Bord Enseignant</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Bonjour, Prof. {user?.last_name || 'Enseignant'} ! Voici votre journée.
          </p>
        </div>
        <Link
          to="/grades/create"
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
        >
          <ChartBarIcon className="h-4 w-4" />
          Saisir des Notes
        </Link>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {teacherStats.map((stat) => (
          <motion.div key={stat.name} variants={item}>
            <Link
              to={stat.href}
              className={classNames(
                'relative flex flex-col justify-between p-5 rounded-2xl overflow-hidden text-white min-h-[130px] transition-all hover:scale-[1.02] shadow-md bg-gradient-to-br',
                stat.color
              )}
            >
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-white/10 rounded-full" />
              <div className="p-2 bg-white/20 rounded-xl w-fit">
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-black opacity-70 uppercase tracking-widest">{stat.name}</p>
                <p className="text-3xl font-black mt-0.5">{stat.value}</p>
              </div>
            </Link>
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
                    <p className="text-sm font-black text-gray-900 dark:text-white mt-1">
                      {course.class} – {course.subject}
                    </p>
                    <p className="text-xs text-gray-400">{course.room}</p>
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
            <h3 className="text-base font-black text-gray-900 dark:text-white">Évaluations Récentes</h3>
            <Link to="/grades" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Gérer →</Link>
          </div>
          <div className="space-y-3">
            {recentGrades.map((grade) => (
              <div key={grade.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{grade.className} – {grade.subject}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{grade.evaluation} · {grade.date}</p>
                </div>
                <div className="text-right">
                  {grade.status === 'published' ? (
                    <div>
                      <span className="block text-[10px] font-black px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 mb-1">
                        Publiée
                      </span>
                      <span className="text-sm font-black text-gray-900 dark:text-white">{grade.average}</span>
                    </div>
                  ) : (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                      Brouillon
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Upcoming Evaluations */}
        <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Évaluations à Venir</h3>
            <Link to="/evaluations" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Voir tout →</Link>
          </div>
          <div className="space-y-3">
            {upcomingEvaluations.map((e) => (
              <div key={e.id} className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border-l-4 border-amber-400">
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{e.class} – {e.subject}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{e.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-gray-900 dark:text-white">{e.date}</p>
                  <p className="text-[10px] text-gray-400">{e.time} · {e.room}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Progress snapshot */}
          <div className="mt-5 p-4 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl text-white">
            <p className="text-xs font-black opacity-70 uppercase tracking-widest mb-1">Moyenne de Classe</p>
            <p className="text-2xl font-black">14.8 / 20</p>
            <div className="h-1.5 bg-white/20 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-white rounded-full" style={{ width: '74%' }} />
            </div>
            <p className="text-[10px] opacity-60 mt-1.5 uppercase tracking-wider">Toutes classes confondues</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default TeacherDashboard;