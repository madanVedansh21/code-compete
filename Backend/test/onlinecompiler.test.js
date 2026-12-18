import assert from "node:assert/strict";
import { test } from "node:test";
import { runTestCases } from "../src/piston/apiWrapper.piston.js";
import fixtures from "../src/data/testcases.json" with { type: "json" };

const testCases = fixtures.find(({ questionId }) => questionId === 2).testCases;
const submission = "class Solution {};";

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

  const result = await runTestCases(submission);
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

  const result = await runTestCases(submission);
  assert.equal(result.allPassed, false);
  assert.equal(result.passedTests, 1);
  assert.equal(result.results[1].error, "compiler error");
});

test("propagates provider failures instead of returning failed test cases", async (t) => {
  const responses = [
    new Response(null, { status: 429 }),
    Response.json({ run: { stdout: "", status: "XX" } }),
  ];
  mockExecution(t, async () => responses.shift());

  await assert.rejects(runTestCases(submission), /HTTP 429/);
  await assert.rejects(runTestCases(submission), /usable execution result/);
});

test("requires the backend API key before calling the provider", async (t) => {
  const fetch = t.mock.fn();
  mockExecution(t, fetch);
  delete process.env.ONLINECOMPILER_API_KEY;

  await assert.rejects(runTestCases(submission), /ONLINECOMPILER_API_KEY is missing/);
  assert.equal(fetch.mock.callCount(), 0);
});
