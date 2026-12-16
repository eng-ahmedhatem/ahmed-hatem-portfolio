import assert from "node:assert/strict";
import { test } from "node:test";

import { handleAdminUsers, isSiteOwner } from "../server/admin-users";

const editor = { id: "00000000-0000-4000-8000-000000000002", email: "editor@portfolio.example", displayName: "Editor" };

test("only the configured site owner can manage administrators", () => {
  assert.equal(isSiteOwner({ email: "OWNER@portfolio.example" }), true);
  assert.equal(isSiteOwner({ email: editor.email }), false);
});

test("a non-owner administrator cannot add or remove administrators", async () => {
  const add = await handleAdminUsers(new Request("http://localhost/api/cms/admin/users", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "x@y.z", displayName: "X", password: "a-very-long-password", currentPassword: "p" }) }), "admin/users", editor);
  assert.equal(add?.status, 403);
  const remove = await handleAdminUsers(new Request("http://localhost/api/cms/admin/users/00000000-0000-4000-8000-000000000003", { method: "DELETE" }), "admin/users/00000000-0000-4000-8000-000000000003", editor);
  assert.equal(remove?.status, 403);
});

test("unrelated routes fall through", async () => {
  assert.equal(await handleAdminUsers(new Request("http://localhost/x", { method: "GET" }), "admin/content", editor), null);
});
