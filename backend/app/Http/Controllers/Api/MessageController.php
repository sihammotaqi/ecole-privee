<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class MessageController extends Controller
{
    /**
     * Display a listing of messages (Inbox).
     */
    public function index(): JsonResponse
    {
        $messages = Message::where('receiver_id', auth()->id())
            ->with('sender')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $messages
        ]);
    }

    /**
     * Display sent messages.
     */
    public function sent(): JsonResponse
    {
        $messages = Message::where('sender_id', auth()->id())
            ->with('receiver')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $messages
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'receiver_id' => 'required|exists:users,id',
            'subject' => 'required|string|max:150',
            'content' => 'required|string',
        ]);

        $validated['sender_id'] = auth()->id();
        $message = Message::create($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Message envoyé avec succès',
            'data' => $message
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Message $message): JsonResponse
    {
        if ($message->sender_id !== auth()->id() && $message->receiver_id !== auth()->id()) {
            return response()->json(['status' => 'error', 'message' => 'Accès non autorisé'], 403);
        }

        if ($message->receiver_id === auth()->id() && !$message->read_at) {
            $message->update(['read_at' => now()]);
        }

        return response()->json([
            'status' => 'success',
            'data' => $message->load(['sender', 'receiver'])
        ]);
    }

    /**
     * Mark message as read.
     */
    public function markAsRead(Message $message): JsonResponse
    {
        if ($message->receiver_id !== auth()->id()) {
            return response()->json(['status' => 'error', 'message' => 'Accès non autorisé'], 403);
        }

        $message->update(['read_at' => now()]);
        return response()->json([
            'status' => 'success',
            'message' => 'Message marqué comme lu'
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Message $message): JsonResponse
    {
        if ($message->sender_id !== auth()->id() && $message->receiver_id !== auth()->id()) {
            return response()->json(['status' => 'error', 'message' => 'Accès non autorisé'], 403);
        }

        $message->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Message supprimé avec succès'
        ]);
    }
}
