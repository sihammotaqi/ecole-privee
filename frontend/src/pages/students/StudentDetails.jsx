import React, { useState } from 'react';
import { PageHeader, Card, Table, Th, Td, Badge, Button } from '../../components/ui';
import { 
  ArrowLeftIcon, 
  PencilIcon, 
  AcademicCapIcon, 
  UserGroupIcon, 
  CalendarIcon,
  DocumentCheckIcon,
  DocumentTextIcon,
  StarIcon 
} from '@heroicons/react/24/outline';

const MOCK_STUDENT = {
  id: 2,
  firstName: 'Thomas',
  lastName: 'Mercier',
  email: 't.mercier@univ.fr',
  phone: '+33 6 12 34 56 78',
  level: 'M1',
  group: 'B',
  gpa: 16.2,
  status: 'active',
  avatar: 'TM',
  birthDate: '2001-04-14',
  address: '12 rue des Lilas, 75011 Paris',
  enrolledSince: '2020-09-01',
  courses: [
    { name: 'Algorithmique avancée', code: 'INF501', credits: 6, grade: 17.5, coeff: 2 },
    { name: 'Base de données',       code: 'INF502', credits: 4, grade: 15.0, coeff: 1.5 },
    { name: 'Réseaux',               code: 'INF503', credits: 4, grade: 16.0, coeff: 1.5 },
    { name: 'Projet logiciel',        code: 'INF504', credits: 6, grade: 18.0, coeff: 2 },
    { name: 'Anglais technique',      code: 'LAN501', credits: 2, grade: 14.5, coeff: 1 },
  ],
  history: [
    { date: '2024-10-03', event: 'Note modifiée — INF501', type: 'grade' },
    { date: '2024-09-15', event: 'Inscription M1 validée', type: 'enroll' },
    { date: '2024-06-20', event: 'Passage en M1 — mention Bien', type: 'success' },
    { date: '2023-09-10', event: 'Inscription L3 validée', type: 'enroll' },
  ],
};

const STATUS_CONFIG = {
  active:   { label: 'Actif',     variant: 'success' },
  warning:  { label: 'Attention', variant: 'warning' },
  inactive: { label: 'Inactif',   variant: 'gray' },
};

