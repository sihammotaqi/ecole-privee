import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  CurrencyDollarIcon,
  DocumentTextIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  BanknotesIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { classNames } from '../../utils/classNames';

// ─── Animation Variants ──────────────────────────────────────────────────────
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = { hidden: { y: 24, opacity: 0 }, show: { y: 0, opacity: 1 } };

// ─── Sub-components ──────────────────────────────────────────────────────────

/** KPI stat card with gradient accent line */
const StatCard = ({ stat }) => (
  <motion.div variants={item}>
    <div className="relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm hover:shadow-md transition-all overflow-hidden group">
      {/* accent bar */}
      <div className={classNames('absolute top-0 left-0 right-0 h-1 rounded-t-2xl', stat.accent)} />
      <div className="flex items-center justify-between mb-4">
        <div className={classNames('p-2.5 rounded-xl', stat.iconBg)}>
          <stat.icon className={classNames('h-5 w-5', stat.iconColor)} />
        </div>
        <span className={classNames(
          'text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1',
          stat.trend === 'up'
            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
            : stat.trend === 'down'
            ? 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
            : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
        )}>
          {stat.trend === 'up' ? <ArrowTrendingUpIcon className="h-3 w-3" /> : stat.trend === 'down' ? <ArrowTrendingDownIcon className="h-3 w-3" /> : null}
          {stat.change}
        </span>
      </div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{stat.name}</p>
      <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{stat.value}</p>
    </div>
  </motion.div>
);

