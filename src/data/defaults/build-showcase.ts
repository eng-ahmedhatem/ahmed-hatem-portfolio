import type { BuildShowcaseSettings, BuildShowcaseTranslation, Locale } from "../../domain/content/types";

// Defaults live in the data layer: records saved before these fields existed
// keep working, and the editor shows the same copy the public site renders.
export const defaultBuildShowcaseSettings: BuildShowcaseSettings = { enabled: true };

export const defaultBuildShowcase: Record<Locale, BuildShowcaseTranslation> = {
  ar: {
    eyebrow: "ما أقدّمه",
    steps: [
      { label: "٠١ — BUILD", title: "أبني.", detail: "موقع على WordPress بتصميم يناسب علامتك، من أول مخطط حتى آخر تفصيلة على الهاتف." },
      { label: "٠٢ — CONNECT", title: "أربط.", detail: "أربط موقعك بالأدوات التي يعمل بها نشاطك: الدفع، الحجز، إدارة العملاء، وواتساب." },
      { label: "٠٣ — AUTOMATE", title: "أؤتمت.", detail: "كل طلب جديد يكمل طريقه تلقائيًا: فاتورة، رسالة للعميل، وتحديث للمخزون، دون تدخل منك." },
    ],
    tools: ["بوابة الدفع", "إدارة العملاء", "واتساب", "Google Sheets"],
    events: ["طلب جديد #1042", "أُصدرت الفاتورة وأُرسلت", "رسالة واتساب للعميل", "تحديث المخزون في Google Sheets"],
    eventTimeLabel: "الآن",
  },
  en: {
    eyebrow: "What I do",
    steps: [
      { label: "01 — BUILD", title: "Build.", detail: "A WordPress website designed around your brand, from the first wireframe to the last detail on mobile." },
      { label: "02 — CONNECT", title: "Connect.", detail: "Your site wired to the tools your business already runs on: payments, bookings, CRM, and WhatsApp." },
      { label: "03 — AUTOMATE", title: "Automate.", detail: "Every new order runs on its own: an invoice, a message to the customer, and an inventory update, hands-free." },
    ],
    tools: ["Payment gateway", "CRM", "WhatsApp", "Google Sheets"],
    events: ["New order #1042", "Invoice issued and sent", "WhatsApp message to the customer", "Inventory updated in Google Sheets"],
    eventTimeLabel: "now",
  },
};

export const defaultGalleryHint: Record<Locale, string> = {
  ar: "مرّر لتصفّح أعمالي",
  en: "Scroll through my work",
};
