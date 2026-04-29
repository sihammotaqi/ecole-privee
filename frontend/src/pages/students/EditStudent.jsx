import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStudent, useUpdateStudent } from '../../hooks/useStudents';
import { PageHeader, Card, Input, Select, Button } from '../../components/ui';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function EditStudent() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const { data, isLoading } = useStudent(id);
  const updateStudent = useUpdateStudent(id);

  const student = data?.data;

  const [form, setForm] = useState(null);

  // Pre-fill form once data arrives
  React.useEffect(() => {
    if (student && !form) {
      setForm({
        first_name:       student.user?.first_name ?? '',
        last_name:        student.user?.last_name ?? '',
        email:            student.user?.email ?? '',
        phone:            student.user?.phone ?? '',
        birth_date:       student.birth_date ?? '',
        birth_place:      student.birth_place ?? '',
        gender:           student.gender ?? 'M',
        address:          student.address ?? '',
        medical_info:     student.medical_info ?? '',
        enrollment_date:  student.enrollment_date ?? '',
        previous_school:  student.previous_school ?? '',
      });
    }
  }, [student, form]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateStudent.mutateAsync(form);
    navigate(`/students/${id}`);
  };

  if (isLoading || !form) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse" />
        <Card padding="p-8">
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 dark:bg-gray-800 rounded-xl" />
              ))}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8 flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <PageHeader 
          title="Modifier l'élève" 
          subtitle={student?.user?.full_name ?? `${form.first_name} ${form.last_name}`} 
        />
      </div>

      <form onSubmit={handleSubmit}>
        <Card padding="p-6 sm:p-8" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Input label="Prénom" name="first_name" value={form.first_name} onChange={handleChange} required />
            <Input label="Nom" name="last_name" value={form.last_name} onChange={handleChange} required />
            <Input label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
            <Input label="Téléphone" type="tel" name="phone" value={form.phone} onChange={handleChange} />
            <Input label="Date de naissance" type="date" name="birth_date" value={form.birth_date} onChange={handleChange} required />
            <Input label="Lieu de naissance" name="birth_place" value={form.birth_place} onChange={handleChange} />
            <Input label="Date d'inscription" type="date" name="enrollment_date" value={form.enrollment_date} onChange={handleChange} />
            <Input label="École précédente" name="previous_school" value={form.previous_school} onChange={handleChange} />
            
            <Select label="Genre" name="gender" value={form.gender} onChange={handleChange}>
              <option value="M">Masculin</option>
              <option value="F">Féminin</option>
            </Select>
          </div>

          <Input label="Adresse" name="address" value={form.address} onChange={handleChange} />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Informations médicales</label>
            <textarea
              name="medical_info" value={form.medical_info} onChange={handleChange} rows={3}
              className="block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:focus:ring-blue-500 sm:text-sm sm:leading-6 transition-all bg-white dark:bg-gray-900 resize-none"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
            <Button type="button" onClick={() => navigate(-1)} variant="secondary" className="flex-1">
              Annuler
            </Button>
            <Button type="submit" disabled={updateStudent.isPending} variant="primary" className="flex-1">
              {updateStudent.isPending ? 'Enregistrement…' : 'Enregistrer les modifications'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
