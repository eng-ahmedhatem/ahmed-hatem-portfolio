import { LegalPage, legalPageMetadata } from "@/components/legal/legal-page";
import { localeFromParam } from "@/lib/i18n/locale-param";

interface RefundPolicyPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: RefundPolicyPageProps) {
  return legalPageMetadata(localeFromParam((await params).locale), "refund-policy");
}

export default async function RefundPolicyPage({ params }: RefundPolicyPageProps) {
  return <LegalPage locale={localeFromParam((await params).locale)} pageKey="refund-policy" />;
}
