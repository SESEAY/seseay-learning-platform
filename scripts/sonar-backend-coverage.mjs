import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const report = "coverage/backend/lcov.info";
process.chdir(root);
mkdirSync("coverage/backend", { recursive: true });
const tests = readdirSync("backend/test").filter(name => name.endsWith(".test.js"));
const run = spawnSync(process.execPath, [
  "--test", "--experimental-test-coverage", "--test-reporter=spec", "--test-reporter-destination=stdout",
  "--test-reporter=lcov", "--test-reporter-destination=" + report,
  "--test-coverage-include=backend/src/**/*.js",
  ...tests.map(name => "backend/test/" + name)
], { stdio: "inherit" });
if (run.error) throw run.error;
if (run.status !== 0) process.exit(run.status ?? 1);

const lcov = readFileSync(report, "utf8").replace(/^SF:.*$/gm, path => path.replaceAll("\\", "/"));
writeFileSync(report, lcov);
