<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Notification;
use Illuminate\Http\JsonResponse;

class NotificationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $notifications = auth()->user()->notifications()->orderBy('created_at', 'desc')->get();
        return response()->json([
            'status' => 'success',
            'data' => $notifications
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'type' => 'required|string',
            'title' => 'required|string|max:150',
            'content' => 'required|string',
            'link' => 'nullable|string',
            'priority' => 'nullable|in:low,medium,high',
        ]);

        $notification = Notification::create($validated);
        return response()->json([
            'status' => 'success',
            'message' => 'Notification créée avec succès',
            'data' => $notification
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Notification $notification): JsonResponse
    {
        if ($notification->user_id !== auth()->id()) {
            return response()->json(['status' => 'error', 'message' => 'Accès non autorisé'], 403);
        }

        return response()->json([
            'status' => 'success',
            'data' => $notification
        ]);
    }

    /**
     * Mark notification as read.
     */
    public function markAsRead(Notification $notification): JsonResponse
    {
        if ($notification->user_id !== auth()->id()) {
            return response()->json(['status' => 'error', 'message' => 'Accès non autorisé'], 403);
        }

        $notification->update(['read_at' => now()]);
        return response()->json([
            'status' => 'success',
            'message' => 'Notification marquée comme lue'
        ]);
    }

    /**
     * Mark all notifications as read.
     */
    public function markAllAsRead(): JsonResponse
    {
        auth()->user()->unreadNotifications()->update(['read_at' => now()]);
        return response()->json([
            'status' => 'success',
            'message' => 'Toutes les notifications marquées comme lues'
        ]);
    }

    /**
     * Get unread notifications count.
     */
    public function unreadCount(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => ['count' => auth()->user()->unreadNotifications()->count()]
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Notification $notification): JsonResponse
    {
        if ($notification->user_id !== auth()->id()) {
            return response()->json(['status' => 'error', 'message' => 'Accès non autorisé'], 403);
        }

        $notification->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Notification supprimée avec succès'
        ]);
    }
}
