<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Enums\UserRole;
use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\Api\V1\Public\EducationResource;
use App\Http\Resources\Api\V1\Public\ExperienceResource;
use App\Http\Resources\Api\V1\Public\ProfileResource;
use App\Http\Resources\Api\V1\Public\SkillResource;
use App\Http\Resources\Api\V1\Public\SocialLinkResource;
use App\Http\Resources\Api\V1\Public\TechnologyResource;
use App\Models\ContactMessage;
use App\Models\Education;
use App\Models\Experience;
use App\Models\Profile;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Technology;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PortfolioController extends ApiController
{
    public function profile(Request $request): JsonResponse
    {
        $profile = Profile::with('user')->whereHas('user', fn ($q) => $q->where('role', UserRole::Admin))->first();

        if (! $profile) {
            return $this->success(data: null, message: 'Profile not found.');
        }

        return $this->success(new ProfileResource($profile));
    }

    public function skills(Request $request): JsonResponse
    {
        $skills = Skill::query()
            ->when($request->boolean('featured'), fn ($q) => $q->where('is_featured', true))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return $this->success(SkillResource::collection($skills));
    }

    public function technologies(): JsonResponse
    {
        $technologies = Technology::orderBy('sort_order')->orderBy('id')->get();

        return $this->success(TechnologyResource::collection($technologies));
    }

    public function experiences(): JsonResponse
    {
        $experiences = Experience::orderBy('sort_order')->orderByDesc('start_date')->get();

        return $this->success(ExperienceResource::collection($experiences));
    }

    public function educations(): JsonResponse
    {
        $educations = Education::orderBy('sort_order')->orderByDesc('end_year')->get();

        return $this->success(EducationResource::collection($educations));
    }

    public function socialLinks(): JsonResponse
    {
        $links = SocialLink::where('is_active', true)->orderBy('sort_order')->orderBy('id')->get();

        return $this->success(SocialLinkResource::collection($links));
    }

    public function settings(): JsonResponse
    {
        $settings = SiteSetting::pluck('value', 'key');

        return $this->success($settings);
    }

    public function contact(Request $request): JsonResponse
    {
        $validated = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'subject' => ['nullable', 'string', 'max:255'],
            'message' => ['required', 'string', 'max:5000'],
        ])->validate();

        ContactMessage::create($validated);

        return $this->success(message: 'Message sent successfully.', status: 201);
    }
}
