import React from 'react';
import { Link } from 'react-router-dom';
import {
  UserGroupIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { classNames } from '../../utils/classNames';
import { motion } from 'framer-motion';
import { useAdminDashboard } from '../../hooks/useDashboard';
import PageHeader from '../../components/ui/PageHeader';

import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

const AdminDashboard = () => {
  const { data: dashData, isLoading, isError } = useAdminDashboard();

  const stats = dashData?.data
    ? [
        {
          name: 'Total Élèves',
          value: dashData.data.total_students?.toLocaleString('fr-FR') ?? '0',
          icon: UserGroupIcon,
          color: 'from-blue-500 to-indigo-600',
          href: '/students',
        },
        {
          name: 'Total Enseignants',
          value: dashData.data.total_teachers?.toLocaleString('fr-FR') ?? '0',
          icon: AcademicCapIcon,
          color: 'from-teal-400 to-emerald-600',
          href: '/teachers',
        },
        {
          name: 'Total Classes',
          value: dashData.data.total_classes?.toLocaleString('fr-FR') ?? '0',
          icon: BuildingOfficeIcon,
          color: 'from-purple-500 to-pink-600',
          href: '/classes',
        },
        {
          name: 'Revenus Perçus',
          value: dashData.data.financials?.total_paid != null
            ? new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 })
                .format(dashData.data.financials.total_paid)
            : '0 DH',
          icon: CurrencyDollarIcon,
          color: 'from-amber-400 to-orange-600',
          href: '/payments',
        },
      ]
    : [];

  const recentPayments = dashData?.data?.recent_payments ?? [];
  const recentStudents = dashData?.data?.recent_students ?? [];
  const chartData = dashData?.data?.students_by_level ?? [];
  const genderData = dashData?.data?.gender_distribution ?? [];

  const GENDER_COLORS = ['#3b82f6', '#ec4899']; // Blue, Pink

  const quickActions = [
    { name: 'Inscrire un élève',  description: 'Nouveau dossier élève',       icon: UserGroupIcon,    href: '/students/create',  color: 'bg-blue-600 shadow-blue-500/30' },
    { name: 'Facturer',           description: 'Générer une facture PDF',      icon: DocumentTextIcon, href: '/invoices/create',  color: 'bg-emerald-600 shadow-emerald-500/30' },
    { name: 'Ajouter Enseignant', description: 'Nouveau profil académique',    icon: AcademicCapIcon,  href: '/teachers/create',  color: 'bg-indigo-600 shadow-indigo-500/30' },
    { name: 'Créer une Classe',   description: "Configurer l'emploi du temps", icon: BuildingOfficeIcon, href: '/classes/create', color: 'bg-amber-600 shadow-amber-500/30' },
  ];

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const item      = { hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1 } };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] text-center gap-4">
        <ExclamationTriangleIcon className="w-12 h-12 text-amber-500" />
        <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
          Impossible de charger le tableau de bord.
        </p>
        <p className="text-sm text-gray-400">Vérifiez votre connexion ou contactez l'administrateur.</p>
      </div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-10">
      <PageHeader 
        title="Tableau de Bord Admin" 
        subtitle="Bienvenue ! Voici un aperçu global de l'établissement en temps réel."
      />

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-40 bg-gray-100 dark:bg-gray-800 rounded-3xl animate-pulse" />
            ))
          : stats.map((stat) => (
              <motion.div variants={item} key={stat.name}>
                <Link
                  to={stat.href}
                  className="relative flex flex-col justify-between overflow-hidden bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-800 h-full min-h-[160px]"
                >
                  <div className={classNames("absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br opacity-10 rounded-full blur-2xl", stat.color)} />
                  <div className="relative z-10 flex items-start justify-between">
                    <div className={classNames("p-3 rounded-2xl bg-gradient-to-br shadow-lg", stat.color)}>
                      <stat.icon className="h-6 w-6 text-white" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="relative z-10 mt-4">
                    <dt className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-loose">{stat.name}</dt>
                    <dd className="text-2xl font-black text-gray-900 dark:text-white mt-0.5">{stat.value}</dd>
                  </div>
                </Link>
              </motion.div>
            ))}
      </div>

      {/* ── Statistics Charts Section ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={item} className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm">
          <h3 className="text-xl font-black text-gray-900 dark:text-white mb-8">Effectifs par Classe</h3>
          <div className="h-[300px] w-full">
            {isLoading ? (
              <div className="h-full w-full bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f3f4f6' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm">
          <h3 className="text-xl font-black text-gray-900 dark:text-white mb-8 text-center">Répartition par Genre</h3>
          <div className="h-[300px] w-full">
            {isLoading ? (
              <div className="h-full w-full bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderData}
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {genderData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={GENDER_COLORS[index % GENDER_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Quick Actions + Recent Data ── */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-gray-900 dark:text-white">Actions de Gestion</h3>
            <div className="h-[1px] flex-1 bg-gray-200 dark:bg-gray-800 mx-6 hidden sm:block" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickActions.map((action) => (
              <motion.div variants={item} key={action.name}>
                <Link
                  to={action.href}
                  className="flex items-center p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-500 group transition-all shadow-sm hover:shadow-md"
                >
                  <div className={classNames("p-4 rounded-xl text-white mr-4 shadow-lg group-hover:scale-110 transition-transform", action.color)}>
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

          {/* Recent Students */}
          <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-gray-900 dark:text-white">Nouveaux Élèves</h3>
              <Link to="/students" className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest hover:underline">
                Voir tout
              </Link>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : recentStudents.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">Aucun élève récent</p>
            ) : (
              <div className="space-y-4">
                {recentStudents.map((s) => (
                  <div key={s.id} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {s.user?.first_name?.[0]}{s.user?.last_name?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                        {s.user?.full_name ?? `${s.user?.first_name} ${s.user?.last_name}`}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{s.student_number}</p>
                    </div>
                    <Link to={`/students/${s.id}`} className="text-xs text-blue-500 hover:text-blue-700 font-semibold">
                      Voir →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-8">
          {/* Financial Summary */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-black rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-20">
              <CalendarIcon className="w-24 h-24 rotate-12" />
            </div>
            <h3 className="text-xl font-black mb-6 relative z-10">Résumé Financier</h3>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-8 bg-white/10 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-4 relative z-10">
                {[
                  { label: 'Total Facturé',    value: dashData?.data?.financials?.total_invoiced ?? 0 },
                  { label: 'Total Perçu',      value: dashData?.data?.financials?.total_paid ?? 0 },
                  { label: 'Restant à Payer',  value: dashData?.data?.financials?.pending_amount ?? 0 },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span className="text-xs font-bold opacity-70 uppercase tracking-tighter">{row.label}</span>
                    <span className="text-sm font-black">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD' }).format(row.value)}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <Link
              to="/payments"
              className="w-full mt-8 py-3 bg-white/10 hover:bg-white/20 rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center"
            >
              Voir les paiements
            </Link>
          </div>

          {/* Recent Payments */}
          <div className="bg-blue-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
            <h3 className="text-lg font-black mb-4 flex items-center">
              Paiements Récents
              <span className="ml-2 w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            </h3>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-8 bg-white/10 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : recentPayments.length === 0 ? (
              <p className="text-sm opacity-70 text-center py-4">Aucun paiement récent</p>
            ) : (
              <div className="space-y-3 relative z-10">
                {recentPayments.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center justify-between">
                    <span className="text-xs font-bold opacity-80 truncate max-w-[140px]">
                      {p.student?.user?.full_name ?? 'Élève'}
                    </span>
                    <span className="text-sm font-black">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD' }).format(p.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;