import type { StaticPage } from "@/domain/content/types";

import { createMockSeo } from "./seo";

/**
 * Starting content for the legal pages. After the first start these live in the
 * CMS (Content → Pages) and are edited there; this file is only the seed and
 * the fallback when the database is unreachable.
 */

const UPDATED = "2026-12-16T00:00:00.000Z";

export const refundPolicyPage: StaticPage = {
  id: "page-refund-policy",
  key: "refund-policy",
  updatedAt: UPDATED,
  translations: {
    ar: {
      eyebrow: "سياسة الاستبدال والاسترجاع",
      title: "تحصل على ما اتفقنا عليه، أو تسترد حقك.",
      summary: "لأن ما أقدمه خدمة وليس منتجًا جاهزًا، فإن «الاستبدال» هنا يعني إعادة العمل حتى يطابق الاتفاق، و«الاسترجاع» يعني رد المبالغ عن أي جزء لم يُنفّذ. هذه السياسة تحمي حق كل عميل تعاقد معي.",
      body: [
        { id: "rp-ar-1", type: "heading", level: 2, text: "وعدي لك قبل أي تفاصيل" },
        { id: "rp-ar-2", type: "paragraph", text: "لن تدفع مقابل عمل لم يُنجز، ولن تستلم عملًا لا يطابق ما اتفقنا عليه كتابيًا. كل مبلغ تدفعه مرتبط بمرحلة واضحة، وكل مرحلة لها معيار قبول تراه وتعتمده بنفسك." },
        { id: "rp-ar-3", type: "list", items: [
          "نطاق عمل مكتوب ومعتمد منك قبل البدء.",
          "دفعات مرتبطة بمراحل، وليس بالوقت.",
          "معاينة لكل مرحلة قبل اعتمادها.",
          "رد المبالغ عن أي مرحلة لم تبدأ.",
        ] },
        { id: "rp-ar-4", type: "heading", level: 2, text: "الاستبدال: تعديل العمل حتى يطابق الاتفاق" },
        { id: "rp-ar-5", type: "paragraph", text: "إذا جاء أي جزء من التسليم مخالفًا لنطاق العمل المتفق عليه، أعيد تنفيذه دون أي تكلفة إضافية، مهما تكرر ذلك، حتى يطابق المتفق عليه." },
        { id: "rp-ar-6", type: "list", items: [
          "جولتان من التعديلات مشمولتان في كل مرحلة (التصميم، ثم التطوير) لضبط التفاصيل حسب رغبتك.",
          "أي خلل أو خطأ برمجي يُكتشف خلال 30 يومًا من التسليم النهائي يُصلح مجانًا.",
          "الطلبات الجديدة الخارجة عن النطاق المتفق عليه تُسعّر بشكل منفصل وبموافقتك المسبقة، ولا تُضاف إلى فاتورتك دون علمك.",
        ] },
        { id: "rp-ar-7", type: "heading", level: 2, text: "الاسترجاع: متى وكم تسترد" },
        { id: "rp-ar-8", type: "table", headers: ["الحالة", "ما تسترده"], rows: [
          ["الإلغاء قبل بدء العمل", "المبلغ المدفوع كاملًا"],
          ["الإلغاء أثناء التنفيذ", "قيمة المراحل التي لم يبدأ العمل عليها"],
          ["تأخري في التسليم أكثر من 14 يومًا عن الموعد المتفق عليه لسبب من جهتي", "حق الإلغاء واسترداد قيمة كل ما لم يُسلّم"],
          ["عدم مطابقة العمل للاتفاق وتعذّر إصلاحه", "قيمة الجزء غير المطابق"],
          ["بعد الاعتماد النهائي والتسليم", "لا يوجد استرداد، ويستمر ضمان إصلاح الأخطاء 30 يومًا"],
        ] },
        { id: "rp-ar-9", type: "paragraph", text: "المراحل التي اعتمدتها وتسلّمت ملفاتها تُعد منجزة، ويبقى ما سُلّم فيها ملكًا لك بعد سداد قيمتها." },
        { id: "rp-ar-10", type: "heading", level: 2, text: "ما لا يشمله الاسترجاع" },
        { id: "rp-ar-11", type: "list", items: [
          "مدفوعات الأطراف الأخرى مثل الاستضافة والدومين والقوالب والإضافات المدفوعة؛ تُسترد فقط وفق سياسة الجهة المزوّدة، وأساعدك في طلبها.",
          "الإلغاء بسبب تغيير فكرة المشروع أو متطلباته بعد اعتماد نطاق العمل، لما أُنجز منه حتى تاريخ الإلغاء.",
          "التوقف بسبب عدم تسليم المحتوى أو البيانات المطلوبة لأكثر من 30 يومًا دون تواصل؛ يُحفظ ما أُنجز ويمكن استكمال المشروع لاحقًا.",
        ] },
        { id: "rp-ar-12", type: "heading", level: 2, text: "كيف تطلب الاستبدال أو الاسترجاع" },
        { id: "rp-ar-13", type: "list", ordered: true, items: [
          "أرسل طلبك من صفحة التواصل أو عبر قناة التواصل المعتمدة بيننا، مع اسم المشروع وسبب الطلب.",
          "أرد عليك خلال 3 أيام عمل بخطة واضحة: إصلاح، أو إعادة تنفيذ، أو استرداد.",
          "يُرد أي مبلغ مستحق خلال 14 يوم عمل من الاتفاق عليه، بنفس وسيلة الدفع ما لم نتفق على غيرها.",
        ] },
        { id: "rp-ar-14", type: "quote", text: "هدفي أن تخرج من التعامل معي وأنت راضٍ عن النتيجة، لا أن أحتفظ بمبلغ لم أستحقه.", attribution: "أحمد حاتم" },
        { id: "rp-ar-15", type: "links", links: [
          { label: "الشروط والأحكام", href: "/terms" },
          { label: "ابدأ طلب مشروع", href: "/contact" },
        ] },
      ],
      seo: createMockSeo("سياسة الاستبدال والاسترجاع | أحمد حاتم", "كيف أضمن حقك كعميل: تعديل العمل حتى يطابق الاتفاق، ورد المبالغ عن أي جزء لم يُنفّذ، ومواعيد واضحة لكل طلب."),
    },
    en: {
      eyebrow: "Refund & revision policy",
      title: "What we agreed, or your money back.",
      summary: "Because I deliver a service rather than a boxed product, a “replacement” means reworking the delivery until it matches our agreement, and a “refund” means returning payment for any part that was not delivered. This policy protects every client who works with me.",
      body: [
        { id: "rp-en-1", type: "heading", level: 2, text: "My promise before the details" },
        { id: "rp-en-2", type: "paragraph", text: "You will never pay for work that was not done, and you will never receive work that does not match our written agreement. Every payment is tied to a clear milestone, and every milestone has acceptance criteria you review and approve yourself." },
        { id: "rp-en-3", type: "list", items: [
          "A written scope of work, approved by you before anything starts.",
          "Payments tied to milestones, not to hours.",
          "A preview of every milestone before you approve it.",
          "A refund for any milestone that has not started.",
        ] },
        { id: "rp-en-4", type: "heading", level: 2, text: "Revisions: reworking until it matches the agreement" },
        { id: "rp-en-5", type: "paragraph", text: "If any part of a delivery does not match the agreed scope, I redo it at no extra cost, as many times as needed, until it does." },
        { id: "rp-en-6", type: "list", items: [
          "Two rounds of revisions are included in each phase (design, then development) to fine-tune the details to your taste.",
          "Any bug found within 30 days of final delivery is fixed free of charge.",
          "New requests outside the agreed scope are quoted separately and only with your prior approval; nothing is added to your invoice without your knowledge.",
        ] },
        { id: "rp-en-7", type: "heading", level: 2, text: "Refunds: when and how much" },
        { id: "rp-en-8", type: "table", headers: ["Situation", "What you get back"], rows: [
          ["Cancellation before work starts", "The full amount paid"],
          ["Cancellation during the project", "The value of milestones not yet started"],
          ["I am more than 14 days late on an agreed deadline for reasons on my side", "The right to cancel and a refund for everything not delivered"],
          ["The work does not match the agreement and cannot be corrected", "The value of the non-conforming part"],
          ["After final approval and handover", "No refund; the 30-day bug-fix guarantee still applies"],
        ] },
        { id: "rp-en-9", type: "paragraph", text: "Milestones you approved and received are considered delivered, and what was delivered in them remains yours once paid for." },
        { id: "rp-en-10", type: "heading", level: 2, text: "What refunds do not cover" },
        { id: "rp-en-11", type: "list", items: [
          "Third-party costs such as hosting, domains, and paid themes or plugins; these follow the provider’s own refund policy, and I will help you request them.",
          "Cancellation because the project idea or requirements changed after the scope was approved, for the work completed up to that date.",
          "Pauses caused by missing content or information for more than 30 days without contact; completed work is kept and the project can resume later.",
        ] },
        { id: "rp-en-12", type: "heading", level: 2, text: "How to request a revision or refund" },
        { id: "rp-en-13", type: "list", ordered: true, items: [
          "Send your request through the contact page or our agreed communication channel, with the project name and the reason.",
          "I reply within 3 business days with a clear plan: a fix, a redo, or a refund.",
          "Any amount due is refunded within 14 business days of agreeing on it, to the original payment method unless we agree otherwise.",
        ] },
        { id: "rp-en-14", type: "quote", text: "My goal is for you to leave happy with the result, not for me to keep money I have not earned.", attribution: "Ahmed Hatem" },
        { id: "rp-en-15", type: "links", links: [
          { label: "Terms & conditions", href: "/en/terms" },
          { label: "Start a project request", href: "/en/contact" },
        ] },
      ],
      seo: createMockSeo("Refund & revision policy | Ahmed Hatem", "How I protect your rights as a client: rework until the delivery matches the agreement, refunds for anything not delivered, and clear response times."),
    },
  },
};

