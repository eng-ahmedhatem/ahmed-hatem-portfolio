import Link from "next/link";

import type { ResolvedSiteSettings } from "@/domain/content/types";

import { Container } from "../ui/container";
import styles from "./site-footer.module.css";

const labels = {
  ar: { contact: "تواصل", pages: "الصفحات", top: "إلى الأعلى", lead: "مواقع تُبنى بعناية،\nوتعمل لصالح عملك.", legal: "روابط قانونية", terms: "الشروط والأحكام", refund: "سياسة الاستبدال والاسترجاع" },
  en: { contact: "Contact", pages: "Pages", top: "Back to top", lead: "Websites built with care,\nworking for your business.", legal: "Legal", terms: "Terms & conditions", refund: "Refund & revision policy" },
};

export function SiteFooter({ settings }: { settings: ResolvedSiteSettings }) {
  const copy = labels[settings.locale];
  const { identity } = settings;
  const footerText = settings.footerText?.trim()
    || `© ${new Date().getFullYear()} ${settings.brandName} — ${settings.copyrightLabel}`;
  const socialLabel = (id: string, fallback: string) =>
    id === "whatsapp" ? settings.whatsappLabel : id === "facebook" ? settings.facebookLabel : fallback;

  return (
    <footer className={styles.footer}>
      <Container className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.intro}>
            <p className={styles.role}>{settings.brandDescriptor}</p>
            <p className={styles.lead}>{copy.lead}</p>
          </div>

          <nav className={styles.column} aria-label={settings.footerNavigationLabel}>
            <h2>{copy.pages}</h2>
            <ul>
              {settings.navigation.map((item) => (
                <li key={item.key}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {identity.email || identity.socialLinks.length ? (
            <div className={styles.column}>
              <h2>{copy.contact}</h2>
              <ul>
                {identity.email ? (
                  <li>
                    <a href={`mailto:${identity.email}`} dir="ltr" translate="no">{identity.email}</a>
                  </li>
                ) : null}
                {identity.socialLinks.map((link) => (
                  <li key={link.id}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer">
                      {socialLabel(link.id, link.label)}
                      <span className={styles.external} aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {/* The name as a closing signature; the logo already names the site in the header. */}
        <p className={styles.signature} aria-hidden="true">{settings.brandName}</p>

        <div className={styles.bottom}>
          <p>{footerText}</p>
          <nav className={styles.legal} aria-label={copy.legal}>
            <Link href={settings.locale === "ar" ? "/terms" : "/en/terms"}>{copy.terms}</Link>
            <Link href={settings.locale === "ar" ? "/refund-policy" : "/en/refund-policy"}>{copy.refund}</Link>
          </nav>
          <a className={styles.toTop} href="#">
            {copy.top}
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </Container>
    </footer>
  );
}