const HISTORY_ICON = {
  grade:   { icon: DocumentCheckIcon, bg: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400' },
  enroll:  { icon: DocumentTextIcon, bg: 'bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400' },
  success: { icon: StarIcon, bg: 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400' },
};

const TABS = ['Aperçu', 'Notes', 'Historique'];

const gradeColor = (g) =>
  g >= 14 ? 'text-green-600 dark:text-green-400' : g >= 10 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-500 dark:text-rose-400';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export default function StudentDetails({ student = MOCK_STUDENT, onBack, onEdit }) {
  const [tab, setTab] = useState(0);

  const weighted = student.courses.reduce((acc, c) => acc + c.grade * c.coeff, 0);
  const totalCoeff = student.courses.reduce((acc, c) => acc + c.coeff, 0);
  const avg = weighted / totalCoeff;
  const mention = avg >= 16 ? 'Très Bien' : avg >= 14 ? 'Bien' : avg >= 12 ? 'Assez Bien' : avg >= 10 ? 'Passable' : 'Ajourné';

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Profil Étudiant</h1>
        </div>
        <Button onClick={() => onEdit?.(student)}>
          <PencilIcon className="w-4 h-4 mr-2" />
          Modifier
        </Button>
      </div>

      <Card className="mb-8" padding="p-6">
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-sm" aria-hidden="true">
            {student.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{student.firstName} {student.lastName}</h1>
              <Badge variant={STATUS_CONFIG[student.status].variant}>
                {STATUS_CONFIG[student.status].label}
              </Badge>
            </div>
            <p className="text-gray-500 dark:text-gray-400">{student.email}</p>
            <div className="flex flex-wrap gap-3 mt-4">
              <Chip Icon={AcademicCapIcon} label={student.level} />
              <Chip Icon={UserGroupIcon} label={`Groupe ${student.group}`} />
              <Chip Icon={CalendarIcon} label={`Inscrit le ${formatDate(student.enrolledSince)}`} />
            </div>
          </div>
          <div className="sm:text-right shrink-0 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
            <p className={`text-4xl font-extrabold tracking-tight ${gradeColor(avg)}`}>
              {avg.toFixed(2)}<span className="text-lg font-semibold text-gray-400 dark:text-gray-500">/20</span>
            </p>
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mt-1">{mention}</p>
          </div>
        </div>
      </Card>

      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800 pb-px overflow-x-auto custom-scrollbar">
        {TABS.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            role="tab"
            aria-selected={tab === i}
            className={`px-4 py-2.5 text-sm font-semibold transition-all border-b-2 whitespace-nowrap ${
              tab === i 
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400' 
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-700'
            }`}
          >{t}</button>
        ))}
      </div>

      {tab === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <InfoCard title="Informations personnelles" items={[
            { label: 'Date de naissance', value: formatDate(student.birthDate) },
            { label: 'Téléphone',         value: student.phone },
            { label: 'Adresse',           value: student.address },
          ]} />
          <InfoCard title="Informations académiques" items={[
            { label: 'Niveau',     value: student.level },
            { label: 'Groupe',     value: student.group },
            { label: 'Inscription', value: formatDate(student.enrolledSince) },
          ]} />
          <Card padding="p-6" className="sm:col-span-2">
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-6">Résumé des notes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 dark:divide-gray-800">
              <StatMini label="Meilleure note" value={Math.max(...student.courses.map(c => c.grade)).toFixed(1)} color="text-green-600 dark:text-green-400" />
              <StatMini label="Moyenne pondérée" value={avg.toFixed(2)} color="text-blue-600 dark:text-blue-400" />
              <StatMini label="Crédits ECTS" value={student.courses.reduce((a, c) => a + c.credits, 0)} color="text-purple-600 dark:text-purple-400" />
            </div>
          </Card>
        </div>
      )}

      {tab === 1 && (
        <Table headers={['Matière', 'Code', 'Crédits', 'Coeff.', 'Note']}>
          {student.courses.map((c, i) => (
            <tr key={i}>
              <Td className="font-medium text-gray-900 dark:text-white">{c.name}</Td>
              <Td>
                <Badge variant="gray" className="font-mono">{c.code}</Badge>
              </Td>
              <Td className="text-center">{c.credits}</Td>
              <Td className="text-center">{c.coeff}</Td>
              <Td className={`text-right font-bold ${gradeColor(c.grade)}`}>{c.grade.toFixed(1)}</Td>
            </tr>
          ))}
          <tr className="border-t-2 border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
            <td colSpan={4} className="px-6 py-4 text-sm font-bold text-gray-700 dark:text-gray-300">Moyenne pondérée</td>
            <td className={`px-6 py-4 text-right font-extrabold text-lg ${gradeColor(avg)}`}>{avg.toFixed(2)}</td>
          </tr>
        </Table>
      )}

      {tab === 2 && (
        <Card padding="p-8">
          <ol className="relative border-l border-gray-200 dark:border-gray-800 space-y-8 ml-3">
            {student.history.map((h, i) => {
              const cfg = HISTORY_ICON[h.type] || HISTORY_ICON.enroll;
              const Icon = cfg.icon;
              return (
                <li key={i} className="ml-8">
                  <span className={`absolute -left-4 w-8 h-8 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-gray-900 ${cfg.bg}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">{h.event}</p>
                  <time className="text-xs font-medium text-gray-500 dark:text-gray-400">{formatDate(h.date)}</time>
                </li>
              );
            })}
          </ol>
        </Card>
      )}
    </div>
  );
}

const Chip = ({ Icon, label }) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2.5 py-1 rounded-lg">
    <Icon className="w-4 h-4 text-gray-400" />
    {label}
  </span>
);

const InfoCard = ({ title, items }) => (
  <Card padding="p-6">
    <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-5">{title}</h2>
    <dl className="space-y-4">
      {items.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4 border-b border-gray-50 dark:border-gray-800/50 pb-3 last:border-0 last:pb-0">
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 shrink-0">{label}</dt>
          <dd className="text-sm font-semibold text-gray-900 dark:text-white text-right">{value}</dd>
        </div>
      ))}
    </dl>
  </Card>
);

const StatMini = ({ label, value, color }) => (
  <div className="text-center pt-4 sm:pt-0 first:pt-0">
    <p className={`text-4xl font-extrabold tracking-tight mb-2 ${color}`}>{value}</p>
    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
  </div>
);