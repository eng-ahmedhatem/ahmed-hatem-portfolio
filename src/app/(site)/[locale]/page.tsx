import type { Metadata } from "next";

import { ContactRequest } from "@/components/contact/contact-request";
import { AboutPreview } from "@/components/home/about-preview";
import { BuildShowcase } from "@/components/home/build-showcase";
import { GalleryHero } from "@/components/home/gallery-hero";
import { HomeAnchorRestorer } from "@/components/home/home-anchor-restorer";
import { LatestProjects } from "@/components/home/latest-projects";
import { Testimonials } from "@/components/home/testimonials";
import { StructuredData } from "@/components/ui/structured-data";
import { getHomepageViewModel } from "@/features/site/view-models";
import { localeFromParam } from "@/lib/i18n/locale-param";
import { getLocaleHomepagePath } from "@/lib/i18n/config";
import { createLocalizedMetadata } from "@/lib/seo/metadata";
import { createHomepageStructuredData } from "@/lib/seo/structured-data";

interface HomepageProps { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: HomepageProps): Promise<Metadata> {
  const locale = localeFromParam((await params).locale);
  const { intro } = await getHomepageViewModel(locale);
  return createLocalizedMetadata({ locale, seo: intro.seo, alternatePaths: intro.alternatePaths });
}

export default async function Homepage({ params }: HomepageProps) {
  const locale = localeFromParam((await params).locale);
  const { about, buildShowcase, contact, gallery, hero, intro, projects, testimonials } = await getHomepageViewModel(locale);
  const path = intro.alternatePaths[locale] ?? getLocaleHomepagePath(locale);
  return (
    <main id="main-content">
      <HomeAnchorRestorer />
      <StructuredData data={createHomepageStructuredData(locale, intro.seo, path)} />
      <GalleryHero hero={hero} projects={gallery} />
      {buildShowcase.enabled ? <BuildShowcase view={buildShowcase} /> : null}
      <LatestProjects projects={projects} />
      <AboutPreview about={about} />
      <Testimonials view={testimonials} />
      <ContactRequest contact={contact} />
    </main>
  );
}
