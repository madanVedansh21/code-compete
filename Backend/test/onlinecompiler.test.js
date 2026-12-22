import assert from "node:assert/strict";
import { test } from "node:test";
import { runTestCases } from "../src/problems/judge.js";
import fixtures from "../src/data/testcases.json" with { type: "json" };

const testCases = fixtures.find(({ questionId }) => questionId === 2).testCases;
const submission = "class Solution {};";
const problem = { judge: "add-two-numbers", comparator: "tokens", starters: { cpp: "" } };
const judgeSubmission = () => runTestCases(problem, testCases, submission, "cpp");

function mockExecution(t, respond) {
  t.mock.method(globalThis, "fetch", respond);
  const previousKey = process.env.ONLINECOMPILER_API_KEY;
  process.env.ONLINECOMPILER_API_KEY = "test-key";
  t.after(() => {
    if (previousKey === undefined) {
      delete process.env.ONLINECOMPILER_API_KEY;
    } else {
      process.env.ONLINECOMPILER_API_KEY = previousKey;
    }
  });
}

test("sends every fixture to the compatible endpoint and accepts correct output", async (t) => {
  let index = 0;
  mockExecution(t, async (url, options) => {
    const fixture = testCases[index++];
    assert.equal(url, "https://api.onlinecompiler.io/api/v2/piston/execute");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.Authorization, "test-key");
    assert.ok(options.signal instanceof AbortSignal);

    const request = JSON.parse(options.body);
    assert.equal(request.language, "cpp");
    assert.equal(request.version, "*");
    assert.equal(request.stdin, fixture.stdin);
    assert.equal(request.files[0].name, "main.cpp");
    assert.ok(request.files[0].content.includes(submission));
    assert.ok(request.files[0].content.includes("int main()"));

    return Response.json({ run: { stdout: fixture.expectedOutput, code: 0 } });
  });

  const result = await judgeSubmission();
  assert.equal(index, testCases.length);
  assert.equal(result.passedTests, testCases.length);
  assert.equal(result.allPassed, true);
});

test("rejects wrong output, compiler errors, crashes, and timeouts", async (t) => {
  const responses = [
    { stdout: "incorrect", code: 0 },
    { stdout: "", stderr: "compiler error", code: 1 },
    { stdout: testCases[2].expectedOutput, code: 1, status: "RE" },
    { stdout: testCases[3].expectedOutput, code: null, status: "TO" },
    { stdout: testCases[4].expectedOutput, code: 0 },
  ];
  mockExecution(t, async () => Response.json({ run: responses.shift() }));

  const result = await judgeSubmission();
  assert.equal(result.allPassed, false);
  assert.equal(result.passedTests, 1);
  assert.equal(result.results[1].verdict, "execution-error");
  assert.equal(result.results[3].verdict, "time-limit");
  assert.deepEqual(Object.keys(result.results[0]), ["testCase", "passed", "verdict"]);
});

test("propagates provider failures instead of returning failed test cases", async (t) => {
  const responses = [
    new Response(null, { status: 429 }),
    Response.json({ run: { stdout: "", status: "XX" } }),
  ];
  mockExecution(t, async () => responses.shift());

  await assert.rejects(judgeSubmission(), /HTTP 429/);
  await assert.rejects(judgeSubmission(), /usable execution result/);
});

test("requires the backend API key before calling the provider", async (t) => {
  const fetch = t.mock.fn();
  mockExecution(t, fetch);
  delete process.env.ONLINECOMPILER_API_KEY;

  await assert.rejects(judgeSubmission(), /ONLINECOMPILER_API_KEY is missing/);
  assert.equal(fetch.mock.callCount(), 0);
});
test("sends each enabled language with the correct runtime and entry file", async (t) => {
  const programs = [
    ["cpp", "main.cpp", "int main() {}"],
    ["python", "main.py", "print(42)"],
    ["javascript", "main.js", "console.log(42);"],
    ["java", "Main.java", "public class Main {}"],
  ];
  const problem = {
    judge: "program",
    comparator: "integer",
    starters: Object.fromEntries(programs.map(([language]) => [language, ""])),
  };
  const fixture = { stdin: "21", expectedOutput: "42" };

  for (const [language, file, code] of programs) {
    await t.test(language, async (subtest) => {
      mockExecution(subtest, async (_url, options) => {
        assert.deepEqual(JSON.parse(options.body), {
          language,
          version: "*",
          files: [{ name: file, content: code }],
          stdin: fixture.stdin,
        });
        return Response.json({ run: { stdout: "42\n", code: 0, status: null } });
      });

      const result = await runTestCases(problem, [fixture], code, language);
      assert.equal(result.allPassed, true);
    });
  }
});
