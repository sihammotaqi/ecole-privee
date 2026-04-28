import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  HomeIcon,
  UserGroupIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
  TruckIcon,
  DocumentTextIcon,
  BellIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  SunIcon,
  MoonIcon,
  ChartBarIcon,
  CalendarIcon,
  BookOpenIcon,
  UserCircleIcon,
  BuildingOfficeIcon,
} from '@heroicons/react/24/outline';
import { classNames } from '../../utils/classNames';

const Layout = () => {
  const { user, logout, hasPermission } = useAuth();
  const { isDark, toggleTheme, sidebarCollapsed, toggleSidebar } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  // Navigation items based on user role and permissions
  const navigationItems = [
    {
      name: 'Tableau de bord',
      href: '/dashboard',
      icon: HomeIcon,
      current: location.pathname === '/dashboard',
      show: true,
    },
    {
      name: 'Élèves',
      href: '/students',
      icon: UserGroupIcon,
      current: location.pathname.startsWith('/students'),
      show: hasPermission('students.view'),
    },
    {
      name: 'Enseignants',
      href: '/teachers',
      icon: AcademicCapIcon,
      current: location.pathname.startsWith('/teachers'),
      show: hasPermission('teachers.view'),
    },
    {
      name: 'Classes',
      href: '/classes',
      icon: BuildingOfficeIcon,
      current: location.pathname.startsWith('/classes'),
      show: hasPermission('classes.view'),
    },
    {
      name: 'Matières',
      href: '/subjects',
      icon: BookOpenIcon,
      current: location.pathname.startsWith('/subjects'),
      show: hasPermission('subjects.view'),
    },
    {
      name: 'Notes',
      href: '/grades',
      icon: ChartBarIcon,
      current: location.pathname.startsWith('/grades'),
      show: hasPermission('grades.view'),
    },
    {
      name: 'Emploi du temps',
      href: '/schedule',
      icon: CalendarIcon,
      current: location.pathname.startsWith('/schedule'),
      show: hasPermission('schedules.view'),
    },
    {
      name: 'Finances',
      href: '/payments',
      icon: CurrencyDollarIcon,
      current: location.pathname.startsWith('/payments') || location.pathname.startsWith('/invoices'),
      show: hasPermission('payments.view') || hasPermission('invoices.view'),
      subItems: [
        { name: 'Paiements', href: '/payments', show: hasPermission('payments.view') },
        { name: 'Factures', href: '/invoices', show: hasPermission('invoices.view') },
      ],
    },
    {
      name: 'Transport',
      href: '/transport',
      icon: TruckIcon,
      current: location.pathname.startsWith('/transport'),
      show: hasPermission('transport.view'),
    },
    {
      name: 'Rapports',
      href: '/reports',
      icon: DocumentTextIcon,
      current: location.pathname.startsWith('/reports'),
      show: hasPermission('reports.view'),
    },
  ];

  // Filter navigation items based on permissions
  const filteredNavigation = navigationItems.filter(item => item.show);

  const handleLogout = async () => {
    await logout();
    navigate('/auth/login');
  };

  const getRoleDisplayName = (role) => {
    const roleNames = {
      admin: 'Administrateur',
      director: 'Directeur',
      teacher: 'Enseignant',
      student: 'Élève',
      parent: 'Parent',
      accountant: 'Comptable',
    };
    return roleNames[role] || role;
  };

  return (
    <div className={classNames('min-h-screen bg-slate-50 dark:bg-gray-950 transition-colors duration-300', isDark ? 'dark' : '')}>
      {/* Mobile sidebar backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm" />
        </div>
      )}

      {/* Sidebar */}
      <div
        className={classNames(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-900 shadow-xl lg:shadow-none border-r border-gray-200/50 dark:border-gray-800/50 transform transition-all duration-300 ease-in-out lg:translate-x-0',
          sidebarCollapsed ? '-translate-x-full lg:w-20' : 'translate-x-0',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className={classNames(
            "flex items-center h-20 border-b border-gray-100 dark:border-gray-800 transition-all duration-300",
            sidebarCollapsed ? "justify-center px-0" : "px-6"
          )}>
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center justify-center">
                <img
                  src={isDark ? "/Scholaria-dark.png" : "/Scholaria.png"}
                  alt="Scholaria Logo"
                  className="w-9 h-9 object-contain drop-shadow-md transform transition-transform duration-300 hover:scale-110 rounded-lg"
                />
              </div>
              {!sidebarCollapsed && (
                <div className="ml-3 transition-opacity duration-300 whitespace-nowrap animate-fade-in">
                  <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 font-poppins tracking-tight">
                    Scholaria
                  </h1>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto custom-scrollbar">
            {filteredNavigation.map((item) => (
              <div key={item.name}>
                <Link
                  to={item.href}
                  className={classNames(
                    item.current
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200 shadow-sm shadow-blue-500/5'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/50 dark:hover:text-white',
                    'group flex items-center p-2.5 text-sm font-semibold rounded-xl transition-all duration-200 relative overflow-hidden',
                    sidebarCollapsed ? 'justify-center' : ''
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon
                    className={classNames(
                      item.current ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 group-hover:text-gray-600 dark:text-gray-500 dark:group-hover:text-gray-300',
                      'flex-shrink-0 h-5 w-5 transition-transform duration-200 group-hover:scale-110',
                      sidebarCollapsed ? '' : 'mr-3'
                    )}
                    aria-hidden="true"
                  />
                  {!sidebarCollapsed && <span className="truncate">{item.name}</span>}

                  {item.current && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-blue-600 rounded-r-full"
                    />
                  )}
                </Link>

                {/* Sub-items */}
                {item.subItems && item.current && !sidebarCollapsed && (
                  <div className="ml-10 mt-1.5 space-y-1 border-l-2 border-gray-100 dark:border-gray-800 pl-4">
                    {item.subItems.map((subItem) => (
                      <Link
                        key={subItem.name}
                        to={subItem.href}
                        className={classNames(
                          location.pathname === subItem.href
                            ? 'text-blue-600 font-bold'
                            : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white',
                          'block py-1.5 text-sm transition-colors'
                        )}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Sidebar footer */}
          <div className="p-4 border-t border-gray-100 dark:border-gray-800">
            <div className="space-y-1">
              <Link
                to="/settings"
                className="flex items-center px-4 py-3 text-sm font-medium text-gray-500 rounded-xl hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/50 transition-all group"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Cog6ToothIcon className="mr-3 h-5 w-5 group-hover:rotate-45 transition-transform duration-300" />
                {!sidebarCollapsed && <span>Paramètres</span>}
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center px-4 py-3 text-sm font-medium text-rose-500 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all group"
              >
                <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                {!sidebarCollapsed && <span>Déconnexion</span>}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className={classNames(
        'flex flex-col min-h-screen transition-all duration-300',
        sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
      )}>
        {/* Top Header - Glassmorphism */}
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50">
          <div className="flex items-center justify-between h-20 px-6 sm:px-8">
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleSidebar}
                className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-500 hover:text-blue-600 transition-all lg:flex hidden"
              >
                <Bars3Icon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-500"
              >
                <Bars3Icon className="w-5 h-5" />
              </button>

              <div className="hidden sm:block">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                  Tableau de bord
                </h2>
                <p className="text-xs text-gray-400 font-medium">Bon retour, {user?.first_name} </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {/* Quick Search or Stats could go here */}

              <div className="flex items-center bg-gray-50 dark:bg-gray-800 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-700/50">
                <button
                  onClick={toggleTheme}
                  className="p-2 text-gray-500 hover:bg-white dark:hover:bg-gray-700 hover:text-blue-600 rounded-xl transition-all hover:shadow-sm"
                >
                  {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                </button>

                <button className="p-2 text-gray-500 hover:bg-white dark:hover:bg-gray-700 hover:text-blue-600 rounded-xl transition-all relative group">
                  <BellIcon className="w-5 h-5" />
                  <span className="absolute top-2 right-2.5 w-2 h-2 bg-blue-500 rounded-full border-2 border-white dark:border-gray-700 group-hover:animate-ping" />
                </button>
              </div>

              <div className="h-8 w-[1px] bg-gray-200 dark:bg-gray-800 mx-2 hidden sm:block" />

              {/* Profile area */}
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center space-x-3 p-1.5 pl-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all relative"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">
                    {user?.first_name}
                  </p>
                  <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-1 uppercase tracking-tighter">
                    {getRoleDisplayName(user?.role?.name)}
                  </p>
                </div>
                <div className="relative">
                  <img
                    className="w-10 h-10 rounded-xl object-cover shadow-sm ring-2 ring-white dark:ring-gray-900"
                    src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.first_name}+${user?.last_name}&color=7F9CF5&background=EBF4FF`}
                    alt=""
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-950 rounded-full" />
                </div>

                {profileMenuOpen && (
                  <div className="absolute right-0 top-full mt-4 w-64 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 p-2 overflow-hidden animate-in fade-in zoom-in duration-200">
                    <div className="px-4 py-3 border-b border-gray-50 dark:border-gray-800">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-loose">Compte</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{user?.email}</p>
                    </div>
                    <div className="py-2">
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2.5 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-all"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <UserCircleIcon className="w-5 h-5 mr-3 text-gray-400" />
                        Mon Profil
                      </Link>
                      <Link
                        to="/settings"
                        className="flex items-center px-4 py-2.5 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-all"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <Cog6ToothIcon className="w-5 h-5 mr-3 text-gray-400" />
                        Paramètres
                      </Link>
                    </div>
                    <div className="border-t border-gray-50 dark:border-gray-800 pt-2">
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2.5 text-sm font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                      >
                        <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3" />
                        Déconnexion
                      </button>
                    </div>
                  </div>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-screen-2xl mx-auto w-full overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
