import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const commands = [
  ["scripts/sonar-backend-coverage.mjs"],
  [
    "node_modules/vitest/vitest.mjs", "run", "tests/unit", "tests/api",
    "--coverage.enabled", "--coverage.provider=v8",
    "--coverage.reporter=lcov", "--coverage.reporter=text",
    "--coverage.include=frontend/src/**/*.{js,jsx}",
    "--coverage.include=backend/src/**/*.js",
    "--coverage.reportsDirectory=coverage/vitest"
  ]
];

for (const args of commands) {
  const run = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (run.error) throw run.error;
  if (run.status !== 0) process.exit(run.status ?? 1);
}

const report = "coverage/vitest/lcov.info";
const lcov = readFileSync(report, "utf8").replace(/^SF:.*$/gm, path => path.replaceAll("\\", "/"));
writeFileSync(report, lcov);
