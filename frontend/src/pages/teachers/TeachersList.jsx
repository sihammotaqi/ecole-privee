import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, Table, Th, Td, Badge, Button } from '../../components/ui';
import { 
  MagnifyingGlassIcon, 
  PlusIcon, 
  TrashIcon, 
  PencilIcon, 
  EyeIcon,
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

const MOCK_TEACHERS = [
  { id: 1, firstName: 'Sophie', lastName: 'Martin', email: 'sophie.martin@school.fr', subject: 'Mathématiques', status: 'active', phone: '06 12 34 56 78', hireDate: '2018-09-01', avatar: 'SM' },
  { id: 2, firstName: 'Julien', lastName: 'Bernard', email: 'julien.bernard@school.fr', subject: 'Physique-Chimie', status: 'active', phone: '06 23 45 67 89', hireDate: '2020-09-01', avatar: 'JB' },
  { id: 3, firstName: 'Amina', lastName: 'Kaci', email: 'amina.kaci@school.fr', subject: 'Français', status: 'inactive', phone: '06 34 56 78 90', hireDate: '2015-09-01', avatar: 'AK' },
  { id: 4, firstName: 'Thomas', lastName: 'Dupont', email: 'thomas.dupont@school.fr', subject: 'Histoire-Géo', status: 'active', phone: '06 45 67 89 01', hireDate: '2022-01-15', avatar: 'TD' },
  { id: 5, firstName: 'Clara', lastName: 'Rousseau', email: 'clara.rousseau@school.fr', subject: 'Anglais', status: 'active', phone: '06 56 78 90 12', hireDate: '2019-09-01', avatar: 'CR' },
  { id: 6, firstName: 'Marc', lastName: 'Leroy', email: 'marc.leroy@school.fr', subject: 'EPS', status: 'inactive', phone: '06 67 89 01 23', hireDate: '2016-09-01', avatar: 'ML' },
];

const SUBJECT_COLORS = {
  'Mathématiques': 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  'Physique-Chimie': 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400',
  'Français': 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-400',
  'Histoire-Géo': 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400',
  'Anglais': 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400',
  'EPS': 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
};

const PER_PAGE = 5;

export default function TeachersList() {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState(MOCK_TEACHERS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selected, setSelected] = useState(new Set());

  const filtered = useMemo(() => teachers.filter(t => {
    const matchSearch = `${t.firstName} ${t.lastName} ${t.email} ${t.subject}`
      .toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchSearch && matchStatus;
  }), [teachers, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const toggleSelect = (id) =>
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const handleDelete = useCallback(() => {
    setTeachers(prev => prev.filter(t => t.id !== deleteTarget.id));
    setDeleteTarget(null);
  }, [deleteTarget]);

  const handleBulkDelete = useCallback(() => {
    if (!window.confirm(`Supprimer ${selected.size} enseignant(s) sélectionné(s) ?`)) return;
    setTeachers(prev => prev.filter(t => !selected.has(t.id)));
    setSelected(new Set());
  }, [selected]);

  const avatarColor = (name) => {
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500', 'bg-teal-500', 'bg-green-500'];
    let hash = 0;
    for (let c of name) hash = (hash * 31 + c.charCodeAt(0)) % colors.length;
    return colors[hash];
  };

  const activeCount = teachers.filter(t => t.status === 'active').length;

  return (
    <div>
      <PageHeader 
        title="Gestion des Enseignants" 
        subtitle={`${teachers.length} enseignants enregistrés`}
        action={
          <Button onClick={() => navigate('/teachers/create')}>
            <PlusIcon className="w-4 h-4 mr-2" />
            Ajouter un enseignant
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card padding="p-4" className="hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">Total</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white leading-none">{teachers.length}</div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <UserGroupIcon className="w-6 h-6" />
            </div>
          </div>
        </Card>
        <Card padding="p-4" className="hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">Actifs</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white leading-none">{activeCount}</div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6" />
            </div>
          </div>
        </Card>
        <Card padding="p-4" className="hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">Inactifs</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white leading-none">{teachers.length - activeCount}</div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 flex items-center justify-center">
              <XCircleIcon className="w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            placeholder="Rechercher un enseignant..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white transition-all shadow-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2.5 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer dark:text-white shadow-sm appearance-none"
        >
          <option value="all">Tous les statuts</option>
          <option value="active">Actif</option>
          <option value="inactive">Inactif</option>
        </select>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 rounded-xl px-4 py-2.5 mb-4 text-sm font-medium text-blue-700 dark:text-blue-300">
          <span>{selected.size} sélectionné{selected.size > 1 ? 's' : ''}</span>
          <button onClick={handleBulkDelete} className="ml-auto flex items-center gap-1 text-rose-500 hover:text-rose-700 dark:text-rose-400">
            <TrashIcon className="w-4 h-4" /> Supprimer
          </button>
          <button onClick={() => setSelected(new Set())} className="text-gray-500 hover:text-gray-700 dark:text-gray-400">Annuler</button>
        </div>
      )}

      {/* Table */}
      <Table headers={['', 'Enseignant', 'Matière', 'Téléphone', 'Date d\'embauche', 'Statut', 'Actions']}>
        {paginated.length === 0 ? (
          <tr>
            <td colSpan={6} className="text-center py-16 text-gray-500 dark:text-gray-400 text-sm">
              <MagnifyingGlassIcon className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
              Aucun enseignant trouvé.
            </td>
          </tr>
        ) : paginated.map((t) => (
          <tr key={t.id} className={`${selected.has(t.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
            <td className="px-6 py-4 whitespace-nowrap w-10">
              <input type="checkbox" checked={selected.has(t.id)} onChange={() => toggleSelect(t.id)} className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer border-gray-300 dark:border-gray-600 dark:bg-gray-800" />
            </td>
            <Td>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg ${avatarColor(t.lastName)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{t.firstName} {t.lastName}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">{t.email}</p>
                </div>
              </div>
            </Td>
            <Td>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${SUBJECT_COLORS[t.subject] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'}`}>
                {t.subject}
              </span>
            </Td>
            <Td>{t.phone}</Td>
            <Td>{new Date(t.hireDate).toLocaleDateString('fr-FR')}</Td>
            <Td>
              <Badge variant={t.status === 'active' ? 'success' : 'gray'}>
                {t.status === 'active' ? 'Actif' : 'Inactif'}
              </Badge>
            </Td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => navigate(`/teachers/${t.id}`)} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300" title="Voir">
                  <EyeIcon className="w-5 h-5" />
                </button>
                <button onClick={() => navigate(`/teachers/${t.id}/edit`)} className="text-blue-400 hover:text-blue-500" title="Modifier">
                  <PencilIcon className="w-5 h-5" />
                </button>
                <button onClick={() => setDeleteTarget(t)} className="text-rose-400 hover:text-rose-500" title="Supprimer">
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 px-2">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Affichage de <span className="font-medium">{(page - 1) * PER_PAGE + 1}</span> à <span className="font-medium">{Math.min(page * PER_PAGE, filtered.length)}</span> sur <span className="font-medium">{filtered.length}</span>
          </p>
          <div className="flex gap-1">
            <Button variant="secondary" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-2 py-1 h-8">‹</Button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
              <Button
                key={p}
                variant={p === page ? 'primary' : 'secondary'}
                onClick={() => setPage(p)}
                className="px-3 py-1 h-8"
              >{p}</Button>
            ))}
            <Button variant="secondary" onClick={() => setPage((p) => Math.max(totalPages, p + 1))} disabled={page === totalPages} className="px-2 py-1 h-8">›</Button>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full animate-in fade-in zoom-in-95 duration-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Supprimer l'enseignant</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Êtes-vous sûr de vouloir supprimer <strong>{deleteTarget.firstName} {deleteTarget.lastName}</strong> ? Cette action est irréversible.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Annuler</Button>
              <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white border-transparent">Supprimer</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}