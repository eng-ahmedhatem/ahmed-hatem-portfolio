import Image from "next/image";
import Link from "next/link";

import type { ResolvedSiteSettings } from "@/domain/content/types";
import { getLocaleHomepagePath } from "@/lib/i18n/config";

import { Container } from "../ui/container";
import styles from "./site-footer.module.css";

const labels = {
  ar: { contact: "تواصل مباشر", pages: "الصفحات", top: "إلى الأعلى" },
  en: { contact: "Direct contact", pages: "Pages", top: "Back to top" },
};

export function SiteFooter({ settings }: { settings: ResolvedSiteSettings }) {
  const copy = labels[settings.locale];
  const { identity } = settings;
  const footerText = settings.footerText?.trim()
    || `© ${new Date().getFullYear()} ${settings.brandName} — ${settings.copyrightLabel}`;
  const socialLabel = (id: string, fallback: string) =>
    id === "whatsapp" ? settings.whatsappLabel : id === "facebook" ? settings.facebookLabel : fallback;
  const hasLogo = Boolean(identity.logoSrc && identity.logoWidth && identity.logoHeight);

  return (
    <footer className={styles.footer}>
      <Container className={styles.inner}>
        <div className={styles.brand}>
          <Link className={styles.brandLink} href={getLocaleHomepagePath(settings.locale)}>
            {hasLogo ? (
              <Image
                className={styles.logo}
                src={identity.logoSrc!}
                width={identity.logoWidth!}
                height={identity.logoHeight!}
                sizes="180px"
                alt={settings.brandName}
              />
            ) : (
              <span className={styles.brandName}>{settings.brandName}</span>
            )}
          </Link>
          <p>{settings.brandDescriptor}</p>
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

        <div className={styles.bottom}>
          <p>{footerText}</p>
          <a className={styles.top} href="#">
            {copy.top}
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </Container>
    </footer>
  );
}
