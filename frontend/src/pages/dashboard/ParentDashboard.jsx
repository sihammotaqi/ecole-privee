import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  AcademicCapIcon,
  CalendarIcon,
  ChartBarIcon,
  TruckIcon,
  BellIcon,
  CurrencyDollarIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { classNames } from '../../utils/classNames';

// ─── Animation Variants ──────────────────────────────────────────────────────
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { y: 24, opacity: 0 }, show: { y: 0, opacity: 1 } };

// ─── Main Component ───────────────────────────────────────────────────────────
const ParentDashboard = () => {
  const { user } = useAuth();
  const [activeChild, setActiveChild] = useState(0);

  // Multi-child support
  const children = [
    {
      id: 1,
      name: 'Emma Martin',
      class: '3ème A',
      avatar: 'E',
      average: '15.2/20',
      attendance: '97%',
      rank: '4ème / 28',
      color: 'from-blue-500 to-indigo-600',
    },
    {
      id: 2,
      name: 'Thomas Martin',
      class: '5ème B',
      avatar: 'T',
      average: '13.8/20',
      attendance: '94%',
      rank: '11ème / 26',
      color: 'from-violet-500 to-purple-700',
    },
  ];

  const child = children[activeChild];

  const recentGrades = [
    { id: 1, subject: 'Mathématiques', evaluation: 'Devoir Surveillé #3', grade: '16/20', date: '20 Jan', coef: 2 },
    { id: 2, subject: 'Physique', evaluation: 'TP Laboratoire', grade: '18/20', date: '18 Jan', coef: 1 },
    { id: 3, subject: 'Français', evaluation: 'Rédaction', grade: '14/20', date: '15 Jan', coef: 3 },
    { id: 4, subject: 'Histoire', evaluation: 'Examen', grade: '15/20', date: '12 Jan', coef: 2 },
  ];

  const upcomingEvents = [
    { id: 1, title: 'Examen Mathématiques', date: '28 Jan', time: '08:00', type: 'exam', urgent: true },
    { id: 2, title: 'Réunion Parents-Profs', date: '01 Fév', time: '18:00', type: 'meeting', urgent: false },
    { id: 3, title: 'Sortie Scolaire', date: '05 Fév', time: '07:30', type: 'event', urgent: false },
  ];

  const payments = [
    { id: 1, description: 'Frais de scolarité T2', amount: '€1,200', status: 'paid', date: '10 Jan' },
    { id: 2, description: 'Cantine – Janvier', amount: '€156', status: 'paid', date: '05 Jan' },
    { id: 3, description: 'Frais de scolarité T3', amount: '€1,200', status: 'pending', dueDate: '10 Avr' },
  ];

  const notifications = [
    { id: 1, message: 'Nouvelle note publiée en Mathématiques', time: 'Il y a 2h', icon: ChartBarIcon, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
    { id: 2, message: 'Absence enregistrée le 22 Janvier – Justificatif requis', time: 'Il y a 1j', icon: ClockIcon, color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400' },
    { id: 3, message: 'Message de Prof. Martin (Mathématiques)', time: 'Il y a 2j', icon: ChatBubbleLeftRightIcon, color: 'text-violet-600 bg-violet-100 dark:bg-violet-900/30 dark:text-violet-400' },
  ];

  const gradeColor = (g) => {
    const v = parseFloat(g);
    if (v >= 16) return 'text-emerald-600 dark:text-emerald-400';
    if (v >= 14) return 'text-blue-600 dark:text-blue-400';
    if (v >= 10) return 'text-amber-600 dark:text-amber-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* Header */}
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Espace Parents</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Bonjour, {user?.first_name || 'Parent'} · Suivez la scolarité de vos enfants
          </p>
        </div>
        <Link
          to="/messages"
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
        >
          <ChatBubbleLeftRightIcon className="h-4 w-4" />
          Messagerie
        </Link>
      </motion.div>

      {/* Child selector + Hero card */}
      <motion.div variants={item}>
        {/* Tabs */}
        {children.length > 1 && (
          <div className="flex gap-2 mb-4">
            {children.map((c, i) => (
              <button
                key={c.id}
                onClick={() => setActiveChild(i)}
                className={classNames(
                  'px-4 py-2 rounded-xl text-sm font-bold transition-all',
                  activeChild === i
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-md'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                )}
              >
                {c.name.split(' ')[0]}
              </button>
            ))}
          </div>
        )}

        {/* Child hero card */}
        <div className={classNames('relative rounded-3xl p-8 bg-gradient-to-br text-white overflow-hidden shadow-xl', child.color)}>
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/10 rounded-full" />

          <div className="relative z-10 flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-2xl font-black backdrop-blur-sm">
                {child.avatar}
              </div>
              <div>
                <h2 className="text-xl font-black">{child.name}</h2>
                <p className="text-sm opacity-70 font-medium">{child.class} · Année 2023–2024</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
              {[
                { label: 'Moyenne', value: child.average },
                { label: 'Présence', value: child.attendance },
                { label: 'Classement', value: child.rank },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-lg font-black">{s.value}</p>
                  <p className="text-[10px] opacity-60 uppercase tracking-widest font-bold">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Grades */}
        <motion.div variants={item} className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Notes Récentes – {child.name.split(' ')[0]}</h3>
            <Link to="/grades" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Voir tout</Link>
          </div>
          <div className="space-y-3">
            {recentGrades.map((grade) => (
              <div key={grade.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{grade.subject}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{grade.evaluation} · Coef. {grade.coef} · {grade.date}</p>
                </div>
                <span className={classNames('text-xl font-black', gradeColor(grade.grade))}>
                  {grade.grade}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Agenda */}
        <motion.div variants={item} className="bg-gray-900 dark:bg-gray-950 rounded-2xl p-6 text-white shadow-xl">
          <div className="flex items-center gap-2 mb-5">
            <CalendarIcon className="h-4 w-4 opacity-60" />
            <h3 className="text-base font-black">Agenda</h3>
          </div>
          <div className="space-y-4">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="flex items-center gap-3 group cursor-pointer">
                <div className={classNames(
                  'w-10 h-10 rounded-xl flex flex-col items-center justify-center text-[9px] font-black flex-shrink-0',
                  event.type === 'exam' ? 'bg-rose-500' : event.type === 'meeting' ? 'bg-blue-600' : 'bg-emerald-500'
                )}>
                  <span className="text-base leading-none">{event.date.split(' ')[0]}</span>
                  <span className="opacity-70">{event.date.split(' ')[1]?.substring(0, 3)}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold group-hover:text-blue-400 transition-colors">{event.title}</p>
                    {event.urgent && <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse" />}
                  </div>
                  <p className="text-[10px] opacity-50">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/schedule" className="block mt-6 w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-black text-center uppercase tracking-widest transition-all">
            Voir le calendrier
          </Link>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payments */}
        <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Suivi Financier</h3>
            <Link to="/payments" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Voir tout</Link>
          </div>
          <div className="space-y-3">
            {payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  {p.status === 'paid'
                    ? <CheckCircleIcon className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                    : <ClockIcon className="h-5 w-5 text-amber-500 flex-shrink-0" />}
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{p.description}</p>
                    <p className="text-xs text-gray-400">{p.status === 'paid' ? `Payé le ${p.date}` : `Échéance : ${p.dueDate}`}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-gray-900 dark:text-white">{p.amount}</p>
                  <span className={classNames(
                    'text-[10px] font-bold px-1.5 py-0.5 rounded-md',
                    p.status === 'paid' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                  )}>
                    {p.status === 'paid' ? 'Payé' : 'À payer'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Notifications</h3>
            <Link to="/notifications" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Voir tout</Link>
          </div>
          <div className="space-y-3">
            {notifications.map((n) => (
              <div key={n.id} className="flex items-start gap-3">
                <div className={classNames('flex-shrink-0 p-2.5 rounded-xl', n.color)}>
                  <n.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white leading-snug">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Quick contact */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
            <p className="text-xs font-bold text-blue-700 dark:text-blue-300 mb-2">Contacter un enseignant</p>
            <Link
              to="/messages/new"
              className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              <ChatBubbleLeftRightIcon className="h-4 w-4" />
              Envoyer un message →
            </Link>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ParentDashboard;