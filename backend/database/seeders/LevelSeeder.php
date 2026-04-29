<?php

namespace Database\Seeders;

use App\Models\Level;
use Illuminate\Database\Seeder;

class LevelSeeder extends Seeder
{
    public function run(): void
    {
        $levels = [
            ['name' => '1ère Année Primaire', 'code' => '1AP', 'order_index' => 1, 'description' => 'Première année du cycle primaire'],
            ['name' => '2ème Année Primaire', 'code' => '2AP', 'order_index' => 2, 'description' => 'Deuxième année du cycle primaire'],
            ['name' => '3ème Année Primaire', 'code' => '3AP', 'order_index' => 3, 'description' => 'Troisième année du cycle primaire'],
            ['name' => '4ème Année Primaire', 'code' => '4AP', 'order_index' => 4, 'description' => 'Quatrième année du cycle primaire'],
            ['name' => '5ème Année Primaire', 'code' => '5AP', 'order_index' => 5, 'description' => 'Cinquième année du cycle primaire'],
            ['name' => '6ème Année Primaire', 'code' => '6AP', 'order_index' => 6, 'description' => 'Sixième année — cycle primaire'],
        ];

        foreach ($levels as $level) {
            Level::firstOrCreate(['code' => $level['code']], $level);
        }

        $this->command->info('  ✓ Niveaux créés: ' . count($levels));
    }
}
