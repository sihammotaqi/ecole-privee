<?php

return [

    'models' => [
        /*
         * Use the custom app models so that your custom columns (display_name, module, etc.)
         * are accessible. These must implement Spatie's contracts.
         */
        'permission' => App\Models\Permission::class,
        'role'       => App\Models\Role::class,
    ],

    'table_names' => [
        'roles'                 => 'roles',
        'permissions'           => 'permissions',
        'model_has_permissions' => 'model_has_permissions',
        'model_has_roles'       => 'model_has_roles',
        'role_has_permissions'  => 'role_has_permissions',
    ],

    'column_names' => [
        'role_pivot_key'       => null, // default 'role_id'
        'permission_pivot_key' => null, // default 'permission_id'
        'model_morph_key'      => 'model_id',
        'team_foreign_key'     => 'team_id',
    ],

    'register_permission_check_method' => true,
    'register_octane_reset_listener'   => false,
    'events_enabled'                   => false,
    'teams'                            => false,
    'team_resolver'                    => Spatie\Permission\DefaultTeamResolver::class,
    'use_passport_client_credentials'  => false,

    /*
     * Show permission/role names in exception messages — useful for debugging.
     * Set both to false in production.
     */
    'display_permission_in_exception' => true,
    'display_role_in_exception'       => true,

    'enable_wildcard_permission' => false,

    'cache' => [
        'expiration_time' => DateInterval::createFromDateString('24 hours'),
        'key'   => 'spatie.permission.cache',
        'store' => 'default',
    ],
];
