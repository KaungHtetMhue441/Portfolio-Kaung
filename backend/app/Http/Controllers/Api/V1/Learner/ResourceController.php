<?php

namespace App\Http\Controllers\Api\V1\Learner;

use App\Http\Controllers\Api\V1\ApiController;
use App\Models\LessonResource;
use App\Services\EnrollmentService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ResourceController extends ApiController
{
    public function __construct(private readonly EnrollmentService $enrollmentService) {}

    /**
     * Authorized download of a lesson resource. Files are stored on the
     * private disk and streamed only after the access check passes.
     */
    public function download(Request $request, LessonResource $lessonResource): StreamedResponse
    {
        return $this->enrollmentService->downloadResource($request->user(), $lessonResource);
    }
}
