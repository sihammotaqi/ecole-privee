<?php

namespace Database\Seeders;

use App\Models\Bus;
use App\Models\BusAssignment;
use App\Models\BusEnrollment;
use App\Models\Route;
use App\Models\RouteStop;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Database\Seeder;

class TransportSeeder extends Seeder
{
    public function run(): void
    {
        // ─── 1. Buses ─────────────────────────────────────────────────────────
        $busesData = [
            ['bus_number' => 'BUS-001', 'license_plate' => 'A-12345-BE', 'capacity' => 40, 'status' => 'active'],
            ['bus_number' => 'BUS-002', 'license_plate' => 'B-23456-CA', 'capacity' => 35, 'status' => 'active'],
            ['bus_number' => 'BUS-003', 'license_plate' => 'C-34567-MA', 'capacity' => 45, 'status' => 'active'],
            ['bus_number' => 'BUS-004', 'license_plate' => 'D-45678-RA', 'capacity' => 30, 'status' => 'maintenance'],
            ['bus_number' => 'BUS-005', 'license_plate' => 'E-56789-FE', 'capacity' => 40, 'status' => 'active'],
        ];

        foreach ($busesData as $bus) {
            Bus::firstOrCreate(['bus_number' => $bus['bus_number']], $bus);
        }

        // ─── 2. Routes ────────────────────────────────────────────────────────
        $routesData = [
            ['name' => 'Route Nord',      'start_location' => 'Quartier Maarif',  'end_location' => 'École Privée',
             'stops' => ['Hay Riad', 'Avenue Hassan II', 'Place Mohammed V']],
            ['name' => 'Route Sud',       'start_location' => 'Hay Hassani',      'end_location' => 'École Privée',
             'stops' => ['Bouchentouf', 'Derb Sultan', 'Quartier des Hôpitaux']],
            ['name' => 'Route Est',       'start_location' => 'Ain Chock',        'end_location' => 'École Privée',
             'stops' => ['Lissasfa', 'Sidi Moumen', 'Bernoussi']],
            ['name' => 'Route Ouest',     'start_location' => 'Anfa',             'end_location' => 'École Privée',
             'stops' => ['Ain Diab', 'Corniche', 'Centre Ville']],
            ['name' => 'Route Centre',    'start_location' => 'Médina',           'end_location' => 'École Privée',
             'stops' => ['Marché Central', 'Bd Mohammed V', 'Gare Casa-Port']],
        ];

        $buses = Bus::all()->values();

        foreach ($routesData as $idx => $routeData) {
            $route = Route::firstOrCreate(
                ['name' => $routeData['name']],
                [
                    'start_location' => $routeData['start_location'],
                    'end_location'   => $routeData['end_location'],
                ]
            );

            // Create stops
            foreach ($routeData['stops'] as $stopIdx => $stopName) {
                RouteStop::firstOrCreate(
                    ['route_id' => $route->id, 'name' => $stopName],
                    [
                        'order_index' => $stopIdx + 1,
                        'latitude'    => 33.5731 + ($stopIdx * 0.01),
                        'longitude'   => -7.5898 + ($stopIdx * 0.01),
                    ]
                );
            }

            // Assign a bus to this route
            if (isset($buses[$idx]) && $buses[$idx]->status === 'active') {
                $driver = \App\Models\Driver::skip($idx)->first();
                if ($driver) {
                    BusAssignment::firstOrCreate(
                        ['bus_id' => $buses[$idx]->id, 'route_id' => $route->id],
                        ['driver_id' => $driver->id, 'academic_year' => config('school.academic_year', '2025-2026'), 'status' => 'active']
                    );
                }
            }
        }

        // ─── 3. Enroll students in buses ─────────────────────────────────────
        $activeRoutes = Route::all();
        $students     = Student::all()->values();

        foreach ($students->take(20) as $idx => $student) {
            $route = $activeRoutes[$idx % $activeRoutes->count()];
            $bus   = $buses[$idx % $buses->count()];

            if ($bus && $route) {
                BusEnrollment::firstOrCreate(
                    ['student_id' => $student->id, 'bus_id' => $bus->id],
                    [
                        'route_id' => $route->id,
                        'academic_year' => config('school.academic_year', '2025-2026'),
                        'status'   => 'active',
                    ]
                );
            }
        }

        $this->command->info('  ✓ Transport: 5 bus, 5 routes, 20 élèves inscrits');
    }
}
