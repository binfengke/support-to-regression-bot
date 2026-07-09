import assert from "node:assert/strict";
import test from "node:test";

import { redactSensitiveData } from "../src/redactor.ts";

test("redactSensitiveData masks common customer identifiers", () => {
  const input = [
    "Customer allan@example.com reported account ACCT-93821.",
    "Phone: 438-990-0977.",
    "Session session_id=abc123def456.",
    "Token bearer sk_test_1234567890abcdef.",
    "URL https://example.test/orders?id=982734&email=allan@example.com"
  ].join("\n");

  const result = redactSensitiveData(input);

  assert.doesNotMatch(result.text, /allan@example\.com/);
  assert.doesNotMatch(result.text, /438-990-0977/);
  assert.doesNotMatch(result.text, /ACCT-93821/);
  assert.doesNotMatch(result.text, /abc123def456/);
  assert.doesNotMatch(result.text, /sk_test_1234567890abcdef/);
  assert.match(result.text, /\[EMAIL\]/);
  assert.match(result.text, /\[PHONE\]/);
  assert.match(result.text, /\[ACCOUNT_ID\]/);
  assert.match(result.text, /\[SESSION_ID\]/);
  assert.match(result.text, /\[TOKEN\]/);
  assert.ok(result.redactions.some((item) => item.type === "EMAIL" && item.count >= 1));
});

test("redactSensitiveData keeps normal QA text readable", () => {
  const result = redactSensitiveData("Expected: the dashboard loads. Actual: the page shows 500.");

  assert.equal(result.text, "Expected: the dashboard loads. Actual: the page shows 500.");
  assert.deepEqual(result.redactions, []);
});
