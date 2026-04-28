<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use Illuminate\Support\Facades\Storage;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FileController extends Controller
{
    /**
     * Upload a file.
     */
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|max:10240', // 10MB max
            'folder' => 'nullable|string',
            'user_id' => 'nullable|exists:users,id',
        ]);

        $folder = $request->input('folder', 'uploads');
        $path = $request->file('file')->store($folder, 'public');

        return response()->json([
            'status' => 'success',
            'message' => 'Fichier téléchargé avec succès',
            'data' => [
                'path' => $path,
                'url' => Storage::url($path),
                'name' => $request->file('file')->getClientOriginalName(),
                'size' => $request->file('file')->getSize(),
                'mime_type' => $request->file('file')->getMimeType(),
            ]
        ], 201);
    }

    /**
     * Download a file.
     */
    public function download(Request $request): StreamedResponse|JsonResponse
    {
        $path = $request->input('path');

        if (!$path || !Storage::disk('public')->exists($path)) {
            return response()->json(['status' => 'error', 'message' => 'Fichier non trouvé'], 404);
        }

        return Storage::disk('public')->download($path);
    }

    /**
     * Delete a file.
     */
    public function destroy(Request $request): JsonResponse
    {
        $path = $request->input('path');

        if (!$path || !Storage::disk('public')->exists($path)) {
            return response()->json(['status' => 'error', 'message' => 'Fichier non trouvé'], 404);
        }

        Storage::disk('public')->delete($path);

        return response()->json([
            'status' => 'success',
            'message' => 'Fichier supprimé avec succès'
        ]);
    }
}
