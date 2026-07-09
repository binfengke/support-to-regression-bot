import type { AnalysisResult } from "./domain.js";

export function renderMarkdownReport(analysis: AnalysisResult): string {
  return `${[
    header(analysis),
    classification(analysis),
    extractedFacts(analysis),
    regressionCandidate(analysis),
    redactions(analysis)
  ].join("\n\n")}\n`;
}

export function renderRegressionCandidateJson(analysis: AnalysisResult): string {
  return `${JSON.stringify(
    {
      category: analysis.classification.category,
      confidence: analysis.classification.confidence,
      severity: analysis.severity,
      testTitle: analysis.regressionCandidate.testTitle,
      priority: analysis.regressionCandidate.priority,
      tags: analysis.regressionCandidate.tags,
      preconditions: analysis.regressionCandidate.preconditions,
      steps: analysis.regressionCandidate.steps,
      assertions: analysis.regressionCandidate.assertions
    },
    null,
    2
  )}\n`;
}

function header(analysis: AnalysisResult): string {
  return [
    "# Support-to-Regression Report",
    "",
    `Ticket ID: ${analysis.ticket.id ?? "not provided"}`,
    `Source: ${analysis.ticket.source}`,
    `Affected area: ${analysis.extracted.affectedArea}`
  ].join("\n");
}

function classification(analysis: AnalysisResult): string {
  return [
    "## Classification",
    "",
    `Classification: ${analysis.classification.category}`,
    `Confidence: ${(analysis.classification.confidence * 100).toFixed(0)}%`,
    `Severity: ${analysis.severity}`,
    "",
    ...analysis.classification.reasons.map((reason) => `- ${reason}`)
  ].join("\n");
}

function extractedFacts(analysis: AnalysisResult): string {
  return [
    "## Extracted Facts",
    "",
    `Title: ${analysis.extracted.title}`,
    `Environment: ${analysis.extracted.environment ?? "not detected"}`,
    `Expected: ${analysis.extracted.expected ?? "not detected"}`,
    `Actual: ${analysis.extracted.actual ?? "not detected"}`,
    "",
    "### Repro Steps",
    ...markdownList(analysis.extracted.reproSteps, "No explicit steps detected.")
  ].join("\n");
}

function regressionCandidate(analysis: AnalysisResult): string {
  const candidate = analysis.regressionCandidate;
  return [
    "## Regression Candidate",
    "",
    `Test title: ${candidate.testTitle}`,
    `Priority: ${candidate.priority}`,
    `Tags: ${candidate.tags.join(", ")}`,
    "",
    "### Assertions",
    ...markdownList(candidate.assertions, "No assertions generated.")
  ].join("\n");
}

function redactions(analysis: AnalysisResult): string {
  return [
    "## Redactions",
    "",
    ...markdownList(
      analysis.redactions.map((item) => `${item.type}: ${item.count}`),
      "No sensitive identifiers detected."
    )
  ].join("\n");
}

function markdownList(items: string[], emptyText: string): string[] {
  if (items.length === 0) return [`- ${emptyText}`];
  return items.map((item) => `- ${item}`);
}
