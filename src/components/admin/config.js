import { getSkillIcon } from "../../data/iconMap.js";
import { formatDateRange, formatYearRange } from "../../lib/format.js";
import { slugify } from "../../lib/markdown.js";

/**
 * Field types: text, textarea, markdown, url, number, month, date, checkbox, image, tags, icon, select.
 * A select field reads its options from `source.table`.
 * `summary(item)` returns what the list shows for each row.
 */
export const ENTITY_CONFIGS = [
  {
    table: "posts",
    title: "Blog",
    singular: "post",
    // Posts are listed newest first by their date, not in a hand-set order.
    order: { column: "published_at", ascending: false },
    note: "Newest first. Only posts marked Published appear on the site, at /blog.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, maxLength: 160 },
      { name: "slug", label: "Web address (leave empty to make one from the title)", type: "text", maxLength: 96 },
      { name: "published_at", label: "Date", type: "date", default: new Date().toISOString().slice(0, 10) },
      { name: "published", label: "Published (untick to keep it as a draft)", type: "checkbox", default: false },
      { name: "cover_url", label: "Cover image (shown on the blog list and at the top of the post)", type: "image", folder: "blog" },
      { name: "excerpt", label: "Short summary (shown on the blog list)", type: "textarea", maxLength: 400 },
      { name: "tags", label: "Tags", type: "tags" },
      { name: "body", label: "Post", type: "markdown", folder: "blog" },
    ],
    validate: (data) => {
      const slug = data.slug || slugify(data.title);
      if (!slug) return { title: "Add a title with at least one letter or number." };
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { slug: "Use lower-case letters, numbers and dashes only (for example my-first-post)." };
      return {};
    },
    beforeSave: (data) => ({ ...data, slug: data.slug || slugify(data.title), body: data.body ?? "" }),
    summary: (item) => ({
      title: item.title,
      subtitle: `${item.published ? "Published" : "Draft"} · ${new Date(item.published_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · /blog/${item.slug}`,
      image: item.cover_url,
    }),
  },
  {
    table: "skills",
    title: "Skills",
    singular: "skill",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, maxLength: 60 },
      { name: "icon", label: "Icon", type: "icon" },
    ],
    // The site groups skills by the projects that list them in their tech tags
    // ("Shipped with" / "Working with"), and each one becomes a key on the 3D
    // keyboard. The old percent and show-in-hero columns are no longer shown
    // anywhere, so they are left out of the form (the database has defaults).
    summary: (item) => ({
      title: item.name,
      subtitle: "Match a project's tech tag exactly to list it under “Shipped with”",
      icon: getSkillIcon(item.icon),
    }),
  },
  {
    table: "experience",
    title: "Experience",
    singular: "experience",
    fields: [
      { name: "company", label: "Company", type: "text", required: true },
      { name: "role", label: "Role", type: "text", required: true },
      { name: "logo_url", label: "Logo", type: "image", folder: "logos" },
      { name: "start_date", label: "Start month", type: "month", required: true },
      { name: "end_date", label: "End month (leave empty if current)", type: "month" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "website_url", label: "Website URL", type: "url" },
    ],
    validate: (data) =>
      data.end_date && data.start_date && data.end_date < data.start_date
        ? { end_date: "End month must be after the start month." }
        : {},
    summary: (item) => ({
      title: `${item.role} · ${item.company}`,
      subtitle: formatDateRange(item.start_date, item.end_date),
      image: item.logo_url,
    }),
  },
  {
    table: "education",
    title: "Education",
    singular: "education entry",
    fields: [
      { name: "institution", label: "Institution", type: "text", required: true },
      { name: "course", label: "Course", type: "text", required: true },
      { name: "logo_url", label: "Logo", type: "image", folder: "logos" },
      { name: "score", label: "Score (e.g. 93.5% or 9.18 / 10 CGPA)", type: "text" },
      { name: "start_year", label: "Start year", type: "number", min: 1950, max: 2100 },
      { name: "end_year", label: "End year", type: "number", min: 1950, max: 2100 },
      { name: "description", label: "About this course (shown when the card is opened)", type: "textarea" },
      { name: "highlights", label: "Highlights (subjects, awards, activities)", type: "tags" },
    ],
    validate: (data) =>
      data.start_year && data.end_year && data.end_year < data.start_year
        ? { end_year: "End year must be after the start year." }
        : {},
    summary: (item) => ({
      title: item.institution,
      subtitle: [item.course, formatYearRange(item.start_year, item.end_year)].filter(Boolean).join(" · "),
      image: item.logo_url,
    }),
  },
  {
    table: "projects",
    title: "Projects",
    singular: "project",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image_url", label: "Screenshot (shown in the hover preview and on the curved project wall)", type: "image", folder: "projects" },
      { name: "tech", label: "Tech tags (match a skill's name exactly to list it under “Shipped with”)", type: "tags" },
      { name: "github_url", label: "GitHub URL", type: "url" },
      { name: "live_url", label: "Live URL", type: "url" },
      {
        name: "experience_id",
        label: "Built at (shows under that experience)",
        type: "select",
        source: {
          table: "experience",
          label: (row) => `${row.company} (${row.role})`,
          emptyLabel: "Personal project",
        },
      },
    ],
    summary: (item) => ({
      title: item.title,
      subtitle: (item.tech ?? []).join(", "),
      image: item.image_url,
    }),
  },
];
