import assert from "node:assert/strict";
import test from "node:test";

import { analyzeSupportTicket } from "../src/analyzer.ts";
import { generatePlaywrightSkeleton } from "../src/skeleton.ts";

test("generatePlaywrightSkeleton creates safe Playwright test code", () => {
  const analysis = analyzeSupportTicket({
    body: `
Title: Checkout <script>alert(1)</script> returns 500
Steps to reproduce:
1. Open checkout
2. Click Pay now
Expected: order is created.
Actual: 500 error.
`
  });

  const code = generatePlaywrightSkeleton(analysis);

  assert.match(code, /import \{ test, expect \} from "@playwright\/test";/);
  assert.match(code, /test\("/);
  assert.match(code, /@regression/);
  assert.match(code, /TODO/);
  assert.doesNotMatch(code, /<script>/);
});
