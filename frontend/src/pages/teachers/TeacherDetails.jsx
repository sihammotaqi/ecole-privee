import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Badge, Button } from '../../components/ui';
import { 
  ArrowLeftIcon, 
  PencilIcon,
  UserIcon,
  CalendarIcon,
  AcademicCapIcon,
  UserGroupIcon,
  ChartBarIcon,
  BookOpenIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const MOCK_TEACHERS = {
  1: {
    id: 1, firstName: 'Sophie', lastName: 'Martin', email: 'sophie.martin@school.fr',
    subject: 'Mathématiques', status: 'active', phone: '06 12 34 56 78',
    hireDate: '2018-09-01', avatar: 'SM', gender: 'Femme', address: '12 rue des Lilas, 75001 Paris',
    bio: 'Enseignante passionnée avec 10 ans d\'expérience en lycée et collège. Spécialisée en algèbre et géométrie.',
    classes: ['3ème A', '2nde B', 'Terminale S'],
    schedule: [
      { day: 'Lundi', time: '08h00 - 10h00', class: '3ème A', room: 'Salle 12' },
      { day: 'Mardi', time: '10h00 - 12h00', class: '2nde B', room: 'Salle 08' },
      { day: 'Mercredi', time: '14h00 - 16h00', class: 'Terminale S', room: 'Salle 21' },
      { day: 'Jeudi', time: '08h00 - 10h00', class: '3ème A', room: 'Salle 12' },
    ],
    stats: { studentsCount: 87, avgGrade: 13.4, coursesCount: 12 },
  },
};

const DAY_COLORS = { 
  Lundi: 'bg-blue-500', 
  Mardi: 'bg-purple-500', 
  Mercredi: 'bg-pink-500', 
  Jeudi: 'bg-orange-500', 
  Vendredi: 'bg-teal-500' 
};

export default function TeacherDetails() {
  const params = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('info');

  const teacher = MOCK_TEACHERS[params.id] || MOCK_TEACHERS[1];

  const go = (path) => navigate(path);

  return (
    <div className="max-w-6xl mx-auto">
      <button 
        onClick={() => go('/teachers')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors mb-6 font-medium text-sm"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Retour à la liste
      </button>

      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-blue-900 rounded-3xl p-8 sm:p-10 text-white flex flex-col sm:flex-row items-center sm:items-start gap-8 mb-8 relative overflow-hidden shadow-xl">
        {/* Decorative elements */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 right-32 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl"></div>

        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-4xl sm:text-5xl font-bold border-4 border-white/20 flex-shrink-0 relative z-10 shadow-lg">
          {teacher.avatar}
        </div>
        
        <div className="flex-1 text-center sm:text-left relative z-10">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{teacher.firstName} {teacher.lastName}</h1>
          <p className="text-indigo-200 text-lg mb-6 flex items-center justify-center sm:justify-start gap-2">
            <BookOpenIcon className="w-5 h-5" />
            {teacher.subject}
          </p>
          
          <div className="flex flex-wrap justify-center sm:justify-start gap-3">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md ${teacher.status === 'active' ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-white/10 text-white/80 border border-white/20'}`}>
              <span className={`w-1.5 h-1.5 rounded-full mr-2 ${teacher.status === 'active' ? 'bg-green-400' : 'bg-gray-400'}`}></span>
              {teacher.status === 'active' ? 'Actif' : 'Inactif'}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/90 backdrop-blur-md border border-white/20">
              <CalendarIcon className="w-3.5 h-3.5 mr-1.5" />
              Depuis {new Date(teacher.hireDate).getFullYear()}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/90 backdrop-blur-md border border-white/20">
              <UserGroupIcon className="w-3.5 h-3.5 mr-1.5" />
              {teacher.stats.studentsCount} élèves
            </span>
          </div>
        </div>
        
        <div className="relative z-10 w-full sm:w-auto flex justify-center sm:justify-end mt-4 sm:mt-0">
          <Button onClick={() => go(`/teachers/${teacher.id}/edit`)} className="bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-md transition-all shadow-sm">
            <PencilIcon className="w-4 h-4 mr-2" />
            Modifier
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card padding="p-6" className="text-center group hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
          <div className="w-10 h-10 mx-auto bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <UserGroupIcon className="w-5 h-5" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{teacher.stats.studentsCount}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">Élèves</div>
        </Card>
        <Card padding="p-6" className="text-center group hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors">
          <div className="w-10 h-10 mx-auto bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <ChartBarIcon className="w-5 h-5" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{teacher.stats.avgGrade}<span className="text-lg text-gray-400 font-semibold">/20</span></div>
          <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">Moyenne classe</div>
        </Card>
        <Card padding="p-6" className="text-center group hover:border-purple-200 dark:hover:border-purple-800 transition-colors">
          <div className="w-10 h-10 mx-auto bg-purple-50 dark:bg-purple-900/30 text-purple-500 dark:text-purple-400 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <ClockIcon className="w-5 h-5" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{teacher.stats.coursesCount}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">Cours / semaine</div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800 overflow-x-auto hide-scrollbar">
        {[
          { id: 'info', label: 'Informations', Icon: UserIcon },
          { id: 'schedule', label: 'Emploi du temps', Icon: CalendarIcon },
          { id: 'classes', label: 'Classes', Icon: AcademicCapIcon }
        ].map(tab => (
          <button 
            key={tab.id} 
            className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap
              ${activeTab === tab.id 
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400' 
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
              }`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.Icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'}`} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
        {activeTab === 'info' && (
          <>
            <Card padding="p-0" className="lg:col-span-1 overflow-hidden">
              <div className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-gray-400" />
                  Informations personnelles
                </h3>
              </div>
              <div className="p-5 flex flex-col gap-4">
                {[
                  ['Prénom', teacher.firstName],
                  ['Nom', teacher.lastName],
                  ['Genre', teacher.gender],
                  ['Email', teacher.email],
                  ['Téléphone', teacher.phone],
                  ['Adresse', teacher.address],
                ].map(([label, val]) => (
                  <div key={label} className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 border-b border-gray-50 dark:border-gray-800/50 pb-3 last:border-0 last:pb-0">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white sm:text-right">{val}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card padding="p-0" className="lg:col-span-2 overflow-hidden flex flex-col">
              <div className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <AcademicCapIcon className="w-5 h-5 text-gray-400" />
                  Informations professionnelles
                </h3>
              </div>
              <div className="p-5 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Matière</div>
                    <div className="font-semibold text-gray-900 dark:text-white">{teacher.subject}</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Date d'embauche</div>
                    <div className="font-semibold text-gray-900 dark:text-white">{new Date(teacher.hireDate).toLocaleDateString('fr-FR')}</div>
                  </div>
                </div>
                
                <div className="mt-2">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Biographie</h4>
                  <div className="bg-blue-50 dark:bg-blue-900/10 rounded-xl p-4 border border-blue-100 dark:border-blue-900/30">
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed m-0">{teacher.bio}</p>
                  </div>
                </div>
              </div>
            </Card>
          </>
        )}

        {activeTab === 'schedule' && (
          <Card padding="p-0" className="lg:col-span-3 overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-gray-400" />
                Emploi du temps
              </h3>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {teacher.schedule.map((s, i) => (
                  <div key={i} className="flex items-stretch bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    <div className={`w-24 ${DAY_COLORS[s.day] || 'bg-blue-500'} flex items-center justify-center flex-shrink-0 relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-black/10"></div>
                      <span className="text-white font-bold text-sm tracking-wider uppercase relative z-10">{s.day}</span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-center">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-gray-900 dark:text-white text-lg">{s.class}</span>
                        <Badge variant="gray">{s.room}</Badge>
                      </div>
                      <div className="flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 gap-1.5">
                        <ClockIcon className="w-4 h-4" />
                        {s.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'classes' && (
          <Card padding="p-0" className="lg:col-span-3 overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <UserGroupIcon className="w-5 h-5 text-gray-400" />
                Classes assignées
              </h3>
            </div>
            <div className="p-6">
              <div className="flex flex-wrap gap-3">
                {teacher.classes.map(c => (
                  <div key={c} className="flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 border border-blue-100 dark:border-blue-800/50 rounded-xl font-bold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors cursor-default">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    {c}
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}