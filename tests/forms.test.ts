import { test } from "node:test";
import assert from "node:assert/strict";
import { authSchema, taskSchema } from "../src/schemas/forms.ts";
import { requireAccessToken, setAccessToken } from "../src/api/session.ts";
test("login requires username and password of at least six characters", () => {
  assert.equal(
    authSchema.safeParse({ username: " ", password: "123" }).success,
    false,
  );
  assert.equal(
    authSchema.safeParse({ username: "emilys", password: "emilyspass" })
      .success,
    true,
  );
});
test("task schema trims whitespace and rejects invalid priority and blank titles", () => {
  const draft = {
    title: " Test ",
    description: " Details ",
    category: " React ",
    priority: "high",
  };
  assert.equal(taskSchema.parse(draft).title, "Test");
  assert.equal(taskSchema.safeParse({ ...draft, title: "   " }).success, false);
  assert.equal(
    taskSchema.safeParse({ ...draft, priority: "urgent" }).success,
    false,
  );
});
test("token guard rejects guest and logout; accepts active session", () => {
  setAccessToken(null);
  assert.throws(() => requireAccessToken());
  setAccessToken("test-session");
  assert.equal(requireAccessToken(), "test-session");
  setAccessToken(null);
  assert.throws(() => requireAccessToken());
});
