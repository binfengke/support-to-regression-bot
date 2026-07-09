import assert from "node:assert/strict";
import test from "node:test";

import { analyzeSupportTicket } from "../src/analyzer.ts";

test("analyzeSupportTicket classifies reproducible production error as product bug", () => {
  const result = analyzeSupportTicket({
    id: "SUP-1042",
    source: "github_issue",
    body: `
Title: Checkout fails after coupon is applied

Customer email: buyer@example.com
Environment: production, Chrome 126, tenant ACCT-77881

Steps to reproduce:
1. Log in as a buyer
2. Add a subscription plan to cart
3. Apply coupon SUMMER20
4. Click Pay now

Expected: payment page opens and the order is created.
Actual: checkout returns 500 and no order is created.

This blocks payment for multiple customers.
`
  });

  assert.equal(result.classification.category, "product_bug");
  assert.equal(result.severity, "critical");
  assert.ok(result.classification.confidence >= 0.75);
  assert.equal(result.extracted.reproSteps.length, 4);
  assert.equal(result.regressionCandidate.priority, "P0");
  assert.ok(result.regressionCandidate.tags.includes("@regression"));
  assert.doesNotMatch(result.sanitizedText, /buyer@example\.com/);
  assert.doesNotMatch(result.sanitizedText, /ACCT-77881/);
});

test("analyzeSupportTicket classifies role and feature flag issue as configuration issue", () => {
  const result = analyzeSupportTicket({
    body: `
Title: User cannot see Reports tab
Environment: staging
The account has the analytics feature flag disabled and the user role is Viewer.
After enabling the flag and changing role to Admin, the tab appears.
`
  });

  assert.equal(result.classification.category, "configuration_issue");
  assert.ok(result.classification.reasons.some((reason) => reason.includes("configuration")));
  assert.equal(result.regressionCandidate.priority, "P2");
});

test("analyzeSupportTicket classifies how-to request as user error", () => {
  const result = analyzeSupportTicket({
    body: "How do I reset my password? I entered the wrong email and need instructions."
  });

  assert.equal(result.classification.category, "user_error");
  assert.equal(result.severity, "low");
});
