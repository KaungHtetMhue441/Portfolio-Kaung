<?php

namespace Database\Seeders;

use App\Models\BlogCategory;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\CourseSection;
use App\Models\Education;
use App\Models\Experience;
use App\Models\Lesson;
use App\Models\LessonResource;
use App\Models\Post;
use App\Models\Profile;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Tag;
use App\Models\Technology;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@example.com')->first()
            ?? User::where('role', 'admin')->first()
            ?? User::factory()->admin()->create();

        $this->seedPortfolio($admin);
        $this->seedBlog($admin);
        $this->seedCourses();
        $this->seedSettings();
    }

    private function seedPortfolio(User $admin): void
    {
        Profile::updateOrCreate(
            ['user_id' => $admin->id],
            [
                'headline_en' => 'Full-Stack Developer',
                'headline_mm' => 'Full-Stack အက်ပ်လီကေးရှင်း ဖန်တီးသူ',
                'bio_en' => 'I build modern web applications with Laravel and Next.js, and teach what I learn through online courses.',
                'bio_mm' => 'Laravel နှင့် Next.js ဖြင့် ခေတ်မီဝဘ်အက်ပ်လီကေးရှင်းများ တည်ဆောက်ပြီး သင်တန်းများမှတစ်ဆင့် ဗဟုသုတမျှဝေပါသည်။',
                'location_en' => 'Yangon, Myanmar',
                'location_mm' => 'ရန်ကုန်၊ မြန်မာနိုင်ငံ',
                'website_url' => 'https://example.com',
            ]
        );

        $skills = collect([
            ['name_en' => 'Laravel', 'name_mm' => 'Laravel', 'icon' => 'laravel', 'level' => 5, 'is_featured' => true, 'sort_order' => 1],
            ['name_en' => 'React / Next.js', 'name_mm' => 'React / Next.js', 'icon' => 'react', 'level' => 4, 'is_featured' => true, 'sort_order' => 2],
            ['name_en' => 'PHP', 'name_mm' => 'PHP', 'icon' => 'php', 'level' => 5, 'is_featured' => true, 'sort_order' => 3],
            ['name_en' => 'TypeScript', 'name_mm' => 'TypeScript', 'icon' => 'typescript', 'level' => 4, 'is_featured' => false, 'sort_order' => 4],
            ['name_en' => 'MySQL', 'name_mm' => 'MySQL', 'icon' => 'mysql', 'level' => 4, 'is_featured' => false, 'sort_order' => 5],
            ['name_en' => 'UI/UX Design', 'name_mm' => 'UI/UX ဒီဇိုင်း', 'icon' => 'figma', 'level' => 3, 'is_featured' => false, 'sort_order' => 6],
        ])->map(fn ($s) => Skill::updateOrCreate(
            ['name_en' => $s['name_en']],
            $s
        ));

        collect([
            ['name' => 'Laravel', 'category_en' => 'Backend', 'category_mm' => 'Backend', 'icon' => 'laravel', 'sort_order' => 1],
            ['name' => 'Next.js', 'category_en' => 'Frontend', 'category_mm' => 'Frontend', 'icon' => 'nextjs', 'sort_order' => 2],
            ['name' => 'Tailwind CSS', 'category_en' => 'Frontend', 'category_mm' => 'Frontend', 'icon' => 'tailwind', 'sort_order' => 3],
            ['name' => 'Sanctum', 'category_en' => 'Backend', 'category_mm' => 'Backend', 'icon' => 'shield', 'sort_order' => 4],
            ['name' => 'PostgreSQL', 'category_en' => 'Database', 'category_mm' => 'ဒေတာဘေ့စ်', 'icon' => 'database', 'sort_order' => 5],
            ['name' => 'Docker', 'category_en' => 'DevOps', 'category_mm' => 'DevOps', 'icon' => 'docker', 'sort_order' => 6],
        ])->each(fn ($t) => Technology::updateOrCreate(['name' => $t['name']], $t));

        collect([
            ['platform' => 'GitHub', 'label_en' => 'GitHub', 'label_mm' => 'GitHub', 'url' => 'https://github.com/example', 'icon' => 'github', 'is_active' => true, 'sort_order' => 1],
            ['platform' => 'LinkedIn', 'label_en' => 'LinkedIn', 'label_mm' => 'LinkedIn', 'url' => 'https://linkedin.com/in/example', 'icon' => 'linkedin', 'is_active' => true, 'sort_order' => 2],
            ['platform' => 'Facebook', 'label_en' => 'Facebook', 'label_mm' => 'Facebook', 'url' => 'https://facebook.com/example', 'icon' => 'facebook', 'is_active' => true, 'sort_order' => 3],
            ['platform' => 'YouTube', 'label_en' => 'YouTube', 'label_mm' => 'YouTube', 'url' => 'https://youtube.com/@example', 'icon' => 'youtube', 'is_active' => true, 'sort_order' => 4],
        ])->each(fn ($s) => SocialLink::updateOrCreate(['platform' => $s['platform']], $s));

        collect([
            [
                'title_en' => 'Full-Stack Developer', 'title_mm' => 'Full-Stack အက်ပ်လီကေးရှင်း ဖန်တီးသူ',
                'company' => 'Tech Company', 'employment_type' => 'full-time',
                'location_en' => 'Yangon', 'location_mm' => 'ရန်ကုန်',
                'start_date' => '2023-01-01', 'is_current' => true,
                'description_en' => 'Building web applications and internal tools.',
                'description_mm' => 'ဝဘ်အက်ပ်လီကေးရှင်းများနှင့် internal tools များ တည်ဆောက်နေပါသည်။',
                'sort_order' => 1,
            ],
            [
                'title_en' => 'Junior Web Developer', 'title_mm' => 'Juniority ဝဘ်အက်ပ်လီကေးရှင်း ဖန်တီးသူ',
                'company' => 'Web Studio', 'employment_type' => 'full-time',
                'location_en' => 'Yangon', 'location_mm' => 'ရန်ကုန်',
                'start_date' => '2021-06-01', 'end_date' => '2022-12-31', 'is_current' => false,
                'description_en' => 'Developed client websites and learned modern frameworks.',
                'description_mm' => 'ဖောက်သည်များ၏ ဝဘ်ဆိုက်များကို ရေးသားပြီး ခေတ်မီ framework များကို လေ့လာခဲ့ပါသည်။',
                'sort_order' => 2,
            ],
        ])->each(fn ($e) => Experience::updateOrCreate(
            ['title_en' => $e['title_en'], 'company' => $e['company']],
            $e
        ));

        collect([
            [
                'degree_en' => 'Bachelor of Computer Science', 'degree_mm' => 'ကွန်ပျူတာသိပ္ပံဘွဲ့',
                'institution' => 'University of Computer Studies',
                'location_en' => 'Yangon', 'location_mm' => 'ရန်ကုန်',
                'start_year' => 2017, 'end_year' => 2021,
                'description_en' => 'Software engineering fundamentals.',
                'description_mm' => 'ဆော့ဖ်ဝဲလ်အင်ဂျင်နီယာ fundamentals များ။',
                'sort_order' => 1,
            ],
        ])->each(fn ($e) => Education::updateOrCreate(
            ['degree_en' => $e['degree_en'], 'institution' => $e['institution']],
            $e
        ));

        $projects = collect([
            [
                'title_en' => 'E-Commerce Platform', 'title_mm' => 'အီး-ကောမတ်စတော့',
                'slug' => 'ecommerce-platform',
                'summary_en' => 'A full-stack online store with cart, checkout, and order management.',
                'summary_mm' => 'စျေးဝယ်ခြင်း၊ checkout နှင့် order စီမံခန့်ခွဲမှု ပါဝင်သော full-stack အွန်လိုင်းစတော့။',
                'description_en' => '<p>Built with Laravel and Next.js. Features product catalog, shopping cart, payment integration, and an admin dashboard.</p>',
                'description_mm' => '<p>Laravel နှင့် Next.js ဖြင့် တည်ဆောက်ထားသည်။ ကုန်ပစ္စည်းစာရင်း၊ စျေးဝယ်ခြင်း၊ ငွေပေးချေမှုနှင့် admin dashboard များ ပါဝင်သည်။</p>',
                'live_url' => 'https://example.com/shop',
                'repo_url' => 'https://github.com/example/shop',
                'is_featured' => true, 'status' => 'published', 'sort_order' => 1,
            ],
            [
                'title_en' => 'Portfolio CMS', 'title_mm' => 'ပို့ဖိုလီယို CMS',
                'slug' => 'portfolio-cms',
                'summary_en' => 'This very website — a bilingual portfolio and learning platform.',
                'summary_mm' => 'ဤဝဘ်ဆိုက်ပင် — နှစ်ဘာသာ portfolio နှင့် သင်ယူရေးပလက်ဖောင်း။',
                'description_en' => '<p>Next.js frontend with next-intl, Laravel API backend with Sanctum auth.</p>',
                'description_mm' => '<p>Next.js frontend နှင့် Sanctum auth ပါသော Laravel API backend။</p>',
                'repo_url' => 'https://github.com/example/portfolio',
                'is_featured' => true, 'status' => 'published', 'sort_order' => 2,
            ],
            [
                'title_en' => 'Task Manager API', 'title_mm' => 'တာ့စ်ခ်မန်နေဂျာ API',
                'slug' => 'task-manager-api',
                'summary_en' => 'REST API for task management with teams and due dates.',
                'summary_mm' => 'အဖွဲ့များနှင့် သတ်မှတ်ရက်များ ပါဝင်သော task စီမံခန့်ခွဲမှု REST API။',
                'description_en' => '<p>A RESTful API built with Laravel, featuring teams, assignments, and notifications.</p>',
                'description_mm' => '<p>Laravel ဖြင့် တည်ဆောက်ထားသော RESTful API — အဖွဲ့များ၊ တာဝန်ပေးအပ်မှုများနှင့် အကြောင်းကြားချက်များ ပါဝင်သည်။</p>',
                'repo_url' => 'https://github.com/example/tasks',
                'is_featured' => false, 'status' => 'published', 'sort_order' => 3,
            ],
            [
                'title_en' => 'Weather Dashboard', 'title_mm' => 'ရာသီဥတု ဒက်ရှ်ဘုတ်',
                'slug' => 'weather-dashboard',
                'summary_en' => 'Real-time weather dashboard with forecasts and alerts.',
                'summary_mm' => 'အစီအစဉ်များနှင့် သတိပေးချက်များ ပါဝင်သော အချိန်နှင့်တပြေးညီ ရာသီဥတု ဒက်ရှ်ဘုတ်။',
                'is_featured' => false, 'status' => 'draft', 'sort_order' => 4,
            ],
        ])->map(fn ($p) => Project::updateOrCreate(['slug' => $p['slug']], $p));

        $techIds = Technology::pluck('id')->all();
        $skillIds = $skills->pluck('id')->all();
        foreach ($projects->take(3) as $i => $project) {
            $project->technologies()->sync(array_slice($techIds, 0, 3 + $i));
            $project->skills()->sync(array_slice($skillIds, 0, 2 + $i));
        }
    }

    private function seedBlog(User $author): void
    {
        $categories = collect([
            ['name_en' => 'Tutorials', 'name_mm' => 'သင်ခန်းစာများ', 'slug' => 'tutorials', 'sort_order' => 1],
            ['name_en' => 'Web Development', 'name_mm' => 'ဝဘ်ဖွံ့ဖြိုးရေး', 'slug' => 'web-development', 'sort_order' => 2],
        ])->map(fn ($c) => BlogCategory::updateOrCreate(['slug' => $c['slug']], $c));

        $tags = collect([
            ['name' => 'Laravel', 'slug' => 'laravel'],
            ['name' => 'Next.js', 'slug' => 'nextjs'],
            ['name' => 'PHP', 'slug' => 'php'],
            ['name' => 'Tutorial', 'slug' => 'tutorial'],
        ])->map(fn ($t) => Tag::updateOrCreate(['slug' => $t['slug']], $t));

        $posts = collect([
            [
                'title_en' => 'Getting Started with Laravel 13', 'title_mm' => 'Laravel 13 ဖြင့် စတင်ခြင်း',
                'slug' => 'getting-started-with-laravel-13',
                'category_id' => $categories[0]->id,
                'excerpt_en' => 'A beginner-friendly tour of Laravel 13 features and structure.',
                'excerpt_mm' => 'Laravel 13 ၏ အင်္ဂါရပ်များနှင့် ဖွဲ့စည်းပုံကို စတင်သူများအတွက် မိတ်ဆက်ခြင်း။',
                'content_en' => '<h2>Why Laravel?</h2><p>Laravel remains one of the most productive PHP frameworks.</p><h2>Installation</h2><p>Use Composer to create a new project.</p>',
                'content_mm' => '<h2>ဘာကြောင့် Laravel လဲ။</h2><p>Laravel သည် အလုပ်လုပ်ရ အလွယ်ဆုံး PHP framework တစ်ခု ဖြစ်သည်။</p>',
                'status' => 'published', 'published_at' => now()->subDays(5),
            ],
            [
                'title_en' => 'Building APIs with Sanctum', 'title_mm' => 'Sanctum ဖြင့် API များ တည်ဆောက်ခြင်း',
                'slug' => 'building-apis-with-sanctum',
                'category_id' => $categories[1]->id,
                'excerpt_en' => 'Cookie-based SPA authentication with Laravel Sanctum.',
                'excerpt_mm' => 'Laravel Sanctum ဖြင့် cookie-based SPA အထောက်အထားစိစစ်မှု။',
                'content_en' => '<p>Sanctum provides a simple authentication system for SPAs and APIs.</p>',
                'content_mm' => '<p>Sanctum သည် SPA နှင့် API များအတွက် ရိုးရှင်းသော အထောက်အထားစိစစ်မှုစနစ်ကို ပေးစွမ်းသည်။</p>',
                'status' => 'published', 'published_at' => now()->subDays(3),
            ],
            [
                'title_en' => 'Next.js App Router Tips', 'title_mm' => 'Next.js App Router အကြံပြုချက်များ',
                'slug' => 'nextjs-app-router-tips',
                'category_id' => $categories[1]->id,
                'excerpt_en' => 'Practical tips for the Next.js App Router.',
                'excerpt_mm' => 'Next.js App Router အတွက် လက်တွေ့အသုံးဝင်သော အကြံပြုချက်များ။',
                'content_en' => '<p>Server components, streaming, and caching patterns.</p>',
                'content_mm' => '<p>Server components၊ streaming နှင့် caching ပုံစံများ။</p>',
                'status' => 'published', 'published_at' => now()->subDay(),
            ],
            [
                'title_en' => 'Draft: Future Post', 'title_mm' => 'မူကြမ်း - အနာဂတ်ဆောင်းပါး',
                'slug' => 'draft-future-post',
                'category_id' => $categories[0]->id,
                'status' => 'draft', 'published_at' => null,
            ],
        ])->map(fn ($p) => Post::updateOrCreate(['slug' => $p['slug']], $p + ['author_id' => $author->id]));

        foreach ($posts->take(3) as $i => $post) {
            $post->tags()->sync($tags->slice($i, 2)->pluck('id'));
        }
    }

    private function seedCourses(): void
    {
        $categories = collect([
            ['name_en' => 'Web Development', 'name_mm' => 'ဝဘ်ဖွံ့ဖြိုးရေး', 'slug' => 'web-development', 'sort_order' => 1],
            ['name_en' => 'Backend', 'name_mm' => 'Backend', 'slug' => 'backend', 'sort_order' => 2],
        ])->map(fn ($c) => CourseCategory::updateOrCreate(['slug' => $c['slug']], $c));

        $laravel = Course::updateOrCreate(
            ['slug' => 'laravel-for-beginners'],
            [
                'category_id' => $categories[1]->id,
                'title_en' => 'Laravel for Beginners',
                'title_mm' => 'Laravel အခြေခံ',
                'description_en' => 'Learn Laravel from scratch: routing, Eloquent, Blade, and APIs.',
                'description_mm' => 'Laravel ကို အစအဆုံး လေ့လာပါ — routing၊ Eloquent၊ Blade နှင့် API များ။',
                'price' => 0,
                'currency' => 'MMK',
                'level' => 'beginner',
                'status' => 'published',
                'is_featured' => true,
            ]
        );

        $nextjs = Course::updateOrCreate(
            ['slug' => 'nextjs-fullstack'],
            [
                'category_id' => $categories[0]->id,
                'title_en' => 'Next.js Full-Stack',
                'title_mm' => 'Next.js Full-Stack',
                'description_en' => 'Build production-ready apps with Next.js 16, React 19, and TypeScript.',
                'description_mm' => 'Next.js 16၊ React 19 နှင့် TypeScript ဖြင့် production-ready အက်ပ်များ တည်ဆောက်ပါ။',
                'price' => 25000,
                'currency' => 'MMK',
                'level' => 'intermediate',
                'status' => 'published',
                'is_featured' => true,
            ]
        );

        $sections = collect([
            ['course' => $laravel, 'title_en' => 'Getting Started', 'title_mm' => 'စတင်ခြင်း'],
            ['course' => $laravel, 'title_en' => 'Core Concepts', 'title_mm' => 'အခြေခံအယူအဆများ'],
            ['course' => $nextjs, 'title_en' => 'Fundamentals', 'title_mm' => 'အခြေခံများ'],
            ['course' => $nextjs, 'title_en' => 'Advanced Patterns', 'title_mm' => 'အဆင့်မြင့်ပုံစံများ'],
        ])->map(fn ($s, $i) => CourseSection::updateOrCreate(
            ['course_id' => $s['course']->id, 'title_en' => $s['title_en']],
            [
                'title_mm' => $s['title_mm'],
                'sort_order' => $i + 1,
            ]
        ));

        $lessonData = [
            0 => [
                ['title_en' => 'Introduction', 'title_mm' => 'မိတ်ဆက်', 'is_preview' => true, 'duration_minutes' => 8],
                ['title_en' => 'Installation & Setup', 'title_mm' => 'Install လုပ်ခြင်းနှင့် Setup လုပ်ခြင်း', 'duration_minutes' => 15],
            ],
            1 => [
                ['title_en' => 'Routing', 'title_mm' => 'Routing', 'duration_minutes' => 20],
                ['title_en' => 'Eloquent ORM', 'title_mm' => 'Eloquent ORM', 'is_preview' => true, 'duration_minutes' => 25],
            ],
            2 => [
                ['title_en' => 'App Router Basics', 'title_mm' => 'App Router အခြေခံ', 'is_preview' => true, 'duration_minutes' => 18],
                ['title_en' => 'Server Components', 'title_mm' => 'Server Components', 'duration_minutes' => 22],
            ],
            3 => [
                ['title_en' => 'Caching Strategies', 'title_mm' => 'Caching နည်းဗျူဟာများ', 'duration_minutes' => 30],
                ['title_en' => 'Deployment', 'title_mm' => 'Deploy လုပ်ခြင်း', 'duration_minutes' => 20],
            ],
        ];

        foreach ($lessonData as $sectionIndex => $lessons) {
            $section = $sections[$sectionIndex];
            foreach ($lessons as $i => $l) {
                $lesson = Lesson::updateOrCreate(
                    ['section_id' => $section->id, 'title_en' => $l['title_en']],
                    $l + ['sort_order' => $i + 1, 'status' => 'published']
                );
                if ($lesson->resources()->count() === 0) {
                    LessonResource::create([
                        'lesson_id' => $lesson->id,
                        'title' => $l['title_en'].' slides',
                        'type' => 'link',
                        'external_url' => 'https://example.com/slides',
                    ]);
                }
            }
        }

        foreach ([$laravel, $nextjs] as $course) {
            $course->recalculateStats();
        }
    }

    private function seedSettings(): void
    {
        foreach ([
            'site_name' => 'Kaung Portfolio',
            'contact_email' => 'hello@example.com',
        ] as $key => $value) {
            SiteSetting::updateOrCreate(['key' => $key], ['value' => $value]);
        }
    }
}
