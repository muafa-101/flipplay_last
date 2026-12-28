<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Requests\UploadMediaThumbnailRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class CreatorStudioController extends Controller
{
    /**
     * Display media items owned by the authenticated creator.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = $request->user()->createdMedia();

        if ($request->filled('title')) {
            $query->where('title', 'like', '%' . $request->query('title') . '%');
        }

        if ($request->filled('type')) {
            $query->where('type', $request->query('type'));
        }

        if ($request->filled('genre')) {
            $query->where('genre', $request->query('genre'));
        }

        return MediaResource::collection($query->latest()->get());
    }

    /**
     * Store a new media item in Creator Studio (supports optional thumbnail upload).
     */
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = collect($request->validated())->except('thumbnail')->toArray();
        $data['user_id'] = $request->user()->id;

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail_path'] = $this->storeThumbnail($request->file('thumbnail'));
        }

        $media = Media::create($data);

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display a specific media item owned by the authenticated creator.
     */
    public function show(Request $request, Media $medium): MediaResource|JsonResponse
    {
        if ($forbidden = $this->ensureOwnership($request, $medium)) {
            return $forbidden;
        }

        return new MediaResource($medium->load('creator'));
    }

    /**
     * Update a media item owned by the authenticated creator.
     */
    public function update(UpdateMediaRequest $request, Media $medium): JsonResponse
    {
        if ($forbidden = $this->ensureOwnership($request, $medium)) {
            return $forbidden;
        }

        $data = collect($request->validated())->except('thumbnail')->toArray();

        if ($request->hasFile('thumbnail')) {
            $this->deleteThumbnailIfExists($medium->thumbnail_path);
            $data['thumbnail_path'] = $this->storeThumbnail($request->file('thumbnail'));
        }

        $medium->update($data);

        return (new MediaResource($medium->fresh()))
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Delete a media item owned by the authenticated creator.
     */
    public function destroy(Request $request, Media $medium): JsonResponse
    {
        if ($forbidden = $this->ensureOwnership($request, $medium)) {
            return $forbidden;
        }

        $this->deleteThumbnailIfExists($medium->thumbnail_path);
        $medium->delete();

        return response()->json([
            'message' => 'Media successfully deleted from Creator Studio.',
        ], 200);
    }

    /**
     * Upload or replace the thumbnail image for a creator's media item.
     */
    public function uploadThumbnail(UploadMediaThumbnailRequest $request, Media $medium): JsonResponse
    {
        if ($forbidden = $this->ensureOwnership($request, $medium)) {
            return $forbidden;
        }

        $this->deleteThumbnailIfExists($medium->thumbnail_path);
        $path = $this->storeThumbnail($request->file('thumbnail'));

        $medium->update(['thumbnail_path' => $path]);
        $medium->refresh();

        return response()->json([
            'message' => 'Thumbnail uploaded successfully.',
            'thumbnail_url' => $medium->thumbnail_url,
            'data' => new MediaResource($medium),
        ], 200);
    }

    /**
     * Ensure the authenticated creator owns the target media item.
     */
    protected function ensureOwnership(Request $request, Media $medium): ?JsonResponse
    {
        if ($medium->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Forbidden. You can only manage media that you created.',
            ], 403);
        }

        return null;
    }

    /**
     * Store an uploaded thumbnail file on the public disk.
     */
    protected function storeThumbnail(UploadedFile $file): string
    {
        return $file->store('thumbnails', 'public');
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
