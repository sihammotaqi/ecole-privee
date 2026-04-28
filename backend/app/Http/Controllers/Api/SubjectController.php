<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Subject;
use App\Http\Requests\StoreSubjectRequest;
use App\Http\Requests\UpdateSubjectRequest;
use App\Http\Resources\SubjectResource;
use Illuminate\Http\JsonResponse;

class SubjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $subjects = Subject::all();
        return response()->json([
            'status' => 'success',
            'data' => SubjectResource::collection($subjects)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreSubjectRequest $request): JsonResponse
    {
        $subject = Subject::create($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Matière créée avec succès',
            'data' => new SubjectResource($subject)
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Subject $subject): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => new SubjectResource($subject)
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateSubjectRequest $request, Subject $subject): JsonResponse
    {
        $subject->update($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Matière mise à jour avec succès',
            'data' => new SubjectResource($subject)
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Subject $subject): JsonResponse
    {
        $subject->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Matière supprimée avec succès'
        ]);
    }
}
