<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\App;

class SystemController extends Controller
{
    /**
     * Get system information.
     */
    public function info(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => [
                'app_name' => config('app.name'),
                'version' => '1.0.0',
                'environment' => App::environment(),
                'laravel_version' => App::version(),
                'php_version' => PHP_VERSION,
                'timezone' => config('app.timezone'),
            ]
        ]);
    }

    /**
     * Check system health.
     */
    public function health(): JsonResponse
    {
        try {
            DB::connection()->getPdo();
            $db_status = 'connected';
        } catch (\Exception $e) {
            $db_status = 'disconnected';
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'database' => $db_status,
                'storage' => is_writable(storage_path()) ? 'writable' : 'not_writable',
                'cache' => 'working', // Simplified
            ]
        ]);
    }

    /**
     * Get system logs (Simple summary).
     */
    public function logs(): JsonResponse
    {
        // Placeholder for log summary
        return response()->json([
            'status' => 'success',
            'data' => [
                'latest_errors' => [],
            ]
        ]);
    }
}
