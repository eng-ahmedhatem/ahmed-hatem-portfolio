import TermsPage, {
  generateMetadata as generateTermsMetadata,
} from "@/app/(site)/[locale]/terms/page";

const ARABIC_PARAMS = Promise.resolve({ locale: "ar" });

export function generateMetadata() {
  return generateTermsMetadata({ params: ARABIC_PARAMS });
}

export default function ArabicTermsPage() {
  return <TermsPage params={ARABIC_PARAMS} />;
}
