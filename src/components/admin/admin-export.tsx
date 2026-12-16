"use client";

import { useState } from "react";

import { AdminRequestError } from "./admin-api";
import styles from "./admin.module.css";

type ExportType = "posts" | "projects";
type ExportLocale = "ar" | "en";

const exportTypes: { type: ExportType; title: string; detail: string; includes: string[] }[] = [
  {
    type: "posts",
    title: "المقالات",
    detail: "ملف WordPress كامل للمقالات، جاهز للاستيراد مباشرة.",
    includes: ["المحتوى بصيغة بلوكات المحرر (Gutenberg)", "الصورة البارزة لكل مقال", "التصنيفات والوسوم", "عنوان ووصف SEO لـ Rank Math وYoast", "تاريخ النشر والرابط المختصر"],
  },
  {
    type: "projects",
    title: "المشاريع",
    detail: "كل مشروع كدراسة حالة منسّقة داخل تصنيف «المشاريع».",
    includes: ["صورة الغلاف كصورة بارزة", "جدول تفاصيل: التاريخ، الدور، النوع، التقنيات", "زر لزيارة الموقع", "نظرة عامة، التحدي، الحل", "معرض صور المشروع وحقول مخصصة جاهزة لـ ACF"],
  },
];

async function downloadExport(type: ExportType, locale: ExportLocale, drafts: boolean) {
  const params = new URLSearchParams({ type, locale, drafts: drafts ? "1" : "0" });
  const response = await fetch(`/api/cms/admin/export/wordpress?${params}`, {
    headers: { "X-Portfolio-Admin": "1" },
    credentials: "same-origin",
    cache: "no-store",
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new AdminRequestError(body?.error ?? "تعذّر إنشاء ملف التصدير.", response.status);
  }
  const filename = /filename="([^"]+)"/.exec(response.headers.get("content-disposition") ?? "")?.[1] ?? `${type}-${locale}-wordpress.xml`;
  const items = Number(response.headers.get("x-export-items") ?? 0);
  const skipped = Number(response.headers.get("x-export-skipped") ?? 0);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { items, skipped, filename };
}

export function AdminExport() {
  const [locale, setLocale] = useState<ExportLocale>("ar");
  const [drafts, setDrafts] = useState(false);
  const [pending, setPending] = useState<ExportType | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function run(type: ExportType) {
    setPending(type);
    setMessage("");
    setError("");
    try {
      const result = await downloadExport(type, locale, drafts);
      const label = type === "posts" ? "مقال" : "مشروع";
      setMessage(result.items
        ? `تم تنزيل ${result.filename}: ${result.items} ${label}${result.skipped ? `، وتم تخطي ${result.skipped} (مسودة أو بلا ترجمة ${locale === "ar" ? "عربية" : "إنجليزية"})` : ""}.`
        : `لا يوجد ${label} منشور بهذه اللغة للتصدير.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "تعذّر التصدير.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className={styles.exportView}>
      <section className={styles.exportControls} aria-label="إعدادات التصدير">
        <div>
          <span className={styles.fieldLabel}>لغة المحتوى</span>
          <div className={styles.localeTabs} role="group" aria-label="لغة المحتوى">
            {(["ar", "en"] as const).map((value) => (
              <button key={value} type="button" data-active={locale === value} aria-pressed={locale === value} onClick={() => setLocale(value)}>
                {value === "ar" ? "العربية" : "English"}
              </button>
            ))}
          </div>
        </div>
        <label className={styles.checkField}>
          <input type="checkbox" checked={drafts} onChange={(event) => setDrafts(event.target.checked)} />
          <span>تضمين المسودات <small>(تُستورد كمسودة في WordPress)</small></span>
        </label>
      </section>

      <div className={styles.exportGrid}>
        {exportTypes.map((item) => (
          <article key={item.type} className={styles.exportCard}>
            <header>
              <span>WXR · WordPress</span>
              <h2>{item.title}</h2>
              <p>{item.detail}</p>
            </header>
            <ul>{item.includes.map((line) => <li key={line}>{line}</li>)}</ul>
            <button type="button" className={styles.primaryAction} disabled={pending !== null} aria-busy={pending === item.type} onClick={() => void run(item.type)}>
              {pending === item.type ? "جارٍ التجهيز…" : `تنزيل ${item.title} (${locale === "ar" ? "العربية" : "English"})`}
            </button>
          </article>
        ))}
      </div>

      {message ? <p className={styles.notice} role="status">{message}</p> : null}
      {error ? <p className={styles.noticeError} role="alert">{error}</p> : null}

      <section className={styles.exportSteps} aria-labelledby="wp-import-steps">
        <h2 id="wp-import-steps">الرفع على WordPress</h2>
        <ol>
          <li>من لوحة WordPress افتح <b>أدوات ← استيراد</b> ثم اختر <b>WordPress</b> (ثبّت المستورد إن طُلب).</li>
          <li>ارفع الملف الذي نزّلته من هنا.</li>
          <li>اختر الكاتب الذي ستُنسب إليه المقالات.</li>
          <li>فعّل <b>تنزيل واستيراد المرفقات</b> حتى تُنقل الصور البارزة وصور المعرض.</li>
          <li>للمشاريع: يمكنك ربط الحقول المخصصة (project_date, project_role, project_type, project_technologies, project_url) بـ ACF إن أردت.</li>
        </ol>
      </section>
    </div>
  );
}
