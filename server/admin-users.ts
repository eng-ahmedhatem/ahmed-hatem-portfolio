import { randomUUID } from "node:crypto";

import { z } from "zod";

import { isActiveAdministrator, type AdminIdentity } from "./auth-core";
import { serverConfig } from "./config";
import { requestLimit } from "./rate-limit";
import { readRequestJson } from "./request-body";
import { createSupabaseAuthClient, getSupabaseAdmin } from "./supabase";

/**
 * Administrator management.
 *
 * Every administrator can see the team. Only the site owner (ADMIN_EMAIL) can
 * add or remove administrators, and every change needs the owner's current
 * password, so a stolen session alone cannot grant or remove access. The owner
 * account and the signed-in account can never be removed here.
 */

const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const passwordField = z.string().min(1).max(256);
const createSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  displayName: z.string().trim().min(2).max(80),
  password: z.string().min(12).max(128),
  currentPassword: passwordField,
});
const removeSchema = z.object({ currentPassword: passwordField });

export function isSiteOwner(admin: Pick<AdminIdentity, "email">) {
  return Boolean(serverConfig.adminEmail) && admin.email.toLowerCase() === serverConfig.adminEmail;
}

async function confirmOwnerPassword(admin: AdminIdentity, password: string) {
  const client = createSupabaseAuthClient();
  const { data, error } = await client.auth.signInWithPassword({ email: admin.email, password });
  const confirmed = !error && data.user?.id === admin.id;
  if (data.session) await client.auth.signOut({ scope: "local" }).catch(() => undefined);
  return confirmed;
}

async function audit(admin: AdminIdentity, action: "content.create" | "content.delete", targetId: string, metadata: Record<string, unknown>) {
  // The audit table predates team management; its action list is fixed by an
  // applied migration, so team changes are recorded under entity "admin-user".
  const { error } = await getSupabaseAdmin().from("admin_audit_log").insert({
    actor_id: admin.id,
    actor_email: admin.email,
    action,
    entity_kind: "admin-user",
    entity_id: targetId,
    metadata,
  });
  if (error) throw new Error(`Unable to write the administration audit log: ${error.message}`);
}

async function listAdministrators() {
  const { data, error } = await getSupabaseAdmin().auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) throw new Error(`Unable to list administrators: ${error.message}`);
  return data.users;
}

export async function handleAdminUsers(request: Request, route: string, admin: AdminIdentity): Promise<Response | null> {
  const owner = isSiteOwner(admin);

  if (route === "admin/users" && request.method === "GET") {
    const users = (await listAdministrators())
      .filter((user) => user.email && isActiveAdministrator(user))
      .map((user) => ({
        id: user.id,
        email: user.email!,
        displayName: String(user.user_metadata?.display_name || user.email),
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
        mfaEnabled: Boolean(user.factors?.some((factor) => factor.status === "verified")),
        isOwner: user.email!.toLowerCase() === serverConfig.adminEmail,
        isSelf: user.id === admin.id,
      }))
      .sort((a, b) => Number(b.isOwner) - Number(a.isOwner) || a.createdAt.localeCompare(b.createdAt));
    return answer({ users, canManage: owner });
  }

  if (route === "admin/users" && request.method === "POST") {
    if (!owner) return answer({ error: "إضافة المشرفين متاحة لمالك الموقع فقط." }, 403);
    const limited = await requestLimit(request, "admin-users", 10, 900);
    if (limited) return limited;
    const input = createSchema.safeParse(await readRequestJson(request));
    if (!input.success) {
      const field = input.error.issues[0]?.path[0];
      const message = field === "password"
        ? "كلمة مرور المشرف الجديد يجب أن تكون 12 حرفًا على الأقل."
        : field === "email" ? "أدخل بريدًا صحيحًا." : field === "displayName" ? "أدخل اسمًا من حرفين على الأقل." : "أكمل كل الحقول.";
      return answer({ error: message }, 400);
    }
    if (!(await confirmOwnerPassword(admin, input.data.currentPassword))) return answer({ error: "كلمة مرورك الحالية غير صحيحة." }, 401);
    const users = await listAdministrators();
    if (users.some((user) => user.email?.toLowerCase() === input.data.email)) return answer({ error: "هذا البريد مسجل بالفعل." }, 409);
    const { data, error } = await getSupabaseAdmin().auth.admin.createUser({
      email: input.data.email,
      password: input.data.password,
      email_confirm: true,
      app_metadata: { role: "admin", session_version: randomUUID() },
      user_metadata: { display_name: input.data.displayName },
    });
    if (error || !data.user) return answer({ error: "تعذّر إنشاء المشرف. حاول مجددًا." }, 502);
    await audit(admin, "content.create", data.user.id, { operation: "admin.create", email: input.data.email });
    return answer({ user: { id: data.user.id, email: input.data.email, displayName: input.data.displayName } }, 201);
  }

  const match = /^admin\/users\/([0-9a-f-]{36})$/i.exec(route);
  if (match && request.method === "DELETE") {
    if (!owner) return answer({ error: "حذف المشرفين متاح لمالك الموقع فقط." }, 403);
    const limited = await requestLimit(request, "admin-users", 10, 900);
    if (limited) return limited;
    const targetId = match[1].toLowerCase();
    if (targetId === admin.id) return answer({ error: "لا يمكنك حذف حسابك الحالي." }, 400);
    const input = removeSchema.safeParse(await readRequestJson(request));
    if (!input.success) return answer({ error: "أدخل كلمة مرورك الحالية للتأكيد." }, 400);
    if (!(await confirmOwnerPassword(admin, input.data.currentPassword))) return answer({ error: "كلمة مرورك الحالية غير صحيحة." }, 401);
    const { data, error } = await getSupabaseAdmin().auth.admin.getUserById(targetId);
    if (error || !data.user || !isActiveAdministrator(data.user)) return answer({ error: "المشرف غير موجود." }, 404);
    if (data.user.email?.toLowerCase() === serverConfig.adminEmail) return answer({ error: "لا يمكن حذف حساب مالك الموقع." }, 400);
    const removed = await getSupabaseAdmin().auth.admin.deleteUser(targetId);
    if (removed.error) return answer({ error: "تعذّر حذف المشرف. حاول مجددًا." }, 502);
    await audit(admin, "content.delete", targetId, { operation: "admin.delete", email: data.user.email });
    return answer({ removed: true });
  }

  return null;
}
