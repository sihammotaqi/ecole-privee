use App\Models\EvaluationType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EvaluationTypeController extends Controller
{
/**
* Display a listing of the resource.
*/
public function index(): JsonResponse
{
return response()->json([
'status' => 'success',
'data' => EvaluationType::all()
]);
}

/**
* Store a newly created resource in storage.
*/
public function store(Request $request): JsonResponse
{
$validated = $request->validate([
'name' => 'required|string|max:50|unique:evaluation_types,name',
'code' => 'required|string|max:20|unique:evaluation_types,code',
'default_weight' => 'required|numeric|min:0|max:100',
'description' => 'nullable|string',
]);

$evaluationType = EvaluationType::create($validated);
return response()->json([
'status' => 'success',
'message' => 'Type d\'évaluation créé avec succès',
'data' => $evaluationType
], 201);
}

/**
* Display the specified resource.
*/
public function show(EvaluationType $evaluationType): JsonResponse
{
return response()->json([
'status' => 'success',
'data' => $evaluationType
]);
}

/**
* Update the specified resource in storage.
*/
public function update(Request $request, EvaluationType $evaluationType): JsonResponse
{
$validated = $request->validate([
'name' => 'sometimes|required|string|max:50|unique:evaluation_types,name,' . $evaluationType->id,
'code' => 'sometimes|required|string|max:20|unique:evaluation_types,code,' . $evaluationType->id,
'default_weight' => 'sometimes|required|numeric|min:0|max:100',
'description' => 'nullable|string',
]);

$evaluationType->update($validated);
return response()->json([
'status' => 'success',
'message' => 'Type d\'évaluation mis à jour avec succès',
'data' => $evaluationType
]);
}

/**
* Remove the specified resource from storage.
*/
public function destroy(EvaluationType $evaluationType): JsonResponse
{
$evaluationType->delete();
return response()->json([
'status' => 'success',
'message' => 'Type d\'évaluation supprimé avec succès'
]);
}
}