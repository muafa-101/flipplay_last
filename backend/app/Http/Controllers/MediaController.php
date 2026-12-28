<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    /**
     * Display a listing of the media.
     * Supports search by title (?title=...) and optional eager loading of users.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Media::query();

        // Search query filter: ?title=...
        if ($request->filled('title')) {
            $query->where('title', 'like', '%' . $request->query('title') . '%');
        }

        // Optional filter: ?type=...
        if ($request->filled('type')) {
            $query->where('type', $request->query('type'));
        }

        // Optional filter: ?genre=...
        if ($request->filled('genre')) {
            $query->where('genre', $request->query('genre'));
        }

        // Eager loading: include users if query parameter ?with_users=true
        if ($request->boolean('with_users')) {
            $query->with('users');
        }

        $mediaList = $query->latest()->get();

        return MediaResource::collection($mediaList);
    }

    /**
     * Store a newly created media in storage.
     * Validates input using StoreMediaRequest (returns 422 on failure).
     */
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = collect($request->validated())->except('thumbnail')->toArray();
        $data['user_id'] = $request->user()?->id;

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail_path'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display the specified media with eager loaded users relationship.
     */
    public function show(Media $medium): MediaResource
    {
        // Eager load related users who added this media to their collection
        $medium->load('users');

        return new MediaResource($medium);
    }

    /**
     * Update the specified media in storage.
     * Validates input using UpdateMediaRequest.
     */
    public function update(UpdateMediaRequest $request, Media $medium): JsonResponse
    {
        if ($forbidden = $this->ensureOwnership($request, $medium)) {
            return $forbidden;
        }

        $data = collect($request->validated())->except('thumbnail')->toArray();

        if ($request->hasFile('thumbnail')) {
            $this->deleteThumbnailIfExists($medium->thumbnail_path);
            $data['thumbnail_path'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $medium->update($data);

        return (new MediaResource($medium->fresh()))
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Remove the specified media from storage.
     */
    public function destroy(Request $request, Media $medium): JsonResponse
    {
        if ($forbidden = $this->ensureOwnership($request, $medium)) {
            return $forbidden;
        }

        $this->deleteThumbnailIfExists($medium->thumbnail_path);
        $medium->delete();

        return response()->json([
            'message' => 'Media successfully deleted from FlipPlay.',
        ], 200);
    }

    /**
     * Ensure the authenticated creator owns the target media item.
     */
    protected function ensureOwnership(Request $request, Media $medium): ?JsonResponse
    {
        if ($medium->user_id !== $request->user()?->id) {
            return response()->json([
                'message' => 'Forbidden. You can only manage media that you created.',
            ], 403);
        }

        return null;
    }

    /**
     * Delete an existing thumbnail file from the public disk.
     */
    protected function deleteThumbnailIfExists(?string $path): void
    {
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
