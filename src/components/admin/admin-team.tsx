"use client";

import { useEffect, useState } from "react";

import { adminRequest } from "./admin-api";
import styles from "./admin.module.css";

interface TeamMember {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  lastSignInAt: string | null;
  mfaEnabled: boolean;
  isOwner: boolean;
  isSelf: boolean;
}

const dateFormat = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" });

function formatDate(value: string | null) {
  if (!value) return "لم يسجّل الدخول بعد";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

export function AdminTeam() {
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [canManage, setCanManage] = useState(false);
  const [revision, setRevision] = useState(0);
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    adminRequest<{ users: TeamMember[]; canManage: boolean }>("/admin/users", { signal: controller.signal })
      .then((result) => { setMembers(result.users); setCanManage(result.canManage); })
      .catch((caught) => { if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : "تعذّر تحميل المشرفين."); });
    return () => controller.abort();
  }, [revision]);

  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("password") !== data.get("confirmPassword")) {
      setError("كلمتا المرور للمشرف الجديد غير متطابقتين.");
      return;
    }
    setPending(true);
    setError("");
    setMessage("");
    try {
      await adminRequest("/admin/users", {
        method: "POST",
        body: JSON.stringify({ displayName: data.get("displayName"), email: data.get("email"), password: data.get("password"), currentPassword: data.get("currentPassword") }),
      });
      form.reset();
      setAdding(false);
      setMessage(`تمت إضافة ${String(data.get("displayName"))}. أرسل له البريد وكلمة المرور بطريقة آمنة، ويمكنه تفعيل التحقق بخطوتين من «الأمان والتشغيل».`);
      setRevision((value) => value + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "تعذّر إضافة المشرف.");
    } finally {
      setPending(false);
    }
  }

  async function remove(event: React.FormEvent<HTMLFormElement>, member: TeamMember) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    setMessage("");
    try {
      await adminRequest(`/admin/users/${member.id}`, { method: "DELETE", body: JSON.stringify({ currentPassword: data.get("currentPassword") }) });
      setRemovingId(null);
      setMessage(`تم حذف ${member.displayName} وإلغاء صلاحيته فورًا.`);
      setRevision((value) => value + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "تعذّر حذف المشرف.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.teamView}>
      <section className={styles.teamPanel} aria-labelledby="team-title">
        <header>
          <div>
            <h2 id="team-title">المشرفون</h2>
            <p>{canManage ? "أضف من يساعدك في إدارة المحتوى، واحذف أي حساب لم يعد يحتاج الدخول." : "إضافة المشرفين وحذفهم متاحة لمالك الموقع فقط."}</p>
          </div>
          {canManage && !adding ? <button type="button" className={styles.primaryAction} onClick={() => { setAdding(true); setRemovingId(null); setMessage(""); setError(""); }}>+ إضافة مشرف</button> : null}
        </header>

        {adding ? (
          <form className={styles.teamForm} onSubmit={(event) => void add(event)}>
            <h3>مشرف جديد</h3>
            <div className={styles.fieldsGrid}>
              <label className={styles.formField}><span>الاسم</span><input name="displayName" required minLength={2} maxLength={80} autoComplete="off" /></label>
              <label className={styles.formField}><span>البريد الإلكتروني</span><input name="email" type="email" required dir="ltr" autoComplete="off" /></label>
              <label className={styles.formField}><span>كلمة المرور <small>12 حرفًا على الأقل</small></span><input name="password" type="password" required minLength={12} maxLength={128} dir="ltr" autoComplete="new-password" /></label>
              <label className={styles.formField}><span>تأكيد كلمة المرور</span><input name="confirmPassword" type="password" required minLength={12} maxLength={128} dir="ltr" autoComplete="new-password" /></label>
            </div>
            <label className={`${styles.formField} ${styles.confirmField}`}><span>كلمة مرورك الحالية <small>للتأكيد</small></span><input name="currentPassword" type="password" required dir="ltr" autoComplete="current-password" /></label>
            <div className={styles.formActions}>
              <button type="submit" className={styles.primaryAction} disabled={pending} aria-busy={pending}>{pending ? "جارٍ الإضافة…" : "إضافة المشرف"}</button>
              <button type="button" className={styles.secondaryAction} disabled={pending} onClick={() => setAdding(false)}>إلغاء</button>
            </div>
          </form>
        ) : null}

        {message ? <p className={styles.notice} role="status">{message}</p> : null}
        {error ? <p className={styles.noticeError} role="alert">{error}</p> : null}

        {members === null && !error ? <p className={styles.inlineEmpty}>جارٍ تحميل المشرفين…</p> : null}
        <ul className={styles.teamList}>
          {members?.map((member) => (
            <li key={member.id}>
              <div className={styles.teamAvatar} aria-hidden="true">{member.displayName.trim().charAt(0).toUpperCase()}</div>
              <div className={styles.teamIdentity}>
                <b>{member.displayName}{member.isSelf ? <small> (أنت)</small> : null}</b>
                <bdi dir="ltr">{member.email}</bdi>
              </div>
              <div className={styles.teamBadges}>
                <span data-tone={member.isOwner ? "owner" : "default"}>{member.isOwner ? "مالك الموقع" : "مشرف"}</span>
                <span data-tone={member.mfaEnabled ? "good" : "warn"}>{member.mfaEnabled ? "تحقق بخطوتين" : "بدون تحقق بخطوتين"}</span>
              </div>
              <dl className={styles.teamDates}>
                <div><dt>أُضيف</dt><dd>{formatDate(member.createdAt)}</dd></div>
                <div><dt>آخر دخول</dt><dd>{formatDate(member.lastSignInAt)}</dd></div>
              </dl>
              {canManage && !member.isOwner && !member.isSelf ? (
                removingId === member.id ? (
                  <form className={styles.removeConfirm} onSubmit={(event) => void remove(event, member)}>
                    <label className={styles.formField}><span>اكتب كلمة مرورك لتأكيد حذف {member.displayName}</span><input name="currentPassword" type="password" required dir="ltr" autoComplete="current-password" autoFocus /></label>
                    <div className={styles.formActions}>
                      <button type="submit" className={styles.dangerAction} disabled={pending} aria-busy={pending}>{pending ? "جارٍ الحذف…" : "حذف نهائيًا"}</button>
                      <button type="button" className={styles.secondaryAction} disabled={pending} onClick={() => setRemovingId(null)}>إلغاء</button>
                    </div>
                  </form>
                ) : (
                  <button type="button" className={styles.dangerButton} onClick={() => { setRemovingId(member.id); setAdding(false); setMessage(""); setError(""); }}>حذف</button>
                )
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
