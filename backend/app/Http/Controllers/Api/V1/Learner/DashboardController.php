<?php

namespace App\Http\Controllers\Api\V1\Learner;

use App\Http\Controllers\Api\V1\ApiController;
use App\Services\EnrollmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends ApiController
{
    public function __construct(private readonly EnrollmentService $enrollmentService) {}

    public function index(Request $request): JsonResponse
    {
        return $this->success($this->enrollmentService->dashboardStats($request->user()));
    }
}
