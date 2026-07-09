import assert from "node:assert/strict";
import test from "node:test";

import { analyzeSupportTicket } from "../src/analyzer.ts";
import { renderMarkdownReport, renderRegressionCandidateJson } from "../src/reporters.ts";

test("renderMarkdownReport includes classification and excludes raw PII", () => {
  const analysis = analyzeSupportTicket({
    body: `
Title: Login returns 500
Customer: qa@example.com
Steps to reproduce:
1. Open login
2. Submit valid credentials
Expected: dashboard opens.
Actual: 500 error appears.
`
  });

  const markdown = renderMarkdownReport(analysis);

  assert.match(markdown, /# Support-to-Regression Report/);
  assert.match(markdown, /Classification: product_bug/);
  assert.match(markdown, /Regression Candidate/);
  assert.doesNotMatch(markdown, /qa@example\.com/);
});

test("renderRegressionCandidateJson returns stable JSON for tooling", () => {
  const analysis = analyzeSupportTicket({
    body: "Title: Reports API returns 500\nExpected: report exports. Actual: server error."
  });

  const json = JSON.parse(renderRegressionCandidateJson(analysis));

  assert.equal(json.category, analysis.classification.category);
  assert.equal(json.testTitle, analysis.regressionCandidate.testTitle);
  assert.ok(Array.isArray(json.steps));
});
