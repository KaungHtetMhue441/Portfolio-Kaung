<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('blog_categories')->nullOnDelete();
            $table->string('title_en');
            $table->string('title_mm')->nullable();
            $table->string('slug')->unique();
            $table->string('excerpt_en')->nullable();
            $table->string('excerpt_mm')->nullable();
            $table->longText('content_en')->nullable();
            $table->longText('content_mm')->nullable();
            $table->string('cover_image')->nullable();
            $table->string('seo_title_en')->nullable();
            $table->string('seo_title_mm')->nullable();
            $table->string('seo_description_en', 500)->nullable();
            $table->string('seo_description_mm', 500)->nullable();
            $table->string('status', 20)->default('draft')->index();
            $table->timestamp('published_at')->nullable()->index();
            $table->unsignedBigInteger('views')->default(0);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
