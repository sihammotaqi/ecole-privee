<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\SchoolParent;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ParentSeeder extends Seeder
{
    public function run(): void
    {
        $parentRole = Role::where('name', 'parent')->first();

        // Demo parent
        $demoParentUser = User::where('email', 'parent@ecole.com')->first();
        if ($demoParentUser && !$demoParentUser->schoolParent) {
            $schoolParent = SchoolParent::create([
                'user_id'    => $demoParentUser->id,
                'profession' => 'Ingénieur',
                'employer'   => 'OCP Group',
                'work_phone' => '+212 5 22 00 00 01',
            ]);

            // Link to demo student
            $demoStudent = Student::whereHas('user', fn($q) => $q->where('email', 'student@ecole.com'))->first();
            if ($demoStudent) {
                $schoolParent->students()->attach($demoStudent->id, [
                    'relationship' => 'father',
                    'is_primary'   => true,
                ]);
            }
        }

        $parentsData = [
            ['first' => 'Hassan',   'last' => 'Bennani',    'email' => 'h.bennani@parent.ecole.com',    'prof' => 'Médecin',           'employer' => 'CHU Ibn Rochd'],
            ['first' => 'Fatima',   'last' => 'El Idrissi', 'email' => 'f.elidrissi@parent.ecole.com',  'prof' => 'Professeur',        'employer' => 'Lycée Hassan II'],
            ['first' => 'Abderrahim','last'=> 'Tahiri',     'email' => 'a.tahiri@parent.ecole.com',     'prof' => 'Avocat',            'employer' => 'Cabinet Tahiri'],
            ['first' => 'Khadija',  'last' => 'Cherkaoui',  'email' => 'k.cherkaoui@parent.ecole.com',  'prof' => 'Pharmacienne',      'employer' => 'Pharmacie Centrale'],
            ['first' => 'Driss',    'last' => 'Ziani',      'email' => 'd.ziani@parent.ecole.com',      'prof' => 'Architecte',        'employer' => 'Cabinet DZ Architectes'],
            ['first' => 'Naima',    'last' => 'Fakir',      'email' => 'n.fakir@parent.ecole.com',      'prof' => 'Infirmière',        'employer' => 'Clinique Atlas'],
            ['first' => 'Said',     'last' => 'Bouazza',    'email' => 's.bouazza@parent.ecole.com',    'prof' => 'Comptable',         'employer' => 'Deloitte Maroc'],
            ['first' => 'Zineb',    'last' => 'Saadi',      'email' => 'z.saadi@parent.ecole.com',      'prof' => 'Chef d\'entreprise', 'employer' => 'SARL Saadi & Co'],
            ['first' => 'Rachid',   'last' => 'Amrani',     'email' => 'r.amrani@parent.ecole.com',     'prof' => 'Ingénieur',         'employer' => 'Marsa Maroc'],
            ['first' => 'Malika',   'last' => 'Hajji',      'email' => 'm.hajji@parent.ecole.com',      'prof' => 'Enseignante',       'employer' => 'École Primaire Al Farabi'],
            ['first' => 'Youssef',  'last' => 'Belhaj',     'email' => 'y.belhaj@parent.ecole.com',     'prof' => 'Dentiste',          'employer' => 'Cabinet Dr. Belhaj'],
            ['first' => 'Houda',    'last' => 'Ouazzani',   'email' => 'h.ouazzani@parent.ecole.com',   'prof' => 'Directrice RH',     'employer' => 'BMCE Bank'],
            ['first' => 'Mostafa',  'last' => 'Moussaoui',  'email' => 'm.moussaoui@parent.ecole.com',  'prof' => 'Commerçant',        'employer' => 'Épicerie Moussaoui'],
            ['first' => 'Asmaa',    'last' => 'Berrada',    'email' => 'a.berrada@parent.ecole.com',    'prof' => 'Notaire',           'employer' => 'Étude Berrada'],
            ['first' => 'Khalid',   'last' => 'Laroui',     'email' => 'k.laroui@parent.ecole.com',     'prof' => 'Policier',          'employer' => 'Direction de la Sûreté'],
            ['first' => 'Bouchra',  'last' => 'Kadiri',     'email' => 'b.kadiri@parent.ecole.com',     'prof' => 'Biologiste',        'employer' => 'Laboratoire Pasteur'],
            ['first' => 'Nourdin',  'last' => 'Filali',     'email' => 'n.filali@parent.ecole.com',     'prof' => 'Directeur Comm.',   'employer' => 'Royal Air Maroc'],
            ['first' => 'Lamia',    'last' => 'Rhazali',    'email' => 'l.rhazali@parent.ecole.com',    'prof' => 'Journaliste',       'employer' => '2M Télévision'],
            ['first' => 'Abdelaziz','last' => 'Belkadi',    'email' => 'az.belkadi@parent.ecole.com',   'prof' => 'Vétérinaire',       'employer' => 'Clinique Vétérinaire'],
            ['first' => 'Fatiha',   'last' => 'Ait Said',   'email' => 'f.aitsaid@parent.ecole.com',    'prof' => 'Traductrice',       'employer' => 'Bureau de Traduction'],
        ];

        $students  = Student::with('user')->get()->values();
        $parentIdx = 0;
        $studentsWithParents = [];

        foreach ($parentsData as $index => $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'role_id'           => $parentRole->id,
                    'first_name'        => $data['first'],
                    'last_name'         => $data['last'],
                    'password'          => Hash::make('parent123'),
                    'email_verified_at' => now(),
                    'status'            => 'active',
                ]
            );
            $user->syncRoles(['parent']);

            $schoolParent = SchoolParent::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'profession' => $data['prof'],
                    'employer'   => $data['employer'],
                    'work_phone' => '+212 5 22 ' . str_pad($index + 10, 2, '0') . ' 00 ' . str_pad($index + 10, 2, '0'),
                ]
            );

            // Link to 2-3 students (avoid demo student which is already linked)
            $linkedCount = 0;
            while ($linkedCount < 2 && $parentIdx < $students->count()) {
                $student = $students[$parentIdx];
                if (!in_array($student->id, $studentsWithParents)) {
                    $relationship = $index % 2 === 0 ? 'father' : 'mother';
                    try {
                        $schoolParent->students()->attach($student->id, [
                            'relationship' => $relationship,
                            'is_primary'   => $linkedCount === 0,
                        ]);
                        $studentsWithParents[] = $student->id;
                    } catch (\Exception $e) {
                        // Skip duplicate
                    }
                    $linkedCount++;
                }
                $parentIdx++;
            }
        }

        $this->command->info('  ✓ Parents créés: ' . (count($parentsData) + 1));
    }
}
