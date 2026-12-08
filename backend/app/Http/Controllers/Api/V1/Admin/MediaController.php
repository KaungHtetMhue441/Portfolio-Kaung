<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\MediaRequest;
use App\Http\Resources\Api\V1\Admin\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $media = Media::query()
            ->when($request->filled('collection'), fn ($q) => $q->where('collection', $request->string('collection')))
            ->when($request->filled('search'), fn ($q) => $q->where('filename', 'like', '%'.$request->string('search').'%'))
            ->latest()
            ->paginate($request->integer('per_page', 24));

        return $this->paginated(MediaResource::class, $media);
    }

    public function store(MediaRequest $request): JsonResponse
    {
        $file = $request->file('file');
        $path = $file->store('portfolio', 'public');

        $media = Media::create([
            'uploaded_by' => $request->user()->id,
            'disk' => 'public',
            'path' => $path,
            'filename' => $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'collection' => $request->validated('collection'),
            'alt_en' => $request->validated('alt_en'),
            'alt_mm' => $request->validated('alt_mm'),
        ]);

        return $this->success(new MediaResource($media), 'Media uploaded.', 201);
    }

    public function destroy(Media $media): JsonResponse
    {
        Storage::disk($media->disk)->delete($media->path);
        $media->delete();

        return $this->success(message: 'Media deleted.');
    }
}
