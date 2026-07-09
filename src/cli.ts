#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Command } from "commander";

import { analyzeSupportTicket } from "./analyzer.js";
import { renderMarkdownReport, renderRegressionCandidateJson } from "./reporters.js";
import { generatePlaywrightSkeleton } from "./skeleton.js";

interface AnalyzeOptions {
  input: string;
  outputDir: string;
  id?: string;
  source?: string;
}

export async function runCli(argv = process.argv): Promise<void> {
  const program = new Command();
  program
    .name("support-to-regression-bot")
    .description("Turn support tickets into regression test candidates.")
    .version("0.1.0");

  program
    .command("analyze")
    .description("Analyze a support ticket text or Markdown file.")
    .requiredOption("--input <path>", "Support ticket input file")
    .option("--output-dir <dir>", "Directory for generated outputs", "support-regression-output")
    .option("--id <id>", "Ticket identifier")
    .option("--source <source>", "Ticket source label", "local_text")
    .action(async (options: AnalyzeOptions) => {
      const summary = await analyzeFile(options);
      process.stderr.write("Support-to-regression analysis complete.\n");
      process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
    });

  await program.parseAsync(argv);
}

export async function analyzeFile(options: AnalyzeOptions) {
  const body = await readFile(options.input, "utf8");
  const analysis = analyzeSupportTicket({
    id: options.id,
    source: options.source,
    body
  });

  await mkdir(options.outputDir, { recursive: true });
  const files = {
    report: path.join(options.outputDir, "bug-report.md"),
    candidate: path.join(options.outputDir, "regression-candidate.json"),
    playwright: path.join(options.outputDir, "playwright-regression.spec.ts")
  };

  await writeFile(files.report, renderMarkdownReport(analysis), "utf8");
  await writeFile(files.candidate, renderRegressionCandidateJson(analysis), "utf8");
  await writeFile(files.playwright, generatePlaywrightSkeleton(analysis), "utf8");

  return {
    classification: analysis.classification.category,
    severity: analysis.severity,
    priority: analysis.regressionCandidate.priority,
    outputDir: options.outputDir,
    files
  };
}

const thisFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === thisFile) {
  runCli().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  });
}
