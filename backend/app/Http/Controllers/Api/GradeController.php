<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Grade;
use App\Models\Evaluation;
use App\Models\Student;
use App\Http\Requests\StoreGradeRequest;
use App\Http\Requests\UpdateGradeRequest;
use App\Http\Resources\GradeResource;
use Illuminate\Http\JsonResponse;

class GradeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $grades = Grade::with(['evaluation.subject', 'student.user'])->get();
        return response()->json([
            'status' => 'success',
            'data' => GradeResource::collection($grades)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreGradeRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['graded_by'] = auth()->id();

        $grade = Grade::create($data);
        return response()->json([
            'status' => 'success',
            'message' => 'Note enregistrée avec succès',
            'data' => new GradeResource($grade)
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Grade $grade): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => new GradeResource($grade->load(['evaluation.subject', 'student.user', 'gradedBy']))
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateGradeRequest $request, Grade $grade): JsonResponse
    {
        $grade->update($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Note mise à jour avec succès',
            'data' => new GradeResource($grade)
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Grade $grade): JsonResponse
    {
        $grade->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Note supprimée avec succès'
        ]);
    }

    /**
     * Bulk store grades.
     */
    public function bulkStore(Request $request): JsonResponse
    {
        $request->validate([
            'evaluation_id' => 'required|exists:evaluations,id',
            'grades' => 'required|array',
            'grades.*.student_id' => 'required|exists:students,id',
            'grades.*.points_obtained' => 'required|numeric|min:0',
            'grades.*.comments' => 'nullable|string',
        ]);

        $evaluation = Evaluation::findOrFail($request->evaluation_id);

        foreach ($request->grades as $gradeData) {
            Grade::updateOrCreate(
                [
                    'evaluation_id' => $request->evaluation_id,
                    'student_id' => $gradeData['student_id']
                ],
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
            'message' => 'Notes groupées enregistrées avec succès'
        ]);
    }

    /**
     * Get grades for a specific student.
     */
    public function studentGrades(Student $student): JsonResponse
    {
        $grades = $student->grades()->with(['evaluation.subject', 'evaluation.type'])->get();
        return response()->json([
            'status' => 'success',
            'data' => GradeResource::collection($grades)
        ]);
    }

    /**
     * Get grades for a specific class and subject.
     */
    public function classSubjectGrades($class_id, $subject_id): JsonResponse
    {
        $grades = Grade::whereHas('evaluation', function ($query) use ($class_id, $subject_id) {
            $query->where('class_id', $class_id)->where('subject_id', $subject_id);
        })->with(['student.user', 'evaluation'])->get();

        return response()->json([
            'status' => 'success',
            'data' => GradeResource::collection($grades)
        ]);
    }

    /**
     * Get grades for a specific evaluation.
     */
    public function evaluationGrades(Evaluation $evaluation): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => GradeResource::collection($evaluation->grades()->with('student.user')->get())
        ]);
    }
}
