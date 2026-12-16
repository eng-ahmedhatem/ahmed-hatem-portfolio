import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";

import styles from "./about-preview.module.css";

interface AboutPreviewProps {
  about: {
    locale: "ar" | "en";
    intro: { id: string; eyebrow?: string; title: string };
    experienceNumber: string;
    experienceUnit: string;
    title: string;
    summary: string;
    primarySkill: string;
    secondarySkills: readonly string[];
    location?: string;
    email?: string;
    employment?: { label: string; role: string; company: string; description: string; url: string };
  };
}

const labels = {
  ar: { focus: "مجالات العمل", location: "العنوان", email: "البريد الإلكتروني" },
  en: { focus: "Areas of work", location: "Based in", email: "Email" },
};

/**
 * Editorial about block: the story on one side, a factual record on the other.
 * The portrait already leads the page in the hero, so it is not repeated here.
 */
export function AboutPreview({ about }: AboutPreviewProps) {
  const copy = labels[about.locale];

  return (
    <section id="about" tabIndex={-1} className={styles.section} aria-labelledby={`${about.intro.id}-title`}>
      <Container className={styles.layout}>
        <Reveal className={styles.story} from="start" locale={about.locale} distance={24} amount={0.3}>
          {about.intro.eyebrow ? <p className={styles.eyebrow}>{about.intro.eyebrow}</p> : null}
          {about.primarySkill ? <p className={styles.kicker}>{about.primarySkill}</p> : null}
          <h2 id={`${about.intro.id}-title`}>{about.title}</h2>
          <p className={styles.summary}>{about.summary}</p>
        </Reveal>

        <Reveal className={styles.record} from="up" locale={about.locale} delay={0.08} distance={20} amount={0.25}>
          <dl className={styles.facts}>
            <div className={styles.years}>
              <dt>{about.experienceUnit}</dt>
              <dd translate="no">{about.experienceNumber}</dd>
            </div>
            {about.location?.trim() ? (
              <div className={styles.location}>
                <dt>{copy.location}</dt>
                <dd>{about.location}</dd>
              </div>
            ) : null}
            {about.email?.trim() ? (
              <div className={styles.location}>
                <dt>{copy.email}</dt>
                <dd><a className={styles.email} href={`mailto:${about.email.trim()}`} dir="ltr" translate="no">{about.email.trim()}</a></dd>
              </div>
            ) : null}
            {about.employment ? (
              <div className={styles.employment}>
                <dt>{about.employment.label}</dt>
                <dd>
                  <a href={about.employment.url} target="_blank" rel="noopener noreferrer">
                    {about.employment.company}
                    <span aria-hidden="true">↗</span>
                  </a>
                  <strong>{about.employment.role}</strong>
                  <p>{about.employment.description}</p>
                </dd>
              </div>
            ) : null}
            <div className={styles.skills}>
              <dt>{copy.focus}</dt>
              <dd>
                <ul>
                  {about.secondarySkills.map((skill) => (
                    <li key={skill} translate="no">{skill}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </Reveal>
      </Container>
    </section>
  );
}
