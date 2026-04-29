import React, { useState, useMemo, useCallback } from 'react';
import { PageHeader, Card, Button, Badge } from '../../components/ui';
import { 
  PlusIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  UserGroupIcon,
  UserIcon,
  BookOpenIcon,
  PencilIcon,
  EyeIcon,
  ClockIcon,
  ViewColumnsIcon,
  ListBulletIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

// ─── Données de démo ──────────────────────────────────────────────────────────
const DEMO_CLASSES = [
  { id: 1, name: '6ème A', level: '6ème', teacher: 'M. Dupont', students: 28, room: 'B101', schedule: 'Lun/Mer/Ven', status: 'active', subject: 'Mathématiques', color: '#4F46E5' },
  { id: 2, name: '6ème B', level: '6ème', teacher: 'Mme Martin', students: 30, room: 'B102', schedule: 'Mar/Jeu', status: 'active', subject: 'Français', color: '#0891B2' },
  { id: 3, name: '5ème A', level: '5ème', teacher: 'M. Bernard', students: 25, room: 'C201', schedule: 'Lun/Mer', status: 'active', subject: 'Histoire-Géo', color: '#059669' },
  { id: 4, name: '5ème B', level: '5ème', teacher: 'Mme Petit', students: 27, room: 'C202', schedule: 'Mar/Ven', status: 'inactive', subject: 'Sciences', color: '#D97706' },
  { id: 5, name: '4ème A', level: '4ème', teacher: 'M. Robert', students: 29, room: 'D301', schedule: 'Lun/Jeu', status: 'active', subject: 'Anglais', color: '#7C3AED' },
  { id: 6, name: '3ème A', level: '3ème', teacher: 'Mme Leroy', students: 24, room: 'D401', schedule: 'Mer/Ven', status: 'active', subject: 'Physique', color: '#DB2777' },
];

const getStatusBadge = (status) => {
  switch (status) {
    case 'active':
      return <Badge variant="success">Active</Badge>;
    case 'inactive':
      return <Badge variant="warning">Inactive</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

const Avatar = ({ name, color }) => {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div 
      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
      style={{ backgroundColor: `${color}20`, color: color, border: `1.5px solid ${color}40` }}
    >
      {initials}
    </div>
  );
};

const StatCard = ({ label, value, Icon, colorClass, bgClass }) => (
  <Card padding="p-5" className="hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
    <div className="flex justify-between items-center">
      <div>
        <div className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">{label}</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white leading-none">{value}</div>
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgClass}`}>
        <Icon className={`w-6 h-6 ${colorClass}`} />
      </div>
    </div>
  </Card>
);

export default function ClassesList({ onCreateClass, onViewClass, onEditClass }) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [sortBy, setSortBy] = useState('name');

  const levels = useMemo(() => ['all', ...new Set(DEMO_CLASSES.map(c => c.level))], []);

  const filtered = useMemo(() => {
    return DEMO_CLASSES
      .filter(c => {
        const q = search.toLowerCase();
        const matchSearch = !q || c.name.toLowerCase().includes(q) || c.teacher.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q);
        const matchLevel = levelFilter === 'all' || c.level === levelFilter;
        const matchStatus = statusFilter === 'all' || c.status === statusFilter;
        return matchSearch && matchLevel && matchStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'students') return b.students - a.students;
        if (sortBy === 'teacher') return a.teacher.localeCompare(b.teacher);
        return 0;
      });
  }, [search, levelFilter, statusFilter, sortBy]);

  const stats = useMemo(() => ({
    total: DEMO_CLASSES.length,
    active: DEMO_CLASSES.filter(c => c.status === 'active').length,
    students: DEMO_CLASSES.reduce((sum, c) => sum + c.students, 0),
    teachers: new Set(DEMO_CLASSES.map(c => c.teacher)).size,
  }), []);

  const handleView = useCallback((id) => onViewClass?.(id), [onViewClass]);
  const handleEdit = useCallback((id) => onEditClass?.(id), [onEditClass]);

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader 
          title="Gestion des Classes" 
          subtitle="Gérez et suivez toutes vos classes académiques"
        />
        <Button variant="primary" onClick={onCreateClass}>
          <PlusIcon className="w-5 h-5 mr-2" />
          Nouvelle Classe
        </Button>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total classes" value={stats.total} Icon={AcademicCapIcon} colorClass="text-indigo-600 dark:text-indigo-400" bgClass="bg-indigo-100 dark:bg-indigo-900/40" />
        <StatCard label="Classes actives" value={stats.active} Icon={BookOpenIcon} colorClass="text-green-600 dark:text-green-400" bgClass="bg-green-100 dark:bg-green-900/40" />
        <StatCard label="Élèves inscrits" value={stats.students} Icon={UserGroupIcon} colorClass="text-cyan-600 dark:text-cyan-400" bgClass="bg-cyan-100 dark:bg-cyan-900/40" />
        <StatCard label="Enseignants" value={stats.teachers} Icon={UserIcon} colorClass="text-amber-600 dark:text-amber-400" bgClass="bg-amber-100 dark:bg-amber-900/40" />
      </div>

      {/* ── Barre de filtres ── */}
      <Card padding="p-5" className="shadow-sm border-gray-100 dark:border-gray-800">
        <div className="flex flex-col lg:flex-row gap-4 mb-5">
          {/* Recherche principale */}
          <div className="flex-1 relative group">
            <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              placeholder="Rechercher une classe, un professeur ou une matière..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white transition-all outline-none"
            />
          </div>

          {/* Sélecteurs de filtres rapides */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl px-2 py-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 px-2 border-r border-gray-200 dark:border-gray-700 mr-1">Vue</span>
              <button 
                onClick={() => setViewMode('grid')} 
                className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                title="Vue en grille"
              >
                <ViewColumnsIcon className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setViewMode('list')} 
                className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                title="Vue en liste"
              >
                <ListBulletIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <select
              value={levelFilter}
              onChange={e => setLevelFilter(e.target.value)}
              className="pl-3 pr-8 py-2 bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white outline-none appearance-none cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1.25rem' }}
            >
              {levels.map(l => <option key={l} value={l}>{l === 'all' ? 'Tous les niveaux' : l}</option>)}
            </select>
            
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="pl-3 pr-8 py-2 bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white outline-none appearance-none cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1.25rem' }}
            >
              <option value="all">Tous les statuts</option>
              <option value="active">Actives</option>
              <option value="inactive">Inactives</option>
            </select>
            
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="pl-3 pr-8 py-2 bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white outline-none appearance-none cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1.25rem' }}
            >
              <option value="name">Trier par nom</option>
              <option value="students">Trier par effectif</option>
              <option value="teacher">Trier par prof</option>
            </select>
          </div>

          <div className="text-xs font-medium text-gray-400 bg-gray-50 dark:bg-gray-900/50 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700">
            {filtered.length} classe{filtered.length !== 1 ? 's' : ''} trouvée{filtered.length !== 1 ? 's' : ''}
          </div>
        </div>
      </Card>


      {/* ── Résultats ── */}
      {filtered.length === 0 ? (
        <Card padding="py-16 px-6" className="text-center">
          <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
            <MagnifyingGlassIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Aucune classe trouvée</h3>
          <p className="text-gray-500 dark:text-gray-400">Essayez de modifier vos filtres de recherche</p>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map(cls => <ClassCard key={cls.id} cls={cls} onView={handleView} onEdit={handleEdit} />)}
        </div>
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filtered.map((cls) => <ClassRow key={cls.id} cls={cls} onView={handleView} onEdit={handleEdit} />)}
          </div>
        </Card>
      )}
    </div>
  );
}

// ─── Carte de classe (Vue Grille) ─────────────────────────────────────────────
const ClassCard = ({ cls, onView, onEdit }) => {
  const occupancy = Math.round((cls.students / 32) * 100);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all group">
      {/* Bande colorée */}
      <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${cls.color}, ${cls.color}80)` }} />
      
      <div className="p-6">
        {/* Header carte */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold flex-shrink-0"
              style={{ backgroundColor: `${cls.color}15`, color: cls.color, border: `1.5px solid ${cls.color}30` }}
            >
              {cls.name.replace('ème', '').replace(' ', '')}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-0.5">{cls.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{cls.subject}</p>
            </div>
          </div>
          {getStatusBadge(cls.status)}
        </div>

        {/* Infos */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          <InfoItem Icon={UserIcon} label="Enseignant" value={cls.teacher} />
          <InfoItem Icon={MapPinIcon} label="Salle" value={cls.room} />
          <InfoItem Icon={ClockIcon} label="Jours" value={cls.schedule} />
          <InfoItem Icon={UserGroupIcon} label="Élèves" value={`${cls.students} élèves`} />
        </div>

        {/* Barre d'occupation */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 tracking-wider">OCCUPATION</span>
            <span className="text-xs font-bold" style={{ color: cls.color }}>{occupancy}%</span>
          </div>
          <div className="h-2 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500" 
              style={{ width: `${occupancy}%`, background: `linear-gradient(90deg, ${cls.color}, ${cls.color}90)` }} 
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            variant="secondary" 
            className="flex-1 justify-center"
            onClick={() => onView(cls.id)}
            style={{ color: cls.color, backgroundColor: `${cls.color}10`, borderColor: `${cls.color}30` }}
          >
            <EyeIcon className="w-4 h-4 mr-2" />
            Voir
          </Button>
          <Button 
            variant="secondary" 
            className="px-3"
            onClick={() => onEdit(cls.id)}
          >
            <PencilIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ Icon, label, value }) => (
  <div>
    <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">{label}</div>
    <div className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
      <Icon className="w-4 h-4 text-gray-400 dark:text-gray-500" /> 
      <span className="truncate">{value}</span>
    </div>
  </div>
);

// ─── Ligne de classe (Vue Liste) ──────────────────────────────────────────────
const ClassRow = ({ cls, onView, onEdit }) => {
  return (
    <div className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-default group">
      <div 
        className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0"
        style={{ backgroundColor: `${cls.color}15`, color: cls.color }}
      >
        {cls.name.replace('ème', '').replace(' ', '')}
      </div>
      
      <div className="flex-1 min-w-[120px]">
        <div className="font-bold text-gray-900 dark:text-white text-sm">{cls.name}</div>
        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">{cls.subject}</div>
      </div>
      
      <div className="flex-1 min-w-[140px] flex items-center gap-3">
        <Avatar name={cls.teacher} color={cls.color} />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">{cls.teacher}</span>
      </div>
      
      <div className="w-20 text-center flex-shrink-0">
        <span className="font-bold text-gray-900 dark:text-white text-sm">{cls.students}</span>
        <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">élèves</span>
      </div>
      
      <div className="w-24 flex-shrink-0 flex justify-center">
        {getStatusBadge(cls.status)}
      </div>
      
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <Button variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => onView(cls.id)}>
          <EyeIcon className="w-4 h-4 mr-1" />
          Voir
        </Button>
        <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => onEdit(cls.id)}>
          <PencilIcon className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};