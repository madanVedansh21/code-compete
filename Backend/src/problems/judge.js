import { executeCode } from "../piston/apiWrapper.piston.js";
import { matchesOutput } from "./compare.js";
import { buildProgram, languages } from "./languages.js";

export async function runTestCases(problem, cases, userCode, language) {
  if (!Object.hasOwn(problem.starters, language) || !Object.hasOwn(languages, language)) {
    throw new Error("This problem does not support the selected language");
  }
  if (!cases?.length) throw new Error("No test cases are available");

  const runtime = languages[language];
  const code = buildProgram(problem.judge, language, userCode);
  const results = [];

  for (const [index, fixture] of cases.entries()) {
    const { run } = await executeCode(runtime, code, fixture.stdin);
    const exitedCleanly = run.code === 0 && !run.signal && !run.status;
    const passed = exitedCleanly && matchesOutput(
      problem.comparator, run.stdout, fixture.expectedOutput, fixture.stdin,
    );
    let verdict = "wrong-answer";
    if (passed) verdict = "accepted";
    else if (run.status === "TO") verdict = "time-limit";
    else if (!exitedCleanly) verdict = "execution-error";
    results.push({ testCase: index + 1, passed, verdict });
  }

  const passedTests = results.filter(({ passed }) => passed).length;
  return {
    allPassed: passedTests === cases.length,
    totalTests: cases.length,
    passedTests,
    results,
  };
}
