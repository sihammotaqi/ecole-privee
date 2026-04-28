import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  UserGroupIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  BuildingOfficeIcon,
  BookOpenIcon,
  ChartBarIcon,
  BellIcon,
  CalendarIcon,
} from '@heroicons/react/24/outline';
import { classNames } from '../../utils/classNames';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const { user } = useAuth();

  // Mock statistics
  const stats = [
    {
      name: 'Total Élèves',
      value: '1,234',
      change: '+12.5%',
      changeType: 'positive',
      icon: UserGroupIcon,
      color: 'from-blue-500 to-indigo-600',
      href: '/students',
    },
    {
      name: 'Total Enseignants',
      value: '89',
      change: '+4.2%',
      changeType: 'positive',
      icon: AcademicCapIcon,
      color: 'from-teal-400 to-emerald-600',
      href: '/teachers',
    },
    {
      name: 'Total Classes',
      value: '45',
      change: '0%',
      changeType: 'neutral',
      icon: BuildingOfficeIcon,
      color: 'from-purple-500 to-pink-600',
      href: '/classes',
    },
    {
      name: 'Revenus Mensuels',
      value: '€45,678',
      change: '+18.3%',
      changeType: 'positive',
      icon: CurrencyDollarIcon,
      color: 'from-amber-400 to-orange-600',
      href: '/payments',
    },
  ];

  const recentActivities = [
    {
      id: 1,
      type: 'student_enrollment',
      message: 'Nouvel élève inscrit: Marie Dupont en classe 3ème A',
      time: 'Il y a 2 heures',
      icon: UserGroupIcon,
      color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
    },
    {
      id: 2,
      type: 'payment_received',
      message: 'Paiement reçu: €1,500 de Jean Martin',
      time: 'Il y a 3 heures',
      icon: CurrencyDollarIcon,
      color: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400',
    },
    {
      id: 3,
      type: 'grade_published',
      message: 'Notes publiées pour la classe 2ème B - Mathématiques',
      time: 'Il y a 5 heures',
      icon: ChartBarIcon,
      color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400',
    },
    {
      id: 4,
      type: 'new_teacher',
      message: 'Nouvel enseignant: Prof. Ahmed Benali - Physique',
      time: 'Il y a 1 jour',
      icon: AcademicCapIcon,
      color: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400',
    },
  ];

  const quickActions = [
    {
      name: 'Inscrire un élève',
      description: 'Gestion globale des dossiers',
      icon: UserGroupIcon,
      href: '/students/create',
      color: 'bg-blue-600 shadow-blue-500/30',
    },
    {
      name: 'Facturer',
      description: 'Générer une facture PDF',
      icon: DocumentTextIcon,
      href: '/invoices/create',
      color: 'bg-emerald-600 shadow-emerald-500/30',
    },
    {
      name: 'Enseignant',
      description: 'Nouveau profil académique',
      icon: AcademicCapIcon,
      href: '/teachers/create',
      color: 'bg-indigo-600 shadow-indigo-500/30',
    },
    {
      name: 'Planning',
      description: 'Optimiser l\'emploi du temps',
      icon: BuildingOfficeIcon,
      href: '/classes/create',
      color: 'bg-amber-600 shadow-amber-500/30',
    },
  ];

  const upcomingEvents = [
    {
      id: 1,
      title: 'Réunion du Conseil d\'Administration',
      date: '25 Janvier 2024',
      time: '14:00',
      type: 'meeting',
    },
    {
      id: 2,
      title: 'Examen Semestriel',
      date: '28 Janvier 2024',
      time: '08:00',
      type: 'exam',
    },
    {
      id: 3,
      title: 'Journée Portes Ouvertes',
      date: '02 Février 2024',
      time: '10:00',
      type: 'event',
    },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-10"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <motion.div variants={item} key={stat.name}>
            <Link
              to={stat.href}
              className="relative flex flex-col justify-between overflow-hidden bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-800 h-full min-h-[160px]"
            >
              {/* Decorative Subtle Gradient Background */}
              <div className={classNames(
                "absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br opacity-10 rounded-full blur-2xl",
                stat.color
              )} />

              <div className="relative z-10 flex items-start justify-between">
                <div className={classNames(
                  "p-3 rounded-2xl bg-gradient-to-br shadow-lg",
                  stat.color
                )}>
                  <stat.icon className="h-6 w-6 text-white" aria-hidden="true" />
                </div>

                <div className={classNames(
                  "flex items-center px-2 py-1 rounded-lg text-[10px] font-black tracking-wider uppercase",
                  stat.changeType === 'positive'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                    : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                )}>
                  {stat.change}
                </div>
              </div>

              <div className="relative z-10 mt-4">
                <dt className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-loose">
                  {stat.name}
                </dt>
                <dd className="text-2xl font-black text-gray-900 dark:text-white mt-0.5">
                  {stat.value}
                </dd>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions - Modern Grid */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-gray-900 dark:text-white">Actions de Gestion</h3>
            <div className="h-[1px] flex-1 bg-gray-200 dark:bg-gray-800 mx-6 hidden sm:block"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickActions.map((action) => (
              <motion.div variants={item} key={action.name}>
                <Link
                  to={action.href}
                  className="flex items-center p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-500 group transition-all shadow-sm hover:shadow-md"
                >
                  <div className={classNames(
                    "p-4 rounded-xl text-white mr-4 shadow-lg group-hover:scale-110 transition-transform",
                    action.color
                  )}>
                    <action.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white leading-tight">{action.name}</h4>
                    <p className="text-xs text-gray-400 font-medium mt-1">{action.description}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Recent Activities Section - Enhanced */}
          <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-gray-900 dark:text-white">Activités Récentes</h3>
              <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest cursor-pointer hover:underline">Voir tout</p>
            </div>

            <div className="space-y-6">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start group">
                  <div className={classNames(
                    'flex-shrink-0 p-3 rounded-2xl group-hover:scale-105 transition-transform',
                    activity.color
                  )}>
                    <activity.icon className="h-5 w-5" />
                  </div>
                  <div className="ml-4 flex-1 border-b border-gray-50 dark:border-gray-800 pb-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">
                        {activity.message}
                      </p>
                      <span className="text-[10px] font-bold text-gray-400 uppercase">{activity.time}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1 font-medium italic">Signalé par le système central</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Cards for Dashboard */}
        <div className="space-y-8">
          {/* Calendar / Events */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-black rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-20">
              <CalendarIcon className="w-24 h-24 rotate-12" />
            </div>

            <h3 className="text-xl font-black mb-6 relative z-10 text-white">Agenda Académique</h3>

            <div className="space-y-6 relative z-10">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="flex items-center space-x-4 group cursor-pointer">
                  <div className={classNames(
                    'w-12 h-12 rounded-2xl flex flex-col items-center justify-center text-[10px] font-black uppercase ring-2 ring-white/10 group-hover:ring-blue-500/50 transition-all shadow-lg',
                    event.type === 'meeting' ? 'bg-blue-600' : event.type === 'exam' ? 'bg-rose-500' : 'bg-emerald-500'
                  )}>
                    <span className="text-lg leading-none">{event.date.split(' ')[0]}</span>
                    <span className="opacity-70 mt-0.5">{event.date.split(' ')[1].substring(0, 3)}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold leading-tight group-hover:text-blue-400 transition-colors">{event.title}</p>
                    <p className="text-[10px] font-medium opacity-50 mt-1 uppercase tracking-wider">{event.time} • Salle 402</p>
                  </div>
                </div>
              ))}
            </div>

            <button className="w-full mt-8 py-4 bg-white/10 hover:bg-white/20 rounded-2xl text-xs font-black uppercase tracking-widest transition-all">
              Ouvrir le Planning
            </button>
          </div>

          {/* Performance Overview Snapshot */}
          <div className="bg-blue-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden group">
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

            <h3 className="text-lg font-black mb-4 flex items-center text-white">
              Performance Globale
              <span className="ml-2 w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            </h3>

            <div className="space-y-4 relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold opacity-70 uppercase tracking-tighter">Assiduité</span>
                <span className="text-sm font-black">98.2%</span>
              </div>
              <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full w-[98.2%]" />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] font-bold opacity-70 uppercase tracking-tighter">Réussite</span>
                <span className="text-sm font-black">89.5%</span>
              </div>
              <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full w-[89.5%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;