<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\LessonResourceRequest;
use App\Http\Resources\Api\V1\Admin\LessonMaterialResource;
use App\Models\LessonResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class LessonMaterialController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $resources = LessonResource::query()
            ->when($request->filled('lesson_id'), fn ($q) => $q->where('lesson_id', $request->integer('lesson_id')))
            ->orderBy('lesson_id')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 50));

        return $this->paginated(LessonMaterialResource::class, $resources);
    }

    public function store(LessonResourceRequest $request): JsonResponse
    {
        $data = $request->validated();
        $type = $data['type'];

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $data['file_path'] = $file->store('lesson-resources', 'local');
            $data['original_name'] = $file->getClientOriginalName();
            $data['mime_type'] = $file->getMimeType();
            $data['file_size'] = $file->getSize();
        }

        $resource = LessonResource::create($data);

        return $this->success(new LessonMaterialResource($resource), 'Resource created.', 201);
    }

    public function update(LessonResourceRequest $request, LessonResource $lessonResource): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('file')) {
            if ($lessonResource->file_path) {
                Storage::disk('local')->delete($lessonResource->file_path);
            }
            $file = $request->file('file');
            $data['file_path'] = $file->store('lesson-resources', 'local');
            $data['original_name'] = $file->getClientOriginalName();
            $data['mime_type'] = $file->getMimeType();
            $data['file_size'] = $file->getSize();
        }

        $lessonResource->update($data);

        return $this->success(new LessonMaterialResource($lessonResource->fresh()), 'Resource updated.');
    }

    public function destroy(LessonResource $lessonResource): JsonResponse
    {
        if ($lessonResource->file_path) {
            Storage::disk('local')->delete($lessonResource->file_path);
        }
        $lessonResource->delete();

        return $this->success(message: 'Resource deleted.');
    }
}
