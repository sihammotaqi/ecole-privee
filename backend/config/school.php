<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Academic Year Configuration
    |--------------------------------------------------------------------------
    */
    'academic_year' => env('CURRENT_ACADEMIC_YEAR', '2025-2026'),
    'semester'      => env('SEMESTER', 'first'),

    /*
    |--------------------------------------------------------------------------
    | Frontend URL
    |--------------------------------------------------------------------------
    | Used in email notifications for building password reset / verify URLs
    */
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:3000'),
];
