<?php

namespace Database\Seeders;

use App\Models\AcademicClass;
use App\Models\ClassSubjectTeacher;
use App\Models\Role;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class TeacherSeeder extends Seeder
{
    public function run(): void
    {
        $teacherRole = Role::where('name', 'teacher')->first();
        $subjects    = Subject::all()->keyBy('code');
        $classes     = AcademicClass::all();

        // Demo teacher already created by RolesPermissionsSeeder — just create profile
        $demoTeacherUser = User::where('email', 'teacher@ecole.com')->first();
        if ($demoTeacherUser && !$demoTeacherUser->teacher) {
            Teacher::create([
                'user_id'          => $demoTeacherUser->id,
                'employee_number'  => 'EMP-001',
                'specialization'   => 'Mathématiques',
                'qualification'    => 'Master 2',
                'experience_years' => 10,
                'hire_date'        => '2015-09-01',
                'salary'           => 3500.00,
            ]);
        }

        // Teacher profiles data
        $teachersData = [
            ['first' => 'Ahmed',    'last' => 'Benali',    'email' => 'a.benali@ecole.com',    'emp' => 'EMP-002', 'spec' => 'Mathématiques',      'qual' => 'Agrégation',  'exp' => 15, 'subjects' => ['MATH']],
            ['first' => 'Fatima',   'last' => 'Zahra',     'email' => 'f.zahra@ecole.com',     'emp' => 'EMP-003', 'spec' => 'Français',            'qual' => 'Master 2',    'exp' => 12, 'subjects' => ['FRAN']],
            ['first' => 'Karim',    'last' => 'Mansouri',  'email' => 'k.mansouri@ecole.com',  'emp' => 'EMP-004', 'spec' => 'Arabe',               'qual' => 'Licence',     'exp' => 8,  'subjects' => ['ARAB']],
            ['first' => 'Leila',    'last' => 'Toumi',     'email' => 'l.toumi@ecole.com',     'emp' => 'EMP-005', 'spec' => 'Sciences',            'qual' => 'Master',      'exp' => 9,  'subjects' => ['SCIE']],
            ['first' => 'Youssef',  'last' => 'Hamdi',     'email' => 'y.hamdi@ecole.com',     'emp' => 'EMP-006', 'spec' => 'Histoire-Géographie', 'qual' => 'Master 2',    'exp' => 11, 'subjects' => ['HGEO']],
            ['first' => 'Amina',    'last' => 'Berrada',   'email' => 'a.berrada@ecole.com',   'emp' => 'EMP-007', 'spec' => 'Anglais',             'qual' => 'Master',      'exp' => 7,  'subjects' => ['ANGL']],
            ['first' => 'Mohamed',  'last' => 'Khalil',    'email' => 'm.khalil@ecole.com',    'emp' => 'EMP-008', 'spec' => 'Éducation Physique',  'qual' => 'STAPS',       'exp' => 6,  'subjects' => ['EPS']],
            ['first' => 'Nadia',    'last' => 'Chraibi',   'email' => 'n.chraibi@ecole.com',   'emp' => 'EMP-009', 'spec' => 'Arts Plastiques',     'qual' => 'Beaux-Arts',  'exp' => 5,  'subjects' => ['ARTS']],
            ['first' => 'Omar',     'last' => 'Filali',    'email' => 'o.filali@ecole.com',    'emp' => 'EMP-010', 'spec' => 'Informatique',        'qual' => 'Ingénieur',   'exp' => 8,  'subjects' => ['INFO']],
            ['first' => 'Khadija',  'last' => 'Alami',     'email' => 'k.alami@ecole.com',     'emp' => 'EMP-011', 'spec' => 'Éducation Islamique', 'qual' => 'Licence',     'exp' => 10, 'subjects' => ['ISLA']],
            ['first' => 'Hassan',   'last' => 'Benyahia',  'email' => 'h.benyahia@ecole.com',  'emp' => 'EMP-012', 'spec' => 'Mathématiques',      'qual' => 'Master',      'exp' => 14, 'subjects' => ['MATH', 'SCIE']],
            ['first' => 'Zineb',    'last' => 'Lahlou',    'email' => 'z.lahlou@ecole.com',    'emp' => 'EMP-013', 'spec' => 'Français',            'qual' => 'CAPES',       'exp' => 13, 'subjects' => ['FRAN', 'EDCI']],
            ['first' => 'Rachid',   'last' => 'Ouali',     'email' => 'r.ouali@ecole.com',     'emp' => 'EMP-014', 'spec' => 'Arabe',               'qual' => 'Master 2',    'exp' => 9,  'subjects' => ['ARAB', 'ISLA']],
            ['first' => 'Samira',   'last' => 'Benchekroun','email'=> 's.benchekroun@ecole.com','emp'=> 'EMP-015', 'spec' => 'Musique',             'qual' => 'Conservatoire','exp'=> 4,  'subjects' => ['MUSI']],
        ];

        $createdTeachers = [];

        foreach ($teachersData as $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'role_id'           => $teacherRole->id,
                    'first_name'        => $data['first'],
                    'last_name'         => $data['last'],
                    'password'          => Hash::make('password123'),
                    'email_verified_at' => now(),
                    'status'            => 'active',
                ]
            );
            $user->syncRoles(['teacher']);

            $teacher = Teacher::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'employee_number'  => $data['emp'],
                    'specialization'   => $data['spec'],
                    'qualification'    => $data['qual'],
                    'experience_years' => $data['exp'],
                    'hire_date'        => now()->subYears($data['exp'])->format('Y-m-d'),
                    'salary'           => rand(28000, 55000) / 12,
                ]
            );

            $createdTeachers[] = ['teacher' => $teacher, 'subjects' => $data['subjects']];
        }

        // Assign teachers to classes per subject (round-robin style)
        $classArray    = $classes->values();
        $teacherIndex  = 0;

        foreach ($classArray as $class) {
            foreach ($subjects as $subject) {
                // Find a teacher that teaches this subject
                $matchingTeacher = collect($createdTeachers)->first(function ($t) use ($subject) {
                    return in_array($subject->code, $t['subjects']);
                });

                if ($matchingTeacher) {
                    ClassSubjectTeacher::firstOrCreate([
                        'class_id'   => $class->id,
                        'subject_id' => $subject->id,
                        'teacher_id' => $matchingTeacher['teacher']->id,
                    ]);
                }
            }
        }

        $this->command->info('  ✓ Enseignants créés: ' . (count($teachersData) + 1));
    }
}
