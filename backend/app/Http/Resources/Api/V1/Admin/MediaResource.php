<?php

namespace App\Http\Resources\Api\V1\Admin;

use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'disk' => $this->disk,
            'path' => $this->path,
            'url' => MediaUrl::url($this->path, $this->disk),
            'filename' => $this->filename,
            'mime_type' => $this->mime_type,
            'size' => $this->size,
            'collection' => $this->collection,
            'alt_en' => $this->alt_en,
            'alt_mm' => $this->alt_mm,
            'created_at' => $this->created_at,
        ];
    }
}