export const termsPage: StaticPage = {
  id: "page-terms",
  key: "terms",
  updatedAt: UPDATED,
  translations: {
    ar: {
      eyebrow: "الشروط والأحكام",
      title: "اتفاق عادل يحفظ حقك وحقي.",
      summary: "هذه الشروط تنظم العمل بيني وبين العميل في مشاريع تصميم وتطوير المواقع وما يتصل بها. هدفها أن يعرف كل طرف ما له وما عليه بوضوح، قبل أن نبدأ.",
      body: [
        { id: "t-ar-1", type: "heading", level: 2, text: "1. الاتفاق ونطاق العمل" },
        { id: "t-ar-2", type: "paragraph", text: "يبدأ أي مشروع بعرض مكتوب يحدد نطاق العمل، والمراحل، والمدة، والسعر، ومعايير القبول. اعتمادك للعرض أو سداد الدفعة الأولى يعني موافقتك على هذه الشروط وعلى نطاق العمل المذكور فيه. ما لم يُذكر في نطاق العمل لا يُعد جزءًا منه." },
        { id: "t-ar-3", type: "heading", level: 2, text: "2. الأسعار والدفع" },
        { id: "t-ar-4", type: "list", items: [
          "يُدفع عربون بنسبة 50% قبل بدء العمل، ويُسدد الباقي عند التسليم، أو تُقسّم الدفعات على المراحل حسب ما يحدده العرض.",
          "الأسعار ثابتة لنطاق العمل المعتمد، ولا تتغير إلا إذا تغيّر النطاق بموافقة الطرفين كتابيًا.",
          "تكاليف الأطراف الأخرى (الاستضافة، الدومين، القوالب والإضافات المدفوعة) تُدفع من العميل مباشرة أو تُذكر منفصلة في العرض.",
          "يُسلَّم الموقع النهائي وبيانات إدارته كاملة بعد سداد كامل المستحقات.",
        ] },
        { id: "t-ar-5", type: "heading", level: 2, text: "3. ما ألتزم به لك" },
        { id: "t-ar-6", type: "list", items: [
          "تنفيذ العمل باحترافية ووفق أفضل الممارسات المتعارف عليها في الأداء والأمان وتجربة الاستخدام.",
          "الالتزام بالمواعيد المتفق عليها، وإبلاغك فورًا بأي ظرف قد يؤثر عليها.",
          "إطلاعك على التقدم بانتظام ومعاينة كل مرحلة قبل اعتمادها.",
          "الحفاظ على سرية بياناتك ومعلومات مشروعك وعدم مشاركتها مع أي طرف.",
          "إصلاح أي خطأ برمجي يُكتشف خلال 30 يومًا من التسليم النهائي دون مقابل.",
        ] },
        { id: "t-ar-7", type: "heading", level: 2, text: "4. ما يلتزم به العميل" },
        { id: "t-ar-8", type: "list", items: [
          "تقديم المحتوى والصور والبيانات والصلاحيات اللازمة في الوقت المتفق عليه.",
          "مراجعة المراحل والرد على الاستفسارات خلال مدة معقولة لا تتجاوز 7 أيام عمل.",
          "التأكد من امتلاكه حقوق استخدام أي محتوى أو شعارات أو صور يقدمها للمشروع.",
          "سداد الدفعات في مواعيدها المتفق عليها.",
        ] },
        { id: "t-ar-9", type: "paragraph", text: "أي تأخير في تسليم المواد أو المراجعات من جهة العميل يُمدّد موعد التسليم بنفس المدة تلقائيًا." },
        { id: "t-ar-10", type: "heading", level: 2, text: "5. التعديلات والطلبات الإضافية" },
        { id: "t-ar-11", type: "paragraph", text: "تشمل كل مرحلة جولتين من التعديلات. التعديلات التي تصحح عدم مطابقة العمل للاتفاق مجانية دائمًا. أما الطلبات الجديدة الخارجة عن النطاق فتُسعّر وتُجدول بعرض منفصل ولا يُبدأ فيها إلا بموافقتك." },
        { id: "t-ar-12", type: "heading", level: 2, text: "6. الملكية الفكرية" },
        { id: "t-ar-13", type: "list", items: [
          "بعد سداد كامل المستحقات تنتقل إليك ملكية الموقع وتصميمه ومحتواه الخاص بمشروعك.",
          "تبقى الأدوات والمكونات البرمجية العامة التي أستخدمها في مشاريع متعددة ملكًا لي، مع منحك ترخيصًا دائمًا لاستخدامها داخل موقعك.",
          "القوالب والإضافات والخطوط التابعة لأطراف أخرى تخضع لتراخيص أصحابها.",
          "يحق لي عرض المشروع في معرض أعمالي وذكره كنموذج، ما لم تطلب كتابيًا عدم عرضه أو عرضه دون اسم.",
        ] },
        { id: "t-ar-14", type: "heading", level: 2, text: "7. السرية وبيانات الدخول" },
        { id: "t-ar-15", type: "paragraph", text: "أتعامل مع بيانات الدخول والمعلومات التي تشاركها كمعلومات سرية، وأستخدمها لغرض المشروع فقط. أنصحك بتغيير كلمات المرور بعد انتهاء العمل، وأسلمك قائمة بكل الحسابات التي أُنشئت باسمك." },
        { id: "t-ar-16", type: "heading", level: 2, text: "8. حدود المسؤولية" },
        { id: "t-ar-17", type: "list", items: [
          "لا أتحمل مسؤولية الأعطال الناتجة عن الاستضافة أو خدمات الأطراف الأخرى أو تعديلات يجريها العميل أو غيره بعد التسليم.",
          "لا أضمن نتائج تجارية بعينها مثل ترتيب محدد في محركات البحث أو حجم مبيعات، لأنها تعتمد على عوامل خارج نطاق التنفيذ.",
          "في جميع الأحوال، لا تتجاوز مسؤوليتي قيمة ما دفعه العميل عن المشروع.",
        ] },
        { id: "t-ar-18", type: "heading", level: 2, text: "9. الإلغاء والإنهاء" },
        { id: "t-ar-19", type: "paragraph", text: "يحق لأي طرف إنهاء التعاقد بإشعار كتابي. تُحتسب المبالغ المستحقة والمستردة وفق سياسة الاستبدال والاسترجاع، ويُسلَّم للعميل كل ما أُنجز ودُفعت قيمته." },
        { id: "t-ar-20", type: "heading", level: 2, text: "10. التواصل وحل الخلافات" },
        { id: "t-ar-21", type: "paragraph", text: "يُعتمد التواصل المكتوب (البريد أو المحادثة المتفق عليها) لتوثيق القرارات والموافقات. أي خلاف يُحل وديًا أولًا خلال 14 يومًا من إثارته، فإن تعذّر ذلك يُحتكم إلى القوانين المعمول بها." },
        { id: "t-ar-22", type: "heading", level: 2, text: "11. تحديث الشروط" },
        { id: "t-ar-23", type: "paragraph", text: "قد أحدّث هذه الشروط من وقت لآخر، ويظهر تاريخ آخر تحديث في هذه الصفحة. المشاريع القائمة تخضع للشروط السارية وقت اعتماد عرضها." },
        { id: "t-ar-24", type: "links", links: [
          { label: "سياسة الاستبدال والاسترجاع", href: "/refund-policy" },
          { label: "تواصل معي", href: "/contact" },
        ] },
      ],
      seo: createMockSeo("الشروط والأحكام | أحمد حاتم", "شروط التعاقد على تصميم وتطوير المواقع: نطاق العمل، الدفع، الملكية الفكرية، السرية، والتزامات كل طرف."),
    },
    en: {
      eyebrow: "Terms & conditions",
      title: "A fair agreement that protects us both.",
      summary: "These terms govern website design and development work between me and my clients. Their purpose is simple: both sides know exactly what they are entitled to and responsible for before we begin.",
      body: [
        { id: "t-en-1", type: "heading", level: 2, text: "1. Agreement and scope" },
        { id: "t-en-2", type: "paragraph", text: "Every project starts with a written proposal that defines the scope, milestones, timeline, price, and acceptance criteria. Approving the proposal or paying the first instalment means you accept these terms and the scope it describes. Anything not listed in the scope is not part of it." },
        { id: "t-en-3", type: "heading", level: 2, text: "2. Pricing and payment" },
        { id: "t-en-4", type: "list", items: [
          "A 50% deposit is paid before work starts and the balance on delivery, or payments are split across milestones as set out in the proposal.",
          "Prices are fixed for the approved scope and change only if the scope changes with both parties’ written agreement.",
          "Third-party costs (hosting, domain, paid themes and plugins) are paid by the client directly or listed separately in the proposal.",
          "The final website and all its admin credentials are handed over once all dues are paid.",
        ] },
        { id: "t-en-5", type: "heading", level: 2, text: "3. What I commit to" },
        { id: "t-en-6", type: "list", items: [
          "Professional work that follows accepted best practice for performance, security, and usability.",
          "Meeting the agreed deadlines, and telling you immediately about anything that might affect them.",
          "Regular progress updates and a preview of every milestone before you approve it.",
          "Keeping your data and project information confidential and never sharing it.",
          "Fixing any bug found within 30 days of final delivery at no cost.",
        ] },
        { id: "t-en-7", type: "heading", level: 2, text: "4. What the client commits to" },
        { id: "t-en-8", type: "list", items: [
          "Providing content, images, information, and access on the agreed schedule.",
          "Reviewing milestones and answering questions within a reasonable time, no longer than 7 business days.",
          "Holding the rights to any content, logos, or images supplied for the project.",
          "Paying instalments on their agreed dates.",
        ] },
        { id: "t-en-9", type: "paragraph", text: "Any delay in materials or feedback from the client extends the delivery date by the same amount of time." },
        { id: "t-en-10", type: "heading", level: 2, text: "5. Revisions and additional requests" },
        { id: "t-en-11", type: "paragraph", text: "Each phase includes two rounds of revisions. Fixes that bring the work back in line with the agreement are always free. New requests outside the scope are quoted and scheduled in a separate proposal and only started with your approval." },
        { id: "t-en-12", type: "heading", level: 2, text: "6. Intellectual property" },
        { id: "t-en-13", type: "list", items: [
          "Once all dues are paid, ownership of the website, its design, and its project-specific content transfers to you.",
          "General tools and code components I use across projects remain mine, with a perpetual licence for you to use them within your website.",
          "Third-party themes, plugins, and fonts are subject to their owners’ licences.",
          "I may show the project in my portfolio as an example of my work, unless you ask in writing that it be hidden or shown anonymously.",
        ] },
        { id: "t-en-14", type: "heading", level: 2, text: "7. Confidentiality and credentials" },
        { id: "t-en-15", type: "paragraph", text: "I treat the credentials and information you share as confidential and use them only for the project. I recommend changing passwords after the work ends, and I hand you a list of every account created in your name." },
        { id: "t-en-16", type: "heading", level: 2, text: "8. Limitation of liability" },
        { id: "t-en-17", type: "list", items: [
          "I am not responsible for failures caused by hosting, third-party services, or changes made by the client or others after handover.",
          "I do not guarantee specific business outcomes such as a particular search ranking or sales volume, as these depend on factors outside the build.",
          "In all cases, my liability does not exceed the amount the client paid for the project.",
        ] },
        { id: "t-en-18", type: "heading", level: 2, text: "9. Cancellation and termination" },
        { id: "t-en-19", type: "paragraph", text: "Either party may end the engagement with written notice. Amounts due and refunds are calculated under the refund and revision policy, and the client receives everything completed and paid for." },
        { id: "t-en-20", type: "heading", level: 2, text: "10. Communication and disputes" },
        { id: "t-en-21", type: "paragraph", text: "Written communication (email or the agreed chat channel) is used to record decisions and approvals. Any disagreement is first resolved amicably within 14 days of being raised; failing that, the applicable laws govern." },
        { id: "t-en-22", type: "heading", level: 2, text: "11. Changes to these terms" },
        { id: "t-en-23", type: "paragraph", text: "I may update these terms from time to time, and the last update date appears on this page. Ongoing projects follow the terms in force when their proposal was approved." },
        { id: "t-en-24", type: "links", links: [
          { label: "Refund & revision policy", href: "/en/refund-policy" },
          { label: "Contact me", href: "/en/contact" },
        ] },
      ],
      seo: createMockSeo("Terms & conditions | Ahmed Hatem", "Terms for website design and development projects: scope, payment, intellectual property, confidentiality, and each party’s responsibilities."),
    },
  },
};

export const legalPages = [refundPolicyPage, termsPage] as const;
