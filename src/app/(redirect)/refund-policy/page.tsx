import RefundPolicyPage, {
  generateMetadata as generateRefundPolicyMetadata,
} from "@/app/(site)/[locale]/refund-policy/page";

const ARABIC_PARAMS = Promise.resolve({ locale: "ar" });

export function generateMetadata() {
  return generateRefundPolicyMetadata({ params: ARABIC_PARAMS });
}

export default function ArabicRefundPolicyPage() {
  return <RefundPolicyPage params={ARABIC_PARAMS} />;
}
