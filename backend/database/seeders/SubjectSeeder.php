<?php

namespace Database\Seeders;

use App\Models\Subject;
use Illuminate\Database\Seeder;

class SubjectSeeder extends Seeder
{
    public function run(): void
    {
        $subjects = [
            ['name' => 'Mathématiques',           'code' => 'MATH',  'coefficient' => 4.00, 'description' => 'Arithmétique, géométrie et algèbre'],
            ['name' => 'Français',                 'code' => 'FRAN',  'coefficient' => 4.00, 'description' => 'Langue française, lecture et rédaction'],
            ['name' => 'Arabe',                    'code' => 'ARAB',  'coefficient' => 4.00, 'description' => 'Langue arabe, lecture et rédaction'],
            ['name' => 'Sciences',                 'code' => 'SCIE',  'coefficient' => 3.00, 'description' => 'Sciences naturelles et physiques'],
            ['name' => 'Histoire-Géographie',      'code' => 'HGEO',  'coefficient' => 3.00, 'description' => 'Histoire et géographie'],
            ['name' => 'Éducation Civique',        'code' => 'EDCI',  'coefficient' => 2.00, 'description' => 'Éducation à la citoyenneté'],
            ['name' => 'Anglais',                  'code' => 'ANGL',  'coefficient' => 2.00, 'description' => 'Langue anglaise — initiation'],
            ['name' => 'Éducation Physique',       'code' => 'EPS',   'coefficient' => 1.00, 'description' => 'Sport et activités physiques'],
            ['name' => 'Arts Plastiques',          'code' => 'ARTS',  'coefficient' => 1.00, 'description' => 'Dessin et expression artistique'],
            ['name' => 'Musique',                  'code' => 'MUSI',  'coefficient' => 1.00, 'description' => 'Éducation musicale'],
            ['name' => 'Informatique',             'code' => 'INFO',  'coefficient' => 2.00, 'description' => 'Introduction à l\'informatique'],
            ['name' => 'Éducation Islamique',      'code' => 'ISLA',  'coefficient' => 2.00, 'description' => 'Éducation islamique et valeurs morales'],
        ];

        foreach ($subjects as $subject) {
            Subject::firstOrCreate(['code' => $subject['code']], $subject);
        }

        $this->command->info('  ✓ Matières créées: ' . count($subjects));
    }
}
