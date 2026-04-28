<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Level;
use App\Http\Requests\StoreLevelRequest;
use App\Http\Requests\UpdateLevelRequest;
use App\Http\Resources\LevelResource;
use Illuminate\Http\JsonResponse;

class LevelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $levels = Level::orderBy('order_index')->get();
        return response()->json([
            'status' => 'success',
            'data' => LevelResource::collection($levels)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreLevelRequest $request): JsonResponse
    {
        $level = Level::create($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Niveau créé avec succès',
            'data' => new LevelResource($level)
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Level $level): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => new LevelResource($level->load('classes'))
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateLevelRequest $request, Level $level): JsonResponse
    {
        $level->update($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Niveau mis à jour avec succès',
            'data' => new LevelResource($level)
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Level $level): JsonResponse
    {
        $level->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Niveau supprimé avec succès'
        ]);
    }
}
