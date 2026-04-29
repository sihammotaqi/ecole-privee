import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, Card, Button, Input, Badge } from '../../components/ui';
import { UserCircleIcon, KeyIcon, CameraIcon } from '@heroicons/react/24/outline';

export default function Profile() {
  const { user, updateUser, changePassword } = useAuth();
  const [tab, setTab] = useState('info'); // 'info' | 'password'
  const [saving, setSaving] = useState(false);

  const [infoForm, setInfoForm] = useState({
    first_name: user?.first_name ?? '',
    last_name:  user?.last_name  ?? '',
    phone:      user?.phone      ?? '',
    email:      user?.email      ?? '',
  });

  const [pwForm, setPwForm] = useState({
    current_password:      '',
    password:              '',
    password_confirmation: '',
  });

  const handleInfoChange  = (e) => setInfoForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handlePwChange    = (e) => setPwForm((p)   => ({ ...p, [e.target.name]: e.target.value }));

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await apiService.put(`/users/${user.id}`, infoForm);
      updateUser(response.data.data ?? infoForm);
      toast.success('Profil mis à jour avec succès');
    } catch (_) {
      // error handled by interceptor
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.password !== pwForm.password_confirmation) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }
    await changePassword(pwForm);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mon Profil"
        subtitle="Gérez vos informations personnelles et vos paramètres de sécurité"
      />

      <div className="max-w-3xl mx-auto">
        <Card className="mb-6 border-none shadow-sm overflow-hidden bg-white dark:bg-gray-800">
          {/* Cover image area */}
          <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600 dark:from-indigo-600 dark:to-purple-800 w-full"></div>
          
          <div className="px-6 sm:px-8 pb-8">
            {/* Header info */}
            <div className="relative flex justify-between items-end -mt-12 mb-6">
              <div className="flex items-end gap-5">
                <div className="relative">
                  <div className="w-24 h-24 rounded-2xl bg-white dark:bg-gray-900 flex items-center justify-center p-1 shadow-md">
                    <div className="w-full h-full rounded-xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-3xl font-black">
                      {user?.first_name?.[0]}{user?.last_name?.[0]}
                    </div>
                  </div>
                  <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                    <CameraIcon className="w-4 h-4 text-gray-500 dark:text-gray-300" />
                  </button>
                </div>
                <div className="pb-1">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.full_name}</h1>
                  <p className="text-gray-500 dark:text-gray-400 font-medium">{user?.role?.display_name ?? user?.role?.name}</p>
                </div>
              </div>
              <div className="hidden sm:block pb-1">
                <Badge variant={user?.status === 'active' ? 'success' : 'secondary'}>
                  {user?.status === 'active' ? 'Actif' : 'Inactif'}
                </Badge>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-100 dark:border-gray-700 pb-px mb-6">
              {[
                { key: 'info',     label: 'Informations', Icon: UserCircleIcon },
                { key: 'password', label: 'Sécurité', Icon: KeyIcon },
              ].map(({ key, label, Icon }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-all ${
                    tab === key
                      ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Info Form */}
            {tab === 'info' && (
              <form onSubmit={handleInfoSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input
                    label="Prénom"
                    name="first_name"
                    value={infoForm.first_name}
                    onChange={handleInfoChange}
                    required
                  />
                  <Input
                    label="Nom"
                    name="last_name"
                    value={infoForm.last_name}
                    onChange={handleInfoChange}
                    required
                  />
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    value={infoForm.email}
                    onChange={handleInfoChange}
                    required
                  />
                  <Input
                    label="Téléphone"
                    name="phone"
                    type="tel"
                    value={infoForm.phone}
                    onChange={handleInfoChange}
                  />
                </div>
                
                <div className="pt-2">
                  <Button
                    type="submit"
                    isLoading={saving}
                    className="w-full sm:w-auto"
                  >
                    Mettre à jour le profil
                  </Button>
                </div>
              </form>
            )}

            {/* Password Form */}
            {tab === 'password' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-5 max-w-md">
                <Input
                  label="Mot de passe actuel"
                  name="current_password"
                  type="password"
                  value={pwForm.current_password}
                  onChange={handlePwChange}
                  required
                />
                <Input
                  label="Nouveau mot de passe"
                  name="password"
                  type="password"
                  value={pwForm.password}
                  onChange={handlePwChange}
                  required
                />
                <Input
                  label="Confirmer le mot de passe"
                  name="password_confirmation"
                  type="password"
                  value={pwForm.password_confirmation}
                  onChange={handlePwChange}
                  required
                />
                <div className="pt-2 border-t border-gray-100 dark:border-gray-700 mt-6">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 font-medium">
                    Après avoir changé votre mot de passe, vous serez déconnecté(e) et devrez vous reconnecter avec vos nouveaux identifiants.
                  </p>
                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full"
                  >
                    Changer le mot de passe
                  </Button>
                </div>
              </form>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
