<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RolesPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // ─── 1. Roles ─────────────────────────────────────────────────────────
        $rolesData = [
            ['name' => 'admin',      'display_name' => 'Administrateur', 'description' => 'Accès complet au système'],
            ['name' => 'director',   'display_name' => 'Directeur',      'description' => 'Gestion administrative et pédagogique'],
            ['name' => 'teacher',    'display_name' => 'Enseignant',      'description' => 'Gestion des classes et notes'],
            ['name' => 'student',    'display_name' => 'Élève',           'description' => 'Accès aux informations personnelles'],
            ['name' => 'parent',     'display_name' => 'Parent',          'description' => 'Suivi des enfants'],
            ['name' => 'accountant', 'display_name' => 'Comptable',       'description' => 'Gestion financière'],
        ];

        foreach ($rolesData as $data) {
            Role::firstOrCreate(
                ['name' => $data['name'], 'guard_name' => 'api'],
                ['display_name' => $data['display_name'], 'description' => $data['description']]
            );
        }

        // ─── 2. Permissions ───────────────────────────────────────────────────
        $permissionsData = [
            // Dashboard
            ['name' => 'dashboard.view',         'display_name' => 'Voir le tableau de bord',  'module' => 'dashboard'],

            // Users
            ['name' => 'users.view',             'display_name' => 'Voir les utilisateurs',    'module' => 'users'],
            ['name' => 'users.create',           'display_name' => 'Créer un utilisateur',     'module' => 'users'],
            ['name' => 'users.edit',             'display_name' => 'Modifier un utilisateur',  'module' => 'users'],
            ['name' => 'users.delete',           'display_name' => 'Supprimer un utilisateur', 'module' => 'users'],

            // Students
            ['name' => 'students.view',          'display_name' => 'Voir les élèves',          'module' => 'students'],
            ['name' => 'students.create',        'display_name' => 'Créer un élève',           'module' => 'students'],
            ['name' => 'students.edit',          'display_name' => 'Modifier un élève',        'module' => 'students'],
            ['name' => 'students.delete',        'display_name' => 'Supprimer un élève',       'module' => 'students'],

            // Teachers
            ['name' => 'teachers.view',          'display_name' => 'Voir les enseignants',     'module' => 'teachers'],
            ['name' => 'teachers.create',        'display_name' => 'Créer un enseignant',      'module' => 'teachers'],
            ['name' => 'teachers.edit',          'display_name' => 'Modifier un enseignant',   'module' => 'teachers'],
            ['name' => 'teachers.delete',        'display_name' => 'Supprimer un enseignant',  'module' => 'teachers'],

            // Classes
            ['name' => 'classes.view',           'display_name' => 'Voir les classes',         'module' => 'classes'],
            ['name' => 'classes.create',         'display_name' => 'Créer une classe',         'module' => 'classes'],
            ['name' => 'classes.edit',           'display_name' => 'Modifier une classe',      'module' => 'classes'],
            ['name' => 'classes.delete',         'display_name' => 'Supprimer une classe',     'module' => 'classes'],

            // Subjects
            ['name' => 'subjects.view',          'display_name' => 'Voir les matières',        'module' => 'subjects'],
            ['name' => 'subjects.create',        'display_name' => 'Créer une matière',        'module' => 'subjects'],
            ['name' => 'subjects.edit',          'display_name' => 'Modifier une matière',     'module' => 'subjects'],
            ['name' => 'subjects.delete',        'display_name' => 'Supprimer une matière',    'module' => 'subjects'],

            // Grades
            ['name' => 'grades.view',            'display_name' => 'Voir les notes',           'module' => 'grades'],
            ['name' => 'grades.create',          'display_name' => 'Ajouter des notes',        'module' => 'grades'],
            ['name' => 'grades.edit',            'display_name' => 'Modifier des notes',       'module' => 'grades'],
            ['name' => 'grades.delete',          'display_name' => 'Supprimer des notes',      'module' => 'grades'],

            // Evaluations
            ['name' => 'evaluations.view',       'display_name' => 'Voir les évaluations',     'module' => 'evaluations'],
            ['name' => 'evaluations.create',     'display_name' => 'Créer une évaluation',     'module' => 'evaluations'],
            ['name' => 'evaluations.edit',       'display_name' => 'Modifier une évaluation',  'module' => 'evaluations'],
            ['name' => 'evaluations.delete',     'display_name' => 'Supprimer une évaluation', 'module' => 'evaluations'],

            // Schedules
            ['name' => 'schedules.view',         'display_name' => 'Voir les emplois du temps','module' => 'schedules'],
            ['name' => 'schedules.create',       'display_name' => 'Créer un emploi du temps', 'module' => 'schedules'],
            ['name' => 'schedules.edit',         'display_name' => 'Modifier un emploi du temps', 'module' => 'schedules'],
            ['name' => 'schedules.delete',       'display_name' => 'Supprimer un emploi du temps', 'module' => 'schedules'],

            // Finance
            ['name' => 'payments.view',          'display_name' => 'Voir les paiements',       'module' => 'finance'],
            ['name' => 'payments.create',        'display_name' => 'Créer un paiement',        'module' => 'finance'],
            ['name' => 'payments.edit',          'display_name' => 'Modifier un paiement',     'module' => 'finance'],
            ['name' => 'payments.delete',        'display_name' => 'Supprimer un paiement',    'module' => 'finance'],
            ['name' => 'invoices.view',          'display_name' => 'Voir les factures',        'module' => 'finance'],
            ['name' => 'invoices.create',        'display_name' => 'Créer une facture',        'module' => 'finance'],
            ['name' => 'invoices.edit',          'display_name' => 'Modifier une facture',     'module' => 'finance'],
            ['name' => 'invoices.delete',        'display_name' => 'Supprimer une facture',    'module' => 'finance'],

            // Transport
            ['name' => 'transport.view',         'display_name' => 'Voir le transport',        'module' => 'transport'],
            ['name' => 'transport.create',       'display_name' => 'Créer transport',          'module' => 'transport'],
            ['name' => 'transport.edit',         'display_name' => 'Modifier transport',       'module' => 'transport'],
            ['name' => 'transport.delete',       'display_name' => 'Supprimer transport',      'module' => 'transport'],

            // Reports
            ['name' => 'reports.view',           'display_name' => 'Voir les rapports',        'module' => 'reports'],
            ['name' => 'reports.export',         'display_name' => 'Exporter les rapports',    'module' => 'reports'],

            // Settings
            ['name' => 'settings.view',          'display_name' => 'Voir les paramètres',      'module' => 'settings'],
            ['name' => 'settings.edit',          'display_name' => 'Modifier les paramètres',  'module' => 'settings'],
        ];

        foreach ($permissionsData as $data) {
            Permission::firstOrCreate(
                ['name' => $data['name'], 'guard_name' => 'api'],
                ['display_name' => $data['display_name'], 'module' => $data['module']]
            );
        }

        // ─── 3. Assign permissions to roles ───────────────────────────────────
        $allPermissions = Permission::all();
        $admin     = Role::where('name', 'admin')->first();
        $director  = Role::where('name', 'director')->first();
        $teacher   = Role::where('name', 'teacher')->first();
        $student   = Role::where('name', 'student')->first();
        $parent    = Role::where('name', 'parent')->first();
        $accountant = Role::where('name', 'accountant')->first();

        // Admin and Director get everything
        $admin->syncPermissions($allPermissions);
        $director->syncPermissions($allPermissions);

        // Teacher permissions
        $teacher->syncPermissions(Permission::whereIn('name', [
            'dashboard.view',
            'students.view',
            'classes.view',
            'subjects.view',
            'grades.view', 'grades.create', 'grades.edit',
            'evaluations.view', 'evaluations.create', 'evaluations.edit',
            'schedules.view',
            'reports.view',
        ])->get());

        // Student permissions
        $student->syncPermissions(Permission::whereIn('name', [
            'dashboard.view',
            'grades.view',
            'evaluations.view',
            'schedules.view',
        ])->get());

        // Parent permissions
        $parent->syncPermissions(Permission::whereIn('name', [
            'dashboard.view',
            'students.view',
            'grades.view',
            'evaluations.view',
            'schedules.view',
            'invoices.view',
            'payments.view',
            'transport.view',
        ])->get());

        // Accountant permissions
        $accountant->syncPermissions(Permission::whereIn('name', [
            'dashboard.view',
            'students.view',
            'payments.view', 'payments.create', 'payments.edit',
            'invoices.view', 'invoices.create', 'invoices.edit',
            'reports.view', 'reports.export',
        ])->get());

        // ─── 4. Create demo user accounts ─────────────────────────────────────
        $demoAccounts = [
            ['name' => 'admin',      'email' => 'admin@ecole.com',      'password' => 'admin123',      'first' => 'Administrateur', 'last' => 'Système'],
            ['name' => 'director',   'email' => 'director@ecole.com',   'password' => 'director123',   'first' => 'Mohamed',        'last' => 'Directeur'],
            ['name' => 'teacher',    'email' => 'teacher@ecole.com',    'password' => 'teacher123',    'first' => 'Ahmed',          'last' => 'Benali'],
            ['name' => 'student',    'email' => 'student@ecole.com',    'password' => 'student123',    'first' => 'Yasmine',        'last' => 'Elève'],
            ['name' => 'parent',     'email' => 'parent@ecole.com',     'password' => 'parent123',     'first' => 'Fatima',         'last' => 'Parent'],
            ['name' => 'accountant', 'email' => 'accountant@ecole.com', 'password' => 'accountant123', 'first' => 'Karim',          'last' => 'Comptable'],
        ];

        foreach ($demoAccounts as $account) {
            $role = Role::where('name', $account['name'])->first();
            $user = User::firstOrCreate(
                ['email' => $account['email']],
                [
                    'role_id'           => $role->id,
                    'first_name'        => $account['first'],
                    'last_name'         => $account['last'],
                    'password'          => Hash::make($account['password']),
                    'email_verified_at' => now(),
                    'status'            => 'active',
                ]
            );
            $user->syncRoles([$account['name']]);
        }
    }
}