/** Payment row in the recent transactions table */
const PaymentRow = ({ payment }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-800 last:border-0">
    <div className="flex items-center gap-3">
      <div className={classNames(
        'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-black',
        payment.type === 'received' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      )}>
        {payment.student.charAt(0)}
      </div>
      <div>
        <p className="text-sm font-bold text-gray-900 dark:text-white">{payment.student}</p>
        <p className="text-xs text-gray-400">{payment.description} · {payment.date}</p>
      </div>
    </div>
    <div className="text-right">
      <p className={classNames('text-sm font-black', payment.type === 'received' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400')}>
        {payment.type === 'received' ? '+' : '-'}{payment.amount}
      </p>
      <span className={classNames(
        'text-[10px] font-bold px-1.5 py-0.5 rounded-md',
        payment.status === 'Payé' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
        payment.status === 'En attente' ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' :
        'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
      )}>
        {payment.status}
      </span>
    </div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const AccountantDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');

  const stats = [
    {
      name: 'Revenus du Mois',
      value: '€52,340',
      change: '+8.4%',
      trend: 'up',
      icon: BanknotesIcon,
      accent: 'bg-gradient-to-r from-emerald-400 to-teal-500',
      iconBg: 'bg-emerald-100 dark:bg-emerald-900/30',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      name: 'Paiements en Attente',
      value: '€8,920',
      change: '-3.1%',
      trend: 'down',
      icon: ClockIcon,
      accent: 'bg-gradient-to-r from-amber-400 to-orange-500',
      iconBg: 'bg-amber-100 dark:bg-amber-900/30',
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
    {
      name: 'Factures Émises',
      value: '138',
      change: '+12',
      trend: 'up',
      icon: DocumentTextIcon,
      accent: 'bg-gradient-to-r from-blue-400 to-indigo-500',
      iconBg: 'bg-blue-100 dark:bg-blue-900/30',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      name: 'Taux de Recouvrement',
      value: '94.2%',
      change: '+1.3%',
      trend: 'up',
      icon: ChartBarIcon,
      accent: 'bg-gradient-to-r from-violet-400 to-purple-500',
      iconBg: 'bg-violet-100 dark:bg-violet-900/30',
      iconColor: 'text-violet-600 dark:text-violet-400',
    },
  ];

  const recentPayments = [
    { id: 1, student: 'Marie Dupont', description: 'Frais de scolarité T2', amount: '€1,200', date: '24 Jan', status: 'Payé', type: 'received' },
    { id: 2, student: 'Karim Benali', description: 'Frais de scolarité T2', amount: '€1,200', date: '23 Jan', status: 'En attente', type: 'pending' },
    { id: 3, student: 'Sophie Laurent', description: 'Cantine + Transport', amount: '€380', date: '22 Jan', status: 'Payé', type: 'received' },
    { id: 4, student: 'Lucas Martin', description: 'Frais de scolarité T2', amount: '€1,200', date: '21 Jan', status: 'En retard', type: 'pending' },
    { id: 5, student: 'Emma Petit', description: 'Activités parascolaires', amount: '€150', date: '20 Jan', status: 'Payé', type: 'received' },
  ];

  const pendingInvoices = [
    { id: 1, ref: 'FAC-2024-0138', family: 'Famille Benali', amount: '€1,200', dueDate: '31 Jan 2024', daysOverdue: 0 },
    { id: 2, ref: 'FAC-2024-0127', family: 'Famille Martin', amount: '€1,580', dueDate: '15 Jan 2024', daysOverdue: 9 },
    { id: 3, ref: 'FAC-2024-0119', family: 'Famille Rousseau', amount: '€960', dueDate: '10 Jan 2024', daysOverdue: 14 },
  ];

  const quickActions = [
    { name: 'Nouvelle Facture', icon: DocumentTextIcon, href: '/invoices/create', color: 'bg-blue-600 hover:bg-blue-700' },
    { name: 'Enregistrer un Paiement', icon: CurrencyDollarIcon, href: '/payments/create', color: 'bg-emerald-600 hover:bg-emerald-700' },
    { name: 'Rapport Financier', icon: ChartBarIcon, href: '/reports', color: 'bg-violet-600 hover:bg-violet-700' },
    { name: 'Relances Impayés', icon: ExclamationCircleIcon, href: '/overdue', color: 'bg-amber-600 hover:bg-amber-700' },
  ];

  const monthlyData = [
    { month: 'Sep', amount: 42000, collected: 40000 },
    { month: 'Oct', amount: 45000, collected: 43500 },
    { month: 'Nov', amount: 48000, collected: 46000 },
    { month: 'Déc', amount: 38000, collected: 35000 },
    { month: 'Jan', amount: 52340, collected: 49000 },
  ];

  const maxAmount = Math.max(...monthlyData.map(d => d.amount));

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* Header */}
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Gestion Financière</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Bonjour, {user?.first_name || 'Comptable'} · Exercice 2023–2024
          </p>
        </div>
        <Link
          to="/invoices/create"
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
        >
          <DocumentTextIcon className="h-4 w-4" />
          Nouvelle Facture
        </Link>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => <StatCard key={stat.name} stat={stat} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <motion.div variants={item} className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Revenus Mensuels</h3>
            <span className="text-xs text-gray-400 font-medium">Jan. comparaison</span>
          </div>

          {/* Bar chart */}
          <div className="flex items-end gap-3 h-40">
            {monthlyData.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end gap-1 h-32">
                  {/* expected bar */}
                  <div
                    className="flex-1 bg-blue-100 dark:bg-blue-900/30 rounded-t-lg transition-all"
                    style={{ height: `${(d.amount / maxAmount) * 100}%` }}
                  />
                  {/* collected bar */}
                  <div
                    className="flex-1 bg-blue-600 rounded-t-lg transition-all"
                    style={{ height: `${(d.collected / maxAmount) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">{d.month}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-blue-100 dark:bg-blue-900/30" />
              <span className="text-xs text-gray-400 font-medium">Facturé</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-blue-600" />
              <span className="text-xs text-gray-400 font-medium">Encaissé</span>
            </div>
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
                'flex items-center gap-3 w-full px-4 py-3 rounded-xl text-white text-sm font-bold transition-all shadow-sm hover:shadow-md',
                action.color
              )}
            >
              <action.icon className="h-5 w-5 flex-shrink-0" />
              {action.name}
            </Link>
          ))}

          {/* Collection rate donut snapshot */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-5 text-white mt-2 shadow-lg shadow-emerald-500/20">
            <p className="text-xs font-bold opacity-70 uppercase tracking-widest mb-1">Taux de Recouvrement</p>
            <p className="text-3xl font-black">94.2%</p>
            <div className="w-full h-2 bg-white/20 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-white rounded-full w-[94.2%]" />
            </div>
            <p className="text-[10px] opacity-60 mt-2 font-medium uppercase tracking-wider">Objectif : 95% · Presque atteint</p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Payments */}
        <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Transactions Récentes</h3>
            <div className="flex gap-1">
              {['all', 'paid', 'pending'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={classNames(
                    'px-2.5 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all',
                    activeTab === tab
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  )}
                >
                  {tab === 'all' ? 'Tout' : tab === 'paid' ? 'Payé' : 'Attente'}
                </button>
              ))}
            </div>
          </div>
          <div>
            {recentPayments
              .filter(p => activeTab === 'all' || (activeTab === 'paid' ? p.status === 'Payé' : p.status !== 'Payé'))
              .map((payment) => <PaymentRow key={payment.id} payment={payment} />)}
          </div>
          <Link to="/payments" className="block mt-4 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
            Voir tous les paiements →
          </Link>
        </motion.div>

        {/* Pending Invoices */}
        <motion.div variants={item} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-black text-gray-900 dark:text-white">Factures Impayées</h3>
            <span className="px-2 py-0.5 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-black rounded-lg">
              {pendingInvoices.length} en attente
            </span>
          </div>
          <div className="space-y-3">
            {pendingInvoices.map((inv) => (
              <div key={inv.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{inv.family}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{inv.ref} · Échéance : {inv.dueDate}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-gray-900 dark:text-white">{inv.amount}</p>
                    {inv.daysOverdue > 0 ? (
                      <span className="text-[10px] font-bold text-red-600 dark:text-red-400">
                        {inv.daysOverdue}j de retard
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">À venir</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Link to="/invoices" className="block mt-4 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
            Gérer toutes les factures →
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default AccountantDashboard;