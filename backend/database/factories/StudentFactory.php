<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Student>
 */
class StudentFactory extends Factory
{
    public function definition(): array
    {
        $gender = fake()->randomElement(['M', 'F']);

        return [
            'user_id'         => User::factory()->student(),
            'student_number'  => 'STU-' . str_pad(fake()->unique()->numberBetween(1, 9999), 4, '0', STR_PAD_LEFT),
            'birth_date'      => fake()->dateTimeBetween('-18 years', '-6 years')->format('Y-m-d'),
            'birth_place'     => fake('fr_FR')->city(),
            'gender'          => $gender,
            'address'         => fake('fr_FR')->address(),
            'medical_info'    => fake()->optional(0.2)->sentence(),
            'enrollment_date' => fake()->dateTimeBetween('-3 years', 'now')->format('Y-m-d'),
            'previous_school' => fake()->optional(0.5)->company() . ' School',
        ];
    }
}
