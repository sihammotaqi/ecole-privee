<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Evaluation;
use App\Http\Requests\StoreEvaluationRequest;
use App\Http\Requests\UpdateEvaluationRequest;
use App\Http\Resources\EvaluationResource;
use App\Http\Resources\GradeResource;
use Illuminate\Http\JsonResponse;

class EvaluationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $evaluations = Evaluation::with(['academicClass', 'subject', 'type'])->get();
        return response()->json([
            'status' => 'success',
            'data' => EvaluationResource::collection($evaluations)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreEvaluationRequest $request): JsonResponse
    {
        $evaluation = Evaluation::create($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Évaluation créée avec succès',
            'data' => new EvaluationResource($evaluation)
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Evaluation $evaluation): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => new EvaluationResource($evaluation->load(['academicClass', 'subject', 'teacher', 'type', 'grades.student.user']))
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateEvaluationRequest $request, Evaluation $evaluation): JsonResponse
    {
        $evaluation->update($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Évaluation mise à jour avec succès',
            'data' => new EvaluationResource($evaluation)
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Evaluation $evaluation): JsonResponse
    {
        $evaluation->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Évaluation supprimée avec succès'
        ]);
    }

    /**
     * Publish the evaluation.
     */
    public function publish(Evaluation $evaluation): JsonResponse
    {
        $evaluation->update(['status' => 'published']);
        return response()->json([
            'status' => 'success',
            'message' => 'Évaluation publiée'
        ]);
    }

    /**
     * Get grades for this evaluation.
     */
    public function grades(Evaluation $evaluation): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => GradeResource::collection($evaluation->grades()->with('student.user')->get())
        ]);
    }

    /**
     * Store bulk grades for this evaluation.
     */
    public function storeGrades(Request $request, Evaluation $evaluation): JsonResponse
    {
        $request->validate([
            'grades' => 'required|array',
            'grades.*.student_id' => 'required|exists:students,id',
            'grades.*.points_obtained' => 'required|numeric|min:0|max:' . $evaluation->max_points,
            'grades.*.comments' => 'nullable|string',
        ]);

        foreach ($request->grades as $gradeData) {
            $evaluation->grades()->updateOrCreate(
                ['student_id' => $gradeData['student_id']],
                [
                    'points_obtained' => $gradeData['points_obtained'],
                    'comments' => $gradeData['comments'] ?? null,
                    'status' => 'graded',
                    'graded_by' => auth()->id(),
                ]
            );
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Notes enregistrées avec succès'
        ]);
    }
}
