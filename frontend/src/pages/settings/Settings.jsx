import React, { useState } from 'react';
import { PageHeader, Card, Button, Input, Select, Badge } from '../../components/ui';
import {
  Cog6ToothIcon,
  BellIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  SwatchIcon,
  ServerStackIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);

  const [generalForm, setGeneralForm] = useState({
    theme: 'system',
    language: 'fr',
    timezone: 'Africa/Casablanca'
  });

  const [notifForm, setNotifForm] = useState({
    email_daily_summary: true,
    email_new_message: true,
    email_system_alert: true,
    push_attendance: false,
    push_grades: true
  });

  const [systemForm, setSystemForm] = useState({
    school_name: 'École Privée Excellence',
    academic_year: '2025-2026',
    max_class_size: '30'
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    // Simulate API call
    setTimeout(() => {
      setSaving(false);
      toast.success('Paramètres enregistrés avec succès');
    }, 800);
  };

  const tabs = [
    { id: 'general', label: 'Général', icon: Cog6ToothIcon },
    { id: 'notifications', label: 'Notifications', icon: BellIcon },
    { id: 'security', label: 'Sécurité & Accès', icon: ShieldCheckIcon },
    { id: 'system', label: 'Système (Admin)', icon: ServerStackIcon },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paramètres"
        subtitle="Configurez vos préférences et les paramètres du système"
      />

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 flex-shrink-0">
          <Card className="p-2 space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`} />
                  {tab.label}
                </button>
              );
            })}
          </Card>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          {activeTab === 'general' && (
            <Card>
              <form onSubmit={handleSave} className="space-y-6">
                <div className="mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white flex items-center gap-2 mb-1">
                    <SwatchIcon className="w-5 h-5 text-indigo-500" />
                    Apparence
                  </h3>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6">
                    Personnalisez l'apparence de l'interface.
                  </p>
                  
                  <div className="max-w-xs">
                    <Select
                      label="Thème"
                      value={generalForm.theme}
                      onChange={(e) => setGeneralForm({ ...generalForm, theme: e.target.value })}
                      options={[
                        { value: 'system', label: 'Système' },
                        { value: 'light', label: 'Clair' },
                        { value: 'dark', label: 'Sombre' },
                      ]}
                    />
                  </div>
                </div>

                <div className="mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white flex items-center gap-2 mb-1">
                    <GlobeAltIcon className="w-5 h-5 text-indigo-500" />
                    Régionalisation
                  </h3>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6">
                    Définissez votre langue et fuseau horaire.
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-xl">
                    <Select
                      label="Langue"
                      value={generalForm.language}
                      onChange={(e) => setGeneralForm({ ...generalForm, language: e.target.value })}
                      options={[
                        { value: 'fr', label: 'Français' },
                        { value: 'ar', label: 'Arabe' },
                        { value: 'en', label: 'Anglais' },
                      ]}
                    />
                    <Select
                      label="Fuseau horaire"
                      value={generalForm.timezone}
                      onChange={(e) => setGeneralForm({ ...generalForm, timezone: e.target.value })}
                      options={[
                        { value: 'Africa/Casablanca', label: 'GMT+1 (Casablanca)' },
                        { value: 'Europe/Paris', label: 'GMT+1 (Paris)' },
                        { value: 'UTC', label: 'UTC' },
                      ]}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" isLoading={saving}>Enregistrer les modifications</Button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <form onSubmit={handleSave} className="space-y-6">
                <div className="mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white mb-1">Notifications par Email</h3>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6">
                    Choisissez les emails que vous souhaitez recevoir.
                  </p>
                  
                  <div className="space-y-4 max-w-2xl">
                    {[
                      { key: 'email_daily_summary', label: 'Résumé quotidien', desc: 'Recevoir un résumé des activités chaque matin.' },
                      { key: 'email_new_message', label: 'Nouveaux messages', desc: 'Être alerté(e) lors de la réception d\'un message.' },
                      { key: 'email_system_alert', label: 'Alertes système', desc: 'Notifications importantes concernant l\'application.' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-start gap-3 cursor-pointer">
                        <div className="flex items-center h-5 mt-0.5">
                          <input
                            type="checkbox"
                            checked={notifForm[item.key]}
                            onChange={(e) => setNotifForm({ ...notifForm, [item.key]: e.target.checked })}
                            className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 dark:focus:ring-indigo-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">{item.label}</p>
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{item.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white mb-1">Notifications Push (Navigateur)</h3>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6">
                    Alertes en temps réel sur votre appareil.
                  </p>
                  
                  <div className="space-y-4 max-w-2xl">
                    {[
                      { key: 'push_attendance', label: 'Absences', desc: 'Alertes immédiates en cas d\'absence signalée.' },
                      { key: 'push_grades', label: 'Nouvelles notes', desc: 'Notification lors de la publication de notes.' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-start gap-3 cursor-pointer">
                        <div className="flex items-center h-5 mt-0.5">
                          <input
                            type="checkbox"
                            checked={notifForm[item.key]}
                            onChange={(e) => setNotifForm({ ...notifForm, [item.key]: e.target.checked })}
                            className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 dark:focus:ring-indigo-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">{item.label}</p>
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{item.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" isLoading={saving}>Enregistrer les préférences</Button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white mb-1">Sécurité du compte</h3>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-4">
                    Gérez la sécurité de votre compte depuis la page Profil.
                  </p>
                  <Button variant="secondary" onClick={() => window.location.href = '/profile'}>
                    Aller au Profil
                  </Button>
                </div>
                
                <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white mb-4">Sessions actives</h3>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 flex items-center justify-between border border-gray-100 dark:border-gray-700">
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        Windows • Chrome 
                        <Badge variant="success">Actuelle</Badge>
                      </p>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">
                        Casablanca, Maroc • Dernière activité: il y a 2 minutes
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'system' && (
            <Card>
              <form onSubmit={handleSave} className="space-y-6">
                <div className="mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white mb-1">Configuration de l'Établissement</h3>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6">
                    Paramètres globaux appliqués à toute l'application. (Accès restreint)
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl">
                    <div className="sm:col-span-2">
                      <Input
                        label="Nom de l'établissement"
                        value={systemForm.school_name}
                        onChange={(e) => setSystemForm({ ...systemForm, school_name: e.target.value })}
                      />
                    </div>
                    <Select
                      label="Année académique active"
                      value={systemForm.academic_year}
                      onChange={(e) => setSystemForm({ ...systemForm, academic_year: e.target.value })}
                      options={[
                        { value: '2025-2026', label: '2025 - 2026' },
                        { value: '2024-2025', label: '2024 - 2025' },
                      ]}
                    />
                    <Input
                      label="Effectif max par classe par défaut"
                      type="number"
                      value={systemForm.max_class_size}
                      onChange={(e) => setSystemForm({ ...systemForm, max_class_size: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" isLoading={saving}>Enregistrer les paramètres système</Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
