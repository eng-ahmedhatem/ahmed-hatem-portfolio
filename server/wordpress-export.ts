import type {
  BlogCategory,
  BlogPost,
  ContentBlock,
  Locale,
  MediaAsset,
  Project,
  SeoMetadata,
} from "../src/domain/content/types";

/**
 * WordPress eXtended RSS (WXR 1.2) export.
 *
 * The output is what Tools → Import → WordPress expects: posts carry
 * Gutenberg block markup, categories/tags as terms, featured images as
 * attachments the importer downloads, and SEO fields for Rank Math and Yoast.
 * Pure functions only, so the export is testable without a database.
 */

export type WordPressExportType = "posts" | "projects";

export interface WordPressExportInput {
  type: WordPressExportType;
  locale: Locale;
  siteUrl: string;
  siteTitle: string;
  authorName: string;
  includeDrafts?: boolean;
  posts?: readonly BlogPost[];
  categories?: readonly BlogCategory[];
  projects?: readonly Project[];
  now?: Date;
}

export interface WordPressExportResult {
  xml: string;
  filename: string;
  items: number;
  skipped: number;
}

const AUTHOR_LOGIN = "ahmed-hatem";

const projectLabels = {
  ar: {
    category: "المشاريع",
    categorySlug: "projects",
    details: "تفاصيل المشروع",
    date: "تاريخ التنفيذ",
    role: "الدور",
    type: "نوع المشروع",
    technologies: "التقنيات",
    website: "الموقع",
    visit: "زيارة الموقع",
    overview: "نظرة عامة",
    challenge: "التحدي",
    solution: "الحل",
    gallery: "من داخل المشروع",
    agency: "تم التنفيذ بالتعاون مع",
  },
  en: {
    category: "Projects",
    categorySlug: "projects",
    details: "Project details",
    date: "Implementation date",
    role: "Role",
    type: "Project type",
    technologies: "Technologies",
    website: "Website",
    visit: "Visit website",
    overview: "Overview",
    challenge: "The challenge",
    solution: "The solution",
    gallery: "Inside the project",
    agency: "Delivered in collaboration with",
  },
} as const;

/* ------------------------------------------------------------------ */
/* Escaping                                                            */
/* ------------------------------------------------------------------ */

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Characters that are not allowed anywhere in an XML 1.0 document. */
function stripInvalidXml(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "");
}

export function cdata(value: string) {
  return `<![CDATA[${stripInvalidXml(value).replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

function blockAttributes(attributes: Record<string, unknown>) {
  return Object.keys(attributes).length ? ` ${JSON.stringify(attributes)}` : "";
}

function absoluteUrl(src: string, siteUrl: string) {
  try {
    return new URL(src, `${siteUrl.replace(/\/+$/, "")}/`).toString();
  } catch {
    return src;
  }
}

/* ------------------------------------------------------------------ */
/* Gutenberg block markup                                              */
/* ------------------------------------------------------------------ */

function paragraphHtml(text: string) {
  return escapeHtml(text.trim()).replace(/\r?\n/g, "<br>");
}

function paragraph(text: string) {
  return `<!-- wp:paragraph -->\n<p>${paragraphHtml(text)}</p>\n<!-- /wp:paragraph -->`;
}

/** Plain text with blank-line breaks becomes one paragraph block per chunk. */
function paragraphs(text: string) {
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map(paragraph);
}

function heading(text: string, level: 2 | 3 = 2) {
  const attributes = level === 2 ? {} : { level };
  return `<!-- wp:heading${blockAttributes(attributes)} -->\n<h${level} class="wp-block-heading">${escapeHtml(text)}</h${level}>\n<!-- /wp:heading -->`;
}

function list(items: readonly string[], ordered = false) {
  const tag = ordered ? "ol" : "ul";
  const inner = items
    .map((item) => `<!-- wp:list-item -->\n<li>${item}</li>\n<!-- /wp:list-item -->`)
    .join("\n\n");
  return `<!-- wp:list${blockAttributes(ordered ? { ordered: true } : {})} -->\n<${tag} class="wp-block-list">${inner}</${tag}>\n<!-- /wp:list -->`;
}

function image(src: string, alt: string, caption?: string) {
  const figcaption = caption?.trim() ? `<figcaption class="wp-element-caption">${escapeHtml(caption.trim())}</figcaption>` : "";
  return `<!-- wp:image {"sizeSlug":"large"} -->\n<figure class="wp-block-image size-large"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"/>${figcaption}</figure>\n<!-- /wp:image -->`;
}

