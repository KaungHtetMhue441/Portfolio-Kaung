# Database ERD — Kaung Portfolio + LMS

MySQL (InnoDB, utf8mb4). Money is `unsignedBigInteger` (MMK, no floats).
Translated content uses `*_en` / `*_mm` column pairs on the same row;
readers fall back to `*_en` when the Myanmar value is null.

## Entity groups

### Identity
- `users` — `role` enum(`admin`,`learner`), default `learner`. Exactly one
  admin, created only via `php artisan admin:create`.
- `profiles` — 1:1 with users (bio/avatar/contact, bilingual).
- Laravel tables: `sessions`, `cache`, `jobs`, `personal_access_tokens`,
  `password_reset_tokens`.

### Portfolio CMS
- `skills`, `technologies`, `social_links` — standalone catalogs.
- `experiences`, `educations` — standalone timeline entries (bilingual).
- `projects` — bilingual content, `slug` unique, `is_featured`, `status`.
- `media` — central file library (`disk`, `path`, `mime_type`, `size`).
- `project_media` — project ↔ media with `type` + `sort_order`.
- `project_technologies`, `project_skills` — composite-PK pivots
  (`project_id`, `technology_id` / `skill_id`).

### Blog CMS
- `blog_categories`, `tags` — bilingual / slug-unique catalogs.
- `posts` — bilingual title/excerpt/content + SEO fields, `status`
  (`draft|published|scheduled`), `published_at`, `author_id → users`.
- `post_tags` — composite-PK pivot.

### LMS
- `course_categories` — bilingual catalog.
- `courses` — bilingual, `slug` unique, `price` unsignedBigInteger
  (0 = free), `currency` = `MMK`, `level`, `status`, `is_featured`.
- `course_sections` — `course_id` cascade, bilingual, `sort_order`.
- `lessons` — `section_id` cascade, `video_url` (YouTube), `is_preview`,
  `sort_order`, `status`.
- `lesson_resources` — `lesson_id` cascade, `type`
  (`pdf|zip|attachment|link`), `file_path` on the **private** disk.

### Commerce (append-only financial history)
- `orders` — `user_id`, `order_number` unique, `status`
  (`pending|paid|cancelled`), `total_amount`, `currency`.
- `order_items` — `order_id` cascade, `course_id` **restrict**,
  bilingual title + price **snapshots** (course edits never rewrite history).
- `payments` — `order_id` cascade, `user_id`, `method`
  (`bank_transfer|mobile_wallet`), `status` (`pending|approved|rejected`),
  `amount`, `currency`, `transaction_reference`, `reviewed_by → users`,
  `reviewed_at`, `rejection_reason`. One row per payment attempt;
  rejected payments allow a new attempt. Never deleted.
- `payment_proofs` — `payment_id` cascade, private `file_path`, uploader info.
- `enrollments` — unique (`user_id`, `course_id`), `order_id` nullable
  (null for free enrollments), `status`. `course_id` restrict,
  `user_id` cascade.
- `lesson_progress` — unique (`enrollment_id`, `lesson_id`), `completed_at`.

### Site
- `site_settings` — `key` unique + `value` (JSON-encoded).
- `contact_messages` — name/email/subject/message, `is_read`.

## Delete policy

- `cascade`: owned children (sections→lessons→resources, project pivots,
  post_tags, payment_proofs, lesson_progress, enrollments→user).
- `restrict`: `order_items.course_id`, `enrollments.course_id`,
  `orders.user_id`, `payments.user_id` — purchased history is never lost.
- `nullOnDelete`: optional authors/reviewers.
- `softDeletes`: CMS content tables (projects, posts, courses, etc.).
  Financial tables have **no** soft deletes.

## Migration order

users(role) → profiles → catalogs (skills, technologies, social_links,
media) → projects + project_* → experiences, educations → blog_*, tags,
posts, post_tags → course_categories, courses, course_sections, lessons,
lesson_resources → orders, order_items, payments, payment_proofs,
enrollments, lesson_progress → site_settings, contact_messages.
