<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\ProfileRequest;
use App\Http\Resources\Api\V1\Admin\ProfileResource;
use App\Models\Profile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ProfileController extends ApiController
{
    /**
     * The public portfolio profile belongs to the admin (site owner) account.
     */
    private function siteProfile(): ?Profile
    {
        return Profile::whereHas('user', fn ($q) => $q->where('role', UserRole::Admin))->first();
    }

    public function show(): JsonResponse
    {
        $profile = $this->siteProfile()?->load('user');

        if (! $profile) {
            return $this->success(data: null, message: 'Profile not found.');
        }

        return $this->success(new ProfileResource($profile));
    }

    public function update(ProfileRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $name = $validated['name'];
        unset($validated['name']);

        $profile = DB::transaction(function () use ($validated, $name) {
            $admin = User::where('role', UserRole::Admin)->firstOrFail();
            $admin->update(['name' => $name]);

            return Profile::updateOrCreate(['user_id' => $admin->id], $validated)->load('user');
        });

        return $this->success(new ProfileResource($profile), 'Profile updated.');
    }
}
