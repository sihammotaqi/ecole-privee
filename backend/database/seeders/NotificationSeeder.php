<?php

namespace Database\Seeders;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class NotificationSeeder extends Seeder
{
    public function run(): void
    {
        $adminUser = User::where('email', 'admin@ecole.com')->first();
        $teachers  = User::whereHas('teacher')->take(3)->get();
        $students  = User::whereHas('student')->take(5)->get();
        $parents   = User::whereHas('schoolParent')->take(3)->get();

        // 1. Create notification types first
        $types = ['system' => 'Système', 'payment' => 'Paiement', 'alert' => 'Alerte', 'grade' => 'Note', 'schedule' => 'Emploi du temps'];
        $typeIds = [];
        
        foreach ($types as $code => $name) {
            $typeIds[$code] = DB::table('notification_types')->insertGetId([
                'name' => $name,
                'code' => $code,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $notifications = [
            // System/admin
            ['user' => $adminUser, 'type' => 'system',   'title' => 'Système mis à jour',         'message' => 'La version 2.1.0 a été installée avec succès.',                    'is_read' => true],
            ['user' => $adminUser, 'type' => 'payment',  'title' => 'Nouveau paiement reçu',      'message' => '15 paiements ont été enregistrés aujourd\'hui.',                   'is_read' => false],
            ['user' => $adminUser, 'type' => 'alert',    'title' => 'Factures en retard',         'message' => '8 factures sont en retard de paiement ce mois.',                  'is_read' => false],
            // Teachers
            ['user' => $teachers->first(), 'type' => 'grade',    'title' => 'Notes soumises',     'message' => 'Vos notes du DS1 ont été validées par la direction.',             'is_read' => false],
            ['user' => $teachers->first(), 'type' => 'schedule', 'title' => 'Emploi du temps',    'message' => 'Votre emploi du temps du semestre 2 est disponible.',             'is_read' => true],
            ['user' => $teachers->get(1),  'type' => 'alert',    'title' => 'Réunion pédagogique','message' => 'Réunion pédagogique lundi 2 décembre à 14h en salle de conférence.','is_read' => false],
            // Students
            ['user' => $students->first(), 'type' => 'grade',    'title' => 'Vos notes disponibles', 'message' => 'Les résultats du DS1 de Mathématiques sont disponibles.',     'is_read' => false],
            ['user' => $students->first(), 'type' => 'payment',  'title' => 'Facture en attente', 'message' => 'Une facture de 2 500 MAD est en attente de paiement.',            'is_read' => true],
            ['user' => $students->get(1),  'type' => 'schedule', 'title' => 'Changement de salle','message' => 'Le cours de Physique de demain se déroule en Salle 302.',          'is_read' => false],
            // Parents
            ['user' => $parents->first(),  'type' => 'grade',    'title' => 'Bulletin scolaire',  'message' => 'Le bulletin du premier trimestre de votre enfant est disponible.', 'is_read' => false],
            ['user' => $parents->first(),  'type' => 'payment',  'title' => 'Rappel paiement',    'message' => 'Un rappel de paiement de 1 800 MAD a été envoyé.',                'is_read' => true],
            ['user' => $parents->get(1),   'type' => 'alert',    'title' => 'Absence signalée',   'message' => 'Votre enfant était absent le 15 novembre. Merci de justifier.',   'is_read' => false],
        ];

        foreach ($notifications as $data) {
            if (!$data['user']) continue;

            Notification::create([
                'user_id'              => $data['user']->id,
                'notification_type_id' => $typeIds[$data['type']],
                'title'                => $data['title'],
                'content'              => $data['message'],
                'is_read'              => $data['is_read'],
                'created_at'           => now()->subHours(rand(1, 72)),
                'updated_at'           => now(),
            ]);
        }

        $this->command->info('  ✓ Notifications créées: ' . count($notifications));
    }
}
