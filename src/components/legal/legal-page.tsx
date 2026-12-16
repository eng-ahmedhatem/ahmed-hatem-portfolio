import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticleBody, PageShell } from "@/components/ui/page-shell";
import type { LegalPageKey, Locale } from "@/domain/content/types";
import { getLegalPageViewModel } from "@/features/site/view-models";
import { getLocalizedPath } from "@/lib/i18n/config";
import { createLocalizedMetadata } from "@/lib/seo/metadata";
import { createWebPageStructuredData } from "@/lib/seo/structured-data";

import styles from "./legal-page.module.css";

async function load(locale: Locale, key: LegalPageKey) {
  try {
    return await getLegalPageViewModel(locale, key);
  } catch {
    notFound();
  }
}

export async function legalPageMetadata(locale: Locale, key: LegalPageKey): Promise<Metadata> {
  const { intro } = await load(locale, key);
  return createLocalizedMetadata({ locale, seo: intro.seo, alternatePaths: intro.alternatePaths });
}

export async function LegalPage({ locale, pageKey: key }: { locale: Locale; pageKey: LegalPageKey }) {
  const { intro, body, updatedAt } = await load(locale, key);
  const path = intro.alternatePaths[locale] ?? getLocalizedPath(locale, `/${key}`);
  const updated = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", { dateStyle: "long" }).format(new Date(updatedAt));

  return (
    <PageShell compactTitle intro={intro} structuredData={createWebPageStructuredData(locale, intro.seo, path)}>
      <div className={styles.legal}>
        <p className={styles.updated}>{locale === "ar" ? "آخر تحديث:" : "Last updated:"} <time dateTime={updatedAt}>{updated}</time></p>
        <ArticleBody blocks={body} />
      </div>
    </PageShell>
  );
}
