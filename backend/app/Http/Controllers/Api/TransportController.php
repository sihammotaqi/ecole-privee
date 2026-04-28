<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Bus;
use App\Models\Route;
use App\Models\BusAssignment;
use App\Models\BusEnrollment;
use App\Models\BusLocation;
use App\Http\Resources\BusResource;
use App\Http\Resources\RouteResource;
use Illuminate\Http\JsonResponse;

class TransportController extends Controller
{
    /**
     * Get all assignments.
     */
    public function assignments(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => BusAssignment::with(['bus', 'route', 'teacher'])->get()
        ]);
    }

    /**
     * Get all enrollments.
     */
    public function enrollments(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => BusEnrollment::with(['bus', 'route', 'student.user'])->get()
        ]);
    }

    /**
     * Update bus.
     */
    public function updateBus(Request $request, Bus $bus): JsonResponse
    {
        $bus->update($request->all());
        return response()->json([
            'status' => 'success',
            'message' => 'Bus mis à jour',
            'data' => new BusResource($bus)
        ]);
    }

    /**
     * Update route.
     */
    public function updateRoute(Request $request, Route $route): JsonResponse
    {
        $route->update($request->all());
        return response()->json([
            'status' => 'success',
            'message' => 'Route mise à jour',
            'data' => new RouteResource($route)
        ]);
    }

    /**
     * Delete bus.
     */
    public function destroyBus(Bus $bus): JsonResponse
    {
        $bus->delete();
        return response()->json(['status' => 'success', 'message' => 'Bus supprimé']);
    }

    /**
     * Delete route.
     */
    public function destroyRoute(Route $route): JsonResponse
    {
        $route->delete();
        return response()->json(['status' => 'success', 'message' => 'Route supprimée']);
    }

    /**
     * Assign teacher/bus/route.
     */
    public function storeAssignment(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'bus_id' => 'required|exists:buses,id',
            'route_id' => 'required|exists:routes,id',
            'teacher_id' => 'required|exists:teachers,id',
            'status' => 'nullable|in:active,inactive',
        ]);

        $assignment = BusAssignment::create($validated);
        return response()->json(['status' => 'success', 'data' => $assignment], 201);
    }
    /**
     * Get all buses.
     */
    public function buses(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => BusResource::collection(Bus::all())
        ]);
    }

    /**
     * Get all routes.
     */
    public function routes(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => RouteResource::collection(Route::with('stops')->get())
        ]);
    }

    /**
     * Store a new bus.
     */
    public function storeBus(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'bus_number' => 'required|string|max:20|unique:buses,bus_number',
            'plate_number' => 'required|string|max:20|unique:buses,plate_number',
            'capacity' => 'required|integer|min:1',
            'model' => 'nullable|string|max:50',
            'status' => 'nullable|in:active,maintenance,inactive',
        ]);

        $bus = Bus::create($validated);
        return response()->json([
            'status' => 'success',
            'message' => 'Bus créé avec succès',
            'data' => new BusResource($bus)
        ], 201);
    }

    /**
     * Store a new route.
     */
    public function storeRoute(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'start_location' => 'required|string|max:150',
            'end_location' => 'required|string|max:150',
            'status' => 'nullable|in:active,inactive',
        ]);

        $route = Route::create($validated);
        return response()->json([
            'status' => 'success',
            'message' => 'Route créée avec succès',
            'data' => new RouteResource($route)
        ], 201);
    }

    /**
     * Update bus location.
     */
    public function updateBusLocation(Request $request, Bus $bus): JsonResponse
    {
        $validated = $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'speed' => 'nullable|numeric',
            'heading' => 'nullable|numeric',
        ]);

        $bus->location()->updateOrCreate(
            ['bus_id' => $bus->id],
            $validated
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Localisation mise à jour'
        ]);
    }

    /**
     * Get bus location.
     */
    public function busLocation(Bus $bus): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $bus->location
        ]);
    }

    /**
     * Get students assigned to a bus.
     */
    public function busStudents(Bus $bus): JsonResponse
    {
        $students = $bus->enrollments()->with('student.user')->get()->pluck('student');
        return response()->json([
            'status' => 'success',
            'data' => $students
        ]);
    }
}
