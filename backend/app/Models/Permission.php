<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Permission\Models\Permission as SpatiePermission;

class Permission extends SpatiePermission
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'display_name',
        'description',
        'module',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    // NOTE: Do NOT override roles() here.
    // Spatie's parent SpatiePermission already defines it correctly using the
    // 'role_has_permissions' pivot table from config/permission.php.
    // Overriding it with 'role_permission' was breaking all permission checks.

    /**
     * Scope a query to filter by module.
     *
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @param string $module
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeModule($query, $module)
    {
        return $query->where('module', $module);
    }

    /**
     * Scope a query to only include permissions for a specific resource.
     *
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @param string $resource
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeForResource($query, $resource)
    {
        return $query->where('name', 'like', "{$resource}.%");
    }

    /**
     * Get the display label for the permission.
     *
     * @return string
     */
    public function getDisplayLabelAttribute(): string
    {
        return $this->display_name ?? $this->name;
    }

    /**
     * Get the action part of the permission name.
     *
     * @return string
     */
    public function getActionAttribute(): string
    {
        $parts = explode('.', $this->name);
        return end($parts);
    }

    /**
     * Get the resource part of the permission name.
     *
     * @return string
     */
    public function getResourceAttribute(): string
    {
        $parts = explode('.', $this->name);
        return $parts[0] ?? '';
    }

    /**
     * Get the icon for the permission action.
     *
     * @return string
     */
    public function getIconAttribute(): string
    {
        return match ($this->action) {
            'view' => 'eye',
            'create' => 'plus',
            'edit' => 'edit',
            'delete' => 'trash',
            'export' => 'download',
            'import' => 'upload',
            'approve' => 'check',
            'reject' => 'x',
            default => 'settings'
        };
    }

    /**
     * Check if this is a CRUD permission.
     *
     * @return bool
     */
    public function isCrudPermission(): bool
    {
        return in_array($this->action, ['view', 'create', 'edit', 'delete']);
    }

    /**
     * Get all available modules.
     *
     * @return array
     */
    public static function getModules(): array
    {
        return [
            'users' => 'Utilisateurs',
            'students' => 'Élèves',
            'teachers' => 'Enseignants',
            'parents' => 'Parents',
            'classes' => 'Classes',
            'subjects' => 'Matières',
            'grades' => 'Notes',
            'evaluations' => 'Évaluations',
            'schedules' => 'Emplois du temps',
            'attendance' => 'Présences',
            'finance' => 'Finances',
            'payments' => 'Paiements',
            'invoices' => 'Factures',
            'transport' => 'Transport',
            'buses' => 'Bus',
            'routes' => 'Itinéraires',
            'notifications' => 'Notifications',
            'messages' => 'Messages',
            'reports' => 'Rapports',
            'settings' => 'Paramètres',
        ];
    }

    /**
     * Get all available actions.
     *
     * @return array
     */
    public static function getActions(): array
    {
        return [
            'view' => 'Voir',
            'create' => 'Créer',
            'edit' => 'Modifier',
            'delete' => 'Supprimer',
            'export' => 'Exporter',
            'import' => 'Importer',
            'approve' => 'Approuver',
            'reject' => 'Rejeter',
            'send' => 'Envoyer',
            'receive' => 'Recevoir',
        ];
    }
}
