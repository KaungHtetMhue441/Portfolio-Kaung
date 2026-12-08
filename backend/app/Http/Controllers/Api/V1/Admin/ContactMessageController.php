<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactMessageController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $messages = ContactMessage::query()
            ->when($request->boolean('unread'), fn ($q) => $q->where('is_read', false))
            ->latest()
            ->paginate(min((int) $request->integer('per_page', 20), 100));

        return $this->paginated($messages);
    }

    public function update(Request $request, ContactMessage $message): JsonResponse
    {
        $validated = $request->validate(['is_read' => ['required', 'boolean']]);
        $message->update($validated);

        return $this->success($message->fresh(), 'Message updated.');
    }

    public function destroy(ContactMessage $message): JsonResponse
    {
        $message->delete();

        return $this->success(message: 'Message deleted.');
    }
}
