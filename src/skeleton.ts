import type { AnalysisResult } from "./domain.js";

export function generatePlaywrightSkeleton(analysis: AnalysisResult): string {
  const title = safeTestTitle(analysis.regressionCandidate.testTitle);
  const tags = analysis.regressionCandidate.tags.join(" ");
  const steps = analysis.regressionCandidate.steps.map((step) => `  // TODO step: ${sanitizeComment(step)}`);
  const assertions = analysis.regressionCandidate.assertions.map(
    (assertion) => `  // TODO assert: ${sanitizeComment(assertion)}`
  );

  return [
    'import { test, expect } from "@playwright/test";',
    "",
    `test("${title} ${tags}", async ({ page }) => {`,
    "  // TODO arrange: replace with app-specific fixture or login helper.",
    ...steps,
    "  await page.goto('/');",
    "  // TODO act: implement the customer-reported workflow with stable locators.",
    ...assertions,
    "  await expect(page).not.toHaveURL(/error|500/i);",
    "});",
    ""
  ].join("\n");
}

function safeTestTitle(value: string): string {
  return value.replace(/<[^>]+>/g, "").replace(/["\\]/g, "").replace(/\s+/g, " ").trim();
}

function sanitizeComment(value: string): string {
  return value.replace(/<[^>]+>/g, "").replace(/\*\//g, "* /").replace(/\s+/g, " ").trim();
}
