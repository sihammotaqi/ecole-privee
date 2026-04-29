<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Teacher>
 */
class TeacherFactory extends Factory
{
    public function definition(): array
    {
        $specializations = [
            'Mathématiques', 'Physique-Chimie', 'Français', 'Histoire-Géographie',
            'Anglais', 'Sciences de la Vie et de la Terre', 'Éducation Physique',
            'Philosophie', 'Informatique', 'Arts Plastiques', 'Musique',
        ];

        $qualifications = [
            'Licence', 'Master', 'Master 2', 'Doctorat',
            'CAPES', 'Agrégation', 'DEA', 'DEUG',
        ];

        return [
            'user_id'          => User::factory()->teacher(),
            'employee_number'  => 'EMP-' . str_pad(fake()->unique()->numberBetween(1, 999), 3, '0', STR_PAD_LEFT),
            'specialization'   => fake()->randomElement($specializations),
            'qualification'    => fake()->randomElement($qualifications),
            'experience_years' => fake()->numberBetween(1, 35),
            'hire_date'        => fake()->dateTimeBetween('-20 years', '-1 year')->format('Y-m-d'),
            'salary'           => fake()->numberBetween(25000, 70000) / 12,
        ];
    }
}
