<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddMediaToCollectionRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserCollectionController extends Controller
{
    /**
     * Display the media collection owned by a specific user.
     * Eager loads the mediaCollection relationship.
     */
    public function index(Request $request, User $user): AnonymousResourceCollection|JsonResponse
    {
        if ($request->user()?->id !== $user->id) {
            return response()->json([
                'message' => 'Forbidden. You can only view your own collection.',
            ], 403);
        }

        // Eager load mediaCollection
        $user->load('mediaCollection');

        return MediaResource::collection($user->mediaCollection);
    }

    /**
     * Add a media item to the user's personal collection.
     * Custom action: attaches relationship to the pivot table.
     * Prevents duplicate additions (returns 422 if already present).
     */
    public function store(AddMediaToCollectionRequest $request, User $user): JsonResponse
    {
        if ($request->user()?->id !== $user->id) {
            return response()->json([
                'message' => 'Forbidden. You can only modify your own collection.',
            ], 403);
        }

        $mediaId = (int) $request->validated('media_id');

        // Check if the user already added this media item (Scenario: Failure path duplicate)
        if ($user->mediaCollection()->where('media_id', $mediaId)->exists()) {
            return response()->json([
                'message' => 'Media is already in this user\'s collection.',
                'errors' => [
                    'media_id' => ['The specified media has already been added to this collection.']
                ]
            ], 422);
        }

        // Attach relationship with timestamp
        $user->mediaCollection()->attach($mediaId);

        $media = Media::find($mediaId);

        return response()->json([
            'message' => "'{$media->title}' was successfully added to {$user->name}'s collection.",
            'data' => new UserResource($user->fresh(['mediaCollection'])),
        ], 201);
    }

    /**
     * Remove a media item from the user's personal collection.
     * Custom action: detaches relationship from the pivot table.
     */
    public function destroy(Request $request, User $user, Media $medium): JsonResponse
    {
        if ($request->user()?->id !== $user->id) {
            return response()->json([
                'message' => 'Forbidden. You can only modify your own collection.',
            ], 403);
        }

        // Check if media exists in user's collection
        if (! $user->mediaCollection()->where('media_id', $medium->id)->exists()) {
            return response()->json([
                'message' => "'{$medium->title}' is not found in {$user->name}'s collection.",
            ], 404);
        }

        // Detach relationship
        $user->mediaCollection()->detach($medium->id);

        return response()->json([
            'message' => "'{$medium->title}' was successfully removed from {$user->name}'s collection.",
        ], 200);
    }
}
