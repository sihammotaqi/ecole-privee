<?php

namespace Database\Factories;

use App\Models\Role;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'role_id'           => Role::where('name', 'student')->first()?->id ?? 4,
            'first_name'        => fake('fr_FR')->firstName(),
            'last_name'         => fake('fr_FR')->lastName(),
            'email'             => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password'          => static::$password ??= Hash::make('password123'),
            'phone'             => fake('fr_FR')->phoneNumber(),
            'status'            => 'active',
            'remember_token'    => Str::random(10),
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    /**
     * Create an admin user.
     */
    public function admin(): static
    {
        return $this->state(fn (array $attributes) => [
            'role_id' => Role::where('name', 'admin')->first()?->id ?? 1,
        ]);
    }

    /**
     * Create a director user.
     */
    public function director(): static
    {
        return $this->state(fn (array $attributes) => [
            'role_id' => Role::where('name', 'director')->first()?->id ?? 2,
        ]);
    }

    /**
     * Create a teacher user.
     */
    public function teacher(): static
    {
        return $this->state(fn (array $attributes) => [
            'role_id' => Role::where('name', 'teacher')->first()?->id ?? 3,
        ]);
    }

    /**
     * Create a student user.
     */
    public function student(): static
    {
        return $this->state(fn (array $attributes) => [
            'role_id' => Role::where('name', 'student')->first()?->id ?? 4,
        ]);
    }

    /**
     * Create a parent user.
     */
    public function parent(): static
    {
        return $this->state(fn (array $attributes) => [
            'role_id' => Role::where('name', 'parent')->first()?->id ?? 5,
        ]);
    }

    /**
     * Create an accountant user.
     */
    public function accountant(): static
    {
        return $this->state(fn (array $attributes) => [
            'role_id' => Role::where('name', 'accountant')->first()?->id ?? 6,
        ]);
    }
}