function table(headers: readonly string[], rows: readonly (readonly string[])[]) {
  const head = headers.length ? `<thead><tr>${headers.map((cell) => `<th>${escapeHtml(cell)}</th>`).join("")}</tr></thead>` : "";
  const body = `<tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  return `<!-- wp:table {"hasFixedLayout":false} -->\n<figure class="wp-block-table"><table>${head}${body}</table></figure>\n<!-- /wp:table -->`;
}

/** Gutenberg's code block also escapes square brackets so shortcodes never run. */
function code(source: string) {
  const escaped = escapeHtml(source).replace(/\[/g, "&#91;").replace(/]/g, "&#93;");
  return `<!-- wp:code -->\n<pre class="wp-block-code"><code>${escaped}</code></pre>\n<!-- /wp:code -->`;
}

function quote(text: string, attribution?: string) {
  const cite = attribution?.trim() ? `<cite>${escapeHtml(attribution.trim())}</cite>` : "";
  return `<!-- wp:quote -->\n<blockquote class="wp-block-quote">${paragraphs(text).join("\n\n")}${cite}</blockquote>\n<!-- /wp:quote -->`;
}

function button(label: string, url: string) {
  return `<!-- wp:buttons -->\n<div class="wp-block-buttons"><!-- wp:button -->\n<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="${escapeHtml(url)}" target="_blank" rel="noreferrer noopener">${escapeHtml(label)}</a></div>\n<!-- /wp:button --></div>\n<!-- /wp:buttons -->`;
}

function gallery(images: readonly { src: string; alt: string; caption?: string }[]) {
  const inner = images.map((item) => image(item.src, item.alt, item.caption)).join("\n\n");
  return `<!-- wp:gallery {"linkTo":"none"} -->\n<figure class="wp-block-gallery has-nested-images columns-default is-cropped">${inner}</figure>\n<!-- /wp:gallery -->`;
}

function separator() {
  return `<!-- wp:separator -->\n<hr class="wp-block-separator has-alpha-channel-opacity"/>\n<!-- /wp:separator -->`;
}

export function blocksToGutenberg(blocks: readonly ContentBlock[], siteUrl: string) {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "paragraph":
          return paragraphs(block.text).join("\n\n");
        case "heading":
          return heading(block.text, block.level);
        case "list":
          return list(block.items.map((item) => escapeHtml(item)), block.ordered);
        case "quote":
          return quote(block.text, block.attribution);
        case "code":
          return code(block.code);
        case "image":
          return image(absoluteUrl(block.src, siteUrl), block.alt, block.caption);
        case "links":
          return list(block.links.map((link) => `<a href="${escapeHtml(absoluteUrl(link.href, siteUrl))}">${escapeHtml(link.label)}</a>`));
        case "table":
          return table(block.headers, block.rows);
        default:
          return "";
      }
    })
    .filter(Boolean)
    .join("\n\n");
}

/* ------------------------------------------------------------------ */
/* WXR document                                                        */
/* ------------------------------------------------------------------ */

interface Attachment {
  id: number;
  parentId: number;
  url: string;
  title: string;
  alt: string;
  caption?: string;
}

interface Term {
  id: number;
  slug: string;
  name: string;
  description?: string;
}

interface Item {
  id: number;
  title: string;
  slug: string;
  link: string;
  content: string;
  excerpt: string;
  status: "publish" | "draft";
  date: Date;
  modified: Date;
  categories: readonly Term[];
  tags: readonly Term[];
  thumbnailId?: number;
  meta: Record<string, string>;
}

function wpDate(date: Date) {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function validDate(value: string | undefined, fallback: Date) {
  const parsed = value ? new Date(value) : null;
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed : fallback;
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "term";
}

function seoMeta(seo: SeoMetadata | undefined, fallbackTitle: string, fallbackDescription: string) {
  const title = seo?.title?.trim() || fallbackTitle;
  const description = seo?.description?.trim() || fallbackDescription;
  const meta: Record<string, string> = {
    rank_math_title: title,
    rank_math_description: description,
    _yoast_wpseo_title: title,
    _yoast_wpseo_metadesc: description,
  };
  if (seo && seo.robots && !seo.robots.index) {
    meta.rank_math_robots = 'a:1:{i:0;s:7:"noindex";}';
    meta["_yoast_wpseo_meta-robots-noindex"] = "1";
  }
  return meta;
}

function renderTerm(kind: "category" | "tag", term: Term) {
  if (kind === "category") {
    return `\t<wp:category>
\t\t<wp:term_id>${term.id}</wp:term_id>
\t\t<wp:category_nicename>${cdata(term.slug)}</wp:category_nicename>
\t\t<wp:category_parent>${cdata("")}</wp:category_parent>
\t\t<wp:cat_name>${cdata(term.name)}</wp:cat_name>
\t\t<wp:category_description>${cdata(term.description ?? "")}</wp:category_description>
\t</wp:category>`;
  }
  return `\t<wp:tag>
\t\t<wp:term_id>${term.id}</wp:term_id>
\t\t<wp:tag_slug>${cdata(term.slug)}</wp:tag_slug>
\t\t<wp:tag_name>${cdata(term.name)}</wp:tag_name>
\t</wp:tag>`;
}

function renderMeta(meta: Record<string, string>) {
  return Object.entries(meta)
    .filter(([, value]) => value !== "")
    .map(([key, value]) => `\t\t<wp:postmeta>
\t\t\t<wp:meta_key>${cdata(key)}</wp:meta_key>
\t\t\t<wp:meta_value>${cdata(value)}</wp:meta_value>
\t\t</wp:postmeta>`)
    .join("\n");
}

function renderAttachment(attachment: Attachment, date: Date) {
  return `\t<item>
\t\t<title>${cdata(attachment.title)}</title>
\t\t<link>${escapeXml(attachment.url)}</link>
\t\t<pubDate>${date.toUTCString()}</pubDate>
\t\t<dc:creator>${cdata(AUTHOR_LOGIN)}</dc:creator>
\t\t<guid isPermaLink="false">${escapeXml(attachment.url)}</guid>
\t\t<description></description>
\t\t<content:encoded>${cdata("")}</content:encoded>
\t\t<excerpt:encoded>${cdata(attachment.caption ?? "")}</excerpt:encoded>
\t\t<wp:post_id>${attachment.id}</wp:post_id>
\t\t<wp:post_date>${cdata(wpDate(date))}</wp:post_date>
\t\t<wp:post_date_gmt>${cdata(wpDate(date))}</wp:post_date_gmt>
\t\t<wp:post_modified>${cdata(wpDate(date))}</wp:post_modified>
\t\t<wp:post_modified_gmt>${cdata(wpDate(date))}</wp:post_modified_gmt>
\t\t<wp:comment_status>${cdata("closed")}</wp:comment_status>
\t\t<wp:ping_status>${cdata("closed")}</wp:ping_status>
\t\t<wp:post_name>${cdata(`${slugify(attachment.title)}-${attachment.id}`)}</wp:post_name>
\t\t<wp:status>${cdata("inherit")}</wp:status>
\t\t<wp:post_parent>${attachment.parentId}</wp:post_parent>
\t\t<wp:menu_order>0</wp:menu_order>
\t\t<wp:post_type>${cdata("attachment")}</wp:post_type>
\t\t<wp:post_password>${cdata("")}</wp:post_password>
\t\t<wp:is_sticky>0</wp:is_sticky>
\t\t<wp:attachment_url>${cdata(attachment.url)}</wp:attachment_url>
${renderMeta({ _wp_attachment_image_alt: attachment.alt })}
\t</item>`;
}

function renderItem(item: Item) {
  const terms = [
    ...item.categories.map((term) => `\t\t<category domain="category" nicename="${escapeXml(term.slug)}">${cdata(term.name)}</category>`),
    ...item.tags.map((term) => `\t\t<category domain="post_tag" nicename="${escapeXml(term.slug)}">${cdata(term.name)}</category>`),
  ].join("\n");
  const meta = { ...(item.thumbnailId ? { _thumbnail_id: String(item.thumbnailId) } : {}), ...item.meta };
  return `\t<item>
\t\t<title>${cdata(item.title)}</title>
\t\t<link>${escapeXml(item.link)}</link>
\t\t<pubDate>${item.date.toUTCString()}</pubDate>
\t\t<dc:creator>${cdata(AUTHOR_LOGIN)}</dc:creator>
\t\t<guid isPermaLink="false">${escapeXml(item.link)}</guid>
\t\t<description></description>
\t\t<content:encoded>${cdata(item.content)}</content:encoded>
\t\t<excerpt:encoded>${cdata(item.excerpt)}</excerpt:encoded>
\t\t<wp:post_id>${item.id}</wp:post_id>
\t\t<wp:post_date>${cdata(wpDate(item.date))}</wp:post_date>
\t\t<wp:post_date_gmt>${cdata(wpDate(item.date))}</wp:post_date_gmt>
\t\t<wp:post_modified>${cdata(wpDate(item.modified))}</wp:post_modified>
\t\t<wp:post_modified_gmt>${cdata(wpDate(item.modified))}</wp:post_modified_gmt>
\t\t<wp:comment_status>${cdata("closed")}</wp:comment_status>
\t\t<wp:ping_status>${cdata("closed")}</wp:ping_status>
\t\t<wp:post_name>${cdata(item.slug)}</wp:post_name>
\t\t<wp:status>${cdata(item.status)}</wp:status>
\t\t<wp:post_parent>0</wp:post_parent>
\t\t<wp:menu_order>0</wp:menu_order>
\t\t<wp:post_type>${cdata("post")}</wp:post_type>
\t\t<wp:post_password>${cdata("")}</wp:post_password>
\t\t<wp:is_sticky>0</wp:is_sticky>
${terms}
${renderMeta(meta)}
\t</item>`;
}

function renderDocument(input: WordPressExportInput, categories: readonly Term[], tags: readonly Term[], attachments: readonly Attachment[], items: readonly Item[], now: Date) {
  const siteUrl = input.siteUrl.replace(/\/+$/, "");
  return `<?xml version="1.0" encoding="UTF-8" ?>
<!-- WordPress eXtended RSS export generated by ${escapeXml(input.siteTitle)}. -->
<!-- Import it from WordPress: Tools > Import > WordPress, and tick "Download and import file attachments". -->
<rss version="2.0"
\txmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
\txmlns:content="http://purl.org/rss/1.0/modules/content/"
\txmlns:wfw="http://wellformedweb.org/CommentAPI/"
\txmlns:dc="http://purl.org/dc/elements/1.1/"
\txmlns:wp="http://wordpress.org/export/1.2/"
>
<channel>
\t<title>${cdata(input.siteTitle)}</title>
\t<link>${escapeXml(siteUrl)}</link>
\t<description>${cdata("")}</description>
\t<pubDate>${now.toUTCString()}</pubDate>
\t<language>${input.locale === "ar" ? "ar" : "en-US"}</language>
\t<wp:wxr_version>1.2</wp:wxr_version>
\t<wp:base_site_url>${escapeXml(siteUrl)}</wp:base_site_url>
\t<wp:base_blog_url>${escapeXml(siteUrl)}</wp:base_blog_url>
\t<wp:author>
\t\t<wp:author_id>1</wp:author_id>
\t\t<wp:author_login>${cdata(AUTHOR_LOGIN)}</wp:author_login>
\t\t<wp:author_email>${cdata("")}</wp:author_email>
\t\t<wp:author_display_name>${cdata(input.authorName)}</wp:author_display_name>
\t\t<wp:author_first_name>${cdata("")}</wp:author_first_name>
\t\t<wp:author_last_name>${cdata("")}</wp:author_last_name>
\t</wp:author>
${categories.map((term) => renderTerm("category", term)).join("\n")}
${tags.map((term) => renderTerm("tag", term)).join("\n")}
\t<generator>${escapeXml(siteUrl)}</generator>
${attachments.map((attachment) => renderAttachment(attachment, now)).join("\n")}
${items.map(renderItem).join("\n")}
</channel>
</rss>
`;
}

/* ------------------------------------------------------------------ */
/* Builders                                                            */
/* ------------------------------------------------------------------ */

function mediaText(asset: MediaAsset, locale: Locale) {
  const translation = asset.translations[locale];
  return { alt: translation?.alt ?? "", caption: translation?.caption };
}

function localePath(locale: Locale) {
  return locale === "ar" ? "" : "/en";
}

export function buildWordPressExport(input: WordPressExportInput): WordPressExportResult {
  const now = input.now ?? new Date();
  const siteUrl = input.siteUrl.replace(/\/+$/, "");
  const locale = input.locale;
  let nextId = 100;
  const id = () => ++nextId;
  const categoryTerms = new Map<string, Term>();
  const tagTerms = new Map<string, Term>();
  const attachments: Attachment[] = [];
  const items: Item[] = [];
  let skipped = 0;

  const term = (store: Map<string, Term>, slug: string, name: string, description?: string) => {
    const key = slug || slugify(name);
    const existing = store.get(key);
    if (existing) return existing;
    const created = { id: id(), slug: key, name, description };
    store.set(key, created);
    return created;
  };

  const attach = (parentId: number, src: string, title: string, alt: string, caption?: string) => {
    const attachment = { id: id(), parentId, url: absoluteUrl(src, siteUrl), title, alt, caption };
    attachments.push(attachment);
    return attachment;
  };

  if (input.type === "posts") {
    const categories = new Map((input.categories ?? []).map((category) => [category.id, category]));
    const posts = [...(input.posts ?? [])].sort((a, b) => validDate(a.publishedAt, now).getTime() - validDate(b.publishedAt, now).getTime());
    for (const post of posts) {
      const translation = post.translations[locale];
      if (!translation || (post.status !== "published" && !input.includeDrafts)) {
        skipped += 1;
        continue;
      }
      const itemId = id();
      const date = validDate(post.publishedAt, validDate(post.updatedAt, now));
      const featured = post.featuredImage?.src
        ? attach(itemId, post.featuredImage.src, translation.title, mediaText(post.featuredImage, locale).alt || translation.title)
        : undefined;
      const postCategories = post.categoryIds.flatMap((categoryId) => {
        const category = categories.get(categoryId)?.translations[locale];
        return category ? [term(categoryTerms, category.slug, category.name, category.description)] : [];
      });
      items.push({
        id: itemId,
        title: translation.title,
        slug: translation.slug,
        link: `${siteUrl}${localePath(locale)}/blog/${encodeURIComponent(translation.slug)}`,
        content: blocksToGutenberg(translation.content, siteUrl),
        excerpt: translation.excerpt,
        status: post.status === "published" ? "publish" : "draft",
        date,
        modified: validDate(post.updatedAt, date),
        categories: postCategories,
        tags: post.tags.filter(Boolean).map((tag) => term(tagTerms, slugify(tag), tag)),
        thumbnailId: featured?.id,
        meta: seoMeta(translation.seo, translation.title, translation.excerpt),
      });
    }
  } else {
    const labels = projectLabels[locale];
    const projectCategory = () => term(categoryTerms, labels.categorySlug, labels.category);
    const projects = [...(input.projects ?? [])].sort((a, b) => validDate(a.implementationDate, now).getTime() - validDate(b.implementationDate, now).getTime());
    for (const project of projects) {
      const translation = project.translations[locale];
      if (!translation || (project.status === "draft" && !input.includeDrafts)) {
        skipped += 1;
        continue;
      }
      const itemId = id();
      const date = validDate(project.implementationDate, validDate(project.updatedAt, now));
      const cover = project.media.find((asset) => asset.id === project.coverMediaId) ?? project.media[0];
      const coverText = cover ? mediaText(cover, locale) : null;
      const featured = cover ? attach(itemId, cover.src, translation.title, coverText?.alt || translation.title, coverText?.caption) : undefined;
      const galleryAssets = project.media.filter((asset) => asset !== cover && asset.src);
      const galleryAttachments = galleryAssets.map((asset, index) => {
        const text = mediaText(asset, locale);
        return attach(itemId, asset.src, `${translation.title} ${index + 2}`, text.alt || translation.title, text.caption);
      });
      const website = project.links.find((link) => /^https?:\/\//i.test(link.url));
      const formattedDate = project.implementationDate
        ? new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", { month: "long", year: "numeric" }).format(date)
        : "";
      const attribution = project.attribution?.kind === "agency" ? project.attribution.translations[locale] : undefined;

      const detailRows: string[][] = [
        formattedDate ? [labels.date, formattedDate] : null,
        translation.role ? [labels.role, translation.role] : null,
        translation.projectType ? [labels.type, translation.projectType] : null,
        project.technologies.length ? [labels.technologies, project.technologies.join(locale === "ar" ? "، " : ", ")] : null,
        website ? [labels.website, website.url] : null,
      ].filter((row): row is string[] => row !== null);

      const sections = [
        cover ? image(featured!.url, featured!.alt, coverText?.caption) : "",
        translation.excerpt ? paragraphs(translation.excerpt).join("\n\n") : "",
        attribution?.agencyName ? paragraph(`${labels.agency} ${attribution.agencyName}${attribution.contribution ? ` — ${attribution.contribution}` : ""}`) : "",
        detailRows.length ? `${heading(labels.details)}\n\n${table([], detailRows)}` : "",
        website ? button(labels.visit, website.url) : "",
        translation.overview ? `${separator()}\n\n${heading(labels.overview)}\n\n${paragraphs(translation.overview).join("\n\n")}` : "",
        translation.challenge ? `${heading(labels.challenge)}\n\n${paragraphs(translation.challenge).join("\n\n")}` : "",
        translation.solution ? `${heading(labels.solution)}\n\n${paragraphs(translation.solution).join("\n\n")}` : "",
        galleryAttachments.length
          ? `${heading(labels.gallery)}\n\n${gallery(galleryAttachments.map((asset) => ({ src: asset.url, alt: asset.alt, caption: asset.caption })))}`
          : "",
      ].filter(Boolean);

      items.push({
        id: itemId,
        title: translation.title,
        slug: translation.slug,
        link: `${siteUrl}${localePath(locale)}/work/${encodeURIComponent(translation.slug)}`,
        content: sections.join("\n\n"),
        excerpt: translation.excerpt,
        status: project.status === "draft" ? "draft" : "publish",
        date,
        modified: validDate(project.updatedAt, date),
        categories: [projectCategory(), ...(translation.filterLabel ? [term(categoryTerms, slugify(project.filterKey || translation.filterLabel), translation.filterLabel)] : [])],
        tags: project.technologies.filter(Boolean).map((technology) => term(tagTerms, slugify(technology), technology)),
        thumbnailId: featured?.id,
        meta: {
          ...seoMeta(translation.seo, translation.title, translation.excerpt),
          project_date: project.implementationDate ?? "",
          project_role: translation.role ?? "",
          project_type: translation.projectType ?? "",
          project_technologies: project.technologies.join(", "),
          project_url: website?.url ?? "",
        },
      });
    }
  }

  const stamp = now.toISOString().slice(0, 10);
  return {
    xml: renderDocument(input, [...categoryTerms.values()], [...tagTerms.values()], attachments, items, now),
    filename: `${input.type === "posts" ? "blog-posts" : "projects"}-${locale}-wordpress-${stamp}.xml`,
    items: items.length,
    skipped,
  };
}
