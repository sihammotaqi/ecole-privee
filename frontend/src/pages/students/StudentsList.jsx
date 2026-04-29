import React, { useState, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudents, useDeleteStudent } from '../../hooks/useStudents';
import { MagnifyingGlassIcon, PlusIcon, TrashIcon, PencilIcon, EyeIcon } from '@heroicons/react/24/outline';
import { PageHeader, Card, Table, Th, Td, Badge, Button, Input, Select, Alert } from '../../components/ui';

const STATUS_CONFIG = {
  active:   { label: 'Actif',     variant: 'success' },
  inactive: { label: 'Inactif',   variant: 'gray' },
  suspended:{ label: 'Suspendu',  variant: 'danger' },
};

const AVATAR_COLORS = [
  'bg-violet-500','bg-sky-500','bg-rose-500','bg-amber-500','bg-teal-500','bg-indigo-500',
];

const PER_PAGE = 10;

export default function StudentsList() {
  const navigate = useNavigate();
  const [search,      setSearch]      = useState('');
  const [statusFilter,setStatusFilter]= useState('all');
  const [page,        setPage]        = useState(1);
  const [selected,    setSelected]    = useState(new Set());

  const { data, isLoading, isError } = useStudents();
  const deleteStudent = useDeleteStudent();

  const students = useMemo(() => data?.data ?? [], [data]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return students.filter((s) => {
      const name  = `${s.user?.first_name ?? ''} ${s.user?.last_name ?? ''}`.toLowerCase();
      const email = (s.user?.email ?? '').toLowerCase();
      const num   = (s.student_number ?? '').toLowerCase();
      const matchSearch = !q || name.includes(q) || email.includes(q) || num.includes(q);
      const matchStatus = statusFilter === 'all' || s.user?.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [students, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const toggleSelect = (id) =>
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const allSelected  = paginated.length > 0 && paginated.every((s) => selected.has(s.id));
  const toggleAll    = () => {
    if (allSelected) setSelected((p) => { const n = new Set(p); paginated.forEach((s) => n.delete(s.id)); return n; });
    else             setSelected((p) => { const n = new Set(p); paginated.forEach((s) => n.add(s.id));    return n; });
  };

  const handleDelete = useCallback(async (student) => {
    const name = student.user?.full_name ?? 'cet élève';
    if (!window.confirm(`Supprimer ${name} ? Cette action est irréversible.`)) return;
    deleteStudent.mutate(student.id);
  }, [deleteStudent]);

  const handleBulkDelete = useCallback(async () => {
    if (!window.confirm(`Supprimer ${selected.size} élève(s) sélectionné(s) ?`)) return;
    for (const id of selected) deleteStudent.mutate(id);
    setSelected(new Set());
  }, [selected, deleteStudent]);

  // ── Skeleton loader ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div>
        <div className="h-10 w-48 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse mb-6" />
        <Card padding="p-0">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-4 border-b border-gray-100 dark:border-gray-800 animate-pulse">
              <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-800" />
              <div className="flex-1 h-4 bg-gray-200 dark:bg-gray-800 rounded" />
              <div className="w-16 h-4 bg-gray-200 dark:bg-gray-800 rounded" />
              <div className="w-20 h-6 bg-gray-200 dark:bg-gray-800 rounded-full" />
            </div>
          ))}
        </Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <Alert type="error" title="Erreur">Impossible de charger la liste des élèves.</Alert>
        <Button variant="ghost" onClick={() => window.location.reload()}>
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader 
        title="Élèves" 
        subtitle={`${filtered.length} résultat${filtered.length !== 1 ? 's' : ''} trouvé${filtered.length !== 1 ? 's' : ''}`}
        action={
          <Button onClick={() => navigate('/students/create')}>
            <PlusIcon className="w-4 h-4 mr-2" />
            Ajouter un élève
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            placeholder="Rechercher par nom, email, numéro…"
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
          <option value="suspended">Suspendu</option>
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
      <Table headers={['', 'Élève', 'N° Étudiant', 'Genre', 'Inscription', 'Statut', 'Actions']}>
        {paginated.length === 0 ? (
          <tr>
            <td colSpan={6} className="text-center py-16 text-gray-500 dark:text-gray-400 text-sm">
              Aucun élève trouvé.
            </td>
          </tr>
        ) : paginated.map((student, i) => {
          const initials   = `${student.user?.first_name?.[0] ?? ''}${student.user?.last_name?.[0] ?? ''}`;
          const status     = student.user?.status ?? 'active';
          const statusConf = STATUS_CONFIG[status] ?? STATUS_CONFIG.active;
          return (
            <tr key={student.id} className={`${selected.has(student.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
              <td className="px-6 py-4 whitespace-nowrap w-10">
                <input type="checkbox" checked={selected.has(student.id)} onChange={() => toggleSelect(student.id)} className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer border-gray-300 dark:border-gray-600 dark:bg-gray-800" />
              </td>
              <Td>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                    {initials}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {student.user?.full_name ?? `${student.user?.first_name} ${student.user?.last_name}`}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 text-xs">{student.user?.email}</p>
                  </div>
                </div>
              </Td>
              <Td>
                <Badge variant="gray">{student.student_number}</Badge>
              </Td>
              <Td>{student.gender === 'M' ? 'Masculin' : 'Féminin'}</Td>
              <Td>{student.enrollment_date ? new Date(student.enrollment_date).toLocaleDateString('fr-FR') : '—'}</Td>
              <Td>
                <Badge variant={statusConf.variant}>{statusConf.label}</Badge>
              </Td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex items-center justify-end gap-2">
                  <button onClick={() => navigate(`/students/${student.id}`)} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300" title="Voir">
                    <EyeIcon className="w-5 h-5" />
                  </button>
                  <button onClick={() => navigate(`/students/${student.id}/edit`)} className="text-blue-400 hover:text-blue-500" title="Modifier">
                    <PencilIcon className="w-5 h-5" />
                  </button>
                  <button onClick={() => handleDelete(student)} className="text-rose-400 hover:text-rose-500" title="Supprimer">
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </td>
            </tr>
          );
        })}
      </Table>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4 px-2">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Affichage de <span className="font-medium">{filtered.length === 0 ? '0' : Math.min((page - 1) * PER_PAGE + 1, filtered.length)}</span> à <span className="font-medium">{Math.min(page * PER_PAGE, filtered.length)}</span> sur <span className="font-medium">{filtered.length}</span>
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
    </div>
  );
}