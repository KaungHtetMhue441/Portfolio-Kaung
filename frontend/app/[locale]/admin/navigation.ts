export const ADMIN_GROUPS = [
  { key: "workspace", items: [{ href: "/admin", key: "dashboard", icon: "gauge" }] },
  {
    key: "portfolioGroup",
    items: [
      { href: "/admin/profile", key: "profile", icon: "user" },
      { href: "/admin/skills", key: "skills", icon: "tools" },
      { href: "/admin/technologies", key: "technologies", icon: "panel" },
      { href: "/admin/experiences", key: "experiences", icon: "briefcase" },
      { href: "/admin/educations", key: "educations", icon: "graduation" },
      { href: "/admin/social-links", key: "socialLinks", icon: "users" },
      { href: "/admin/projects", key: "projects", icon: "projects" },
    ],
  },
  {
    key: "contentGroup",
    items: [
      { href: "/admin/posts", key: "posts", icon: "file" },
      { href: "/admin/blog-categories", key: "blogCategories", icon: "book" },
      { href: "/admin/tags", key: "tags", icon: "tools" },
      { href: "/admin/media", key: "media", icon: "images" },
    ],
  },
  {
    key: "learningGroup",
    items: [
      { href: "/admin/courses", key: "courses", icon: "graduation" },
      { href: "/admin/course-categories", key: "courseCategories", icon: "book" },
      { href: "/admin/course-sections", key: "sections", icon: "panel" },
      { href: "/admin/lessons", key: "lessons", icon: "file" },
      { href: "/admin/lesson-resources", key: "resources", icon: "projects" },
    ],
  },
  {
    key: "businessGroup",
    items: [
      { href: "/admin/orders", key: "orders", icon: "payment" },
      { href: "/admin/payments", key: "payments", icon: "payment" },
      { href: "/admin/messages", key: "contactMessages", icon: "mail" },
    ],
  },
] as const;
