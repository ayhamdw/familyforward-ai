import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { runEvaluation } from "./safetyEval";

void runEvaluation().then((result) => {
  writeFileSync(resolve(__dirname, "../../../docs/safety-eval-results.json"), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(result.summary, null, 2)}\n`);
});
