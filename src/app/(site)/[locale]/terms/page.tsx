import { LegalPage, legalPageMetadata } from "@/components/legal/legal-page";
import { localeFromParam } from "@/lib/i18n/locale-param";

interface TermsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: TermsPageProps) {
  return legalPageMetadata(localeFromParam((await params).locale), "terms");
}

export default async function TermsPage({ params }: TermsPageProps) {
  return <LegalPage locale={localeFromParam((await params).locale)} pageKey="terms" />;
}
