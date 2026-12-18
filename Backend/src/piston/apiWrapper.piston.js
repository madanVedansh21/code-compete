import testCasesArray from "../data/testcases.json" with { type: "json" };

const EXECUTE_URL = "https://api.onlinecompiler.io/api/v2/piston/execute";
const REQUEST_TIMEOUT_MS = 45_000;

// the user is sending the code in leetcode style format
// so i will have to complete the users code and add the before and after code parts
// then only i can send it to piston for execution

const beforeUserCode = `#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nstruct ListNode {\n    int val;\n    ListNode *next;\n    ListNode(int x) : val(x), next(nullptr) {}\n};\n`;

const afterUserCode = `
ListNode* createList(string input) {
    if (input.empty()) return nullptr;
    
    ListNode* dummy = new ListNode(0);
    ListNode* current = dummy;
    
    stringstream ss(input);
    int val;
    while (ss >> val) {
        current->next = new ListNode(val);
        current = current->next;
    }
    
    return dummy->next;
}

int main() {
    string line1, line2;
    
    // Read both lines for l1 and l2
    if (!getline(cin, line1)) return 0;
    if (!getline(cin, line2)) return 0;
    
    // Create linked lists from input
    ListNode* l1 = createList(line1);
    ListNode* l2 = createList(line2);
    
    // Call user's solution
    Solution sol;
    ListNode* result = sol.addTwoNumbers(l1, l2);
    
    // Print result (space-separated)
    bool first = true;
    while (result) {
        if (!first) cout << " ";
        cout << result->val;
        first = false;
        result = result->next;
    }
    cout << endl;
    
    return 0;
}
`;

export async function executeCode(language, version, code, stdin = "") {
  const apiKey = process.env.ONLINECOMPILER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("ONLINECOMPILER_API_KEY is missing");
  }

  const response = await fetch(EXECUTE_URL, {
    method: "POST",
    headers: {
      Authorization: apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      language,
      version,
      files: [{ name: "main.cpp", content: code }],
      stdin,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`OnlineCompiler.io returned HTTP ${response.status}`);
  }

  const result = await response.json();
  const run = result?.run;
  if (!run || typeof run.stdout !== "string" || run.status === "XX") {
    throw new Error("OnlineCompiler.io did not return a usable execution result");
  }

  return result;
}

export async function runTestCases(userCode, language = "cpp", version = "*") {
  const questionData = testCasesArray.find((question) => question.questionId === 2);
  const testCases = questionData?.testCases;
  if (!testCases?.length) {
    throw new Error("No test cases found for Add Two Numbers");
  }

  const completeCode = beforeUserCode + "\n" + userCode + "\n" + afterUserCode;
  const results = [];

  for (const [index, testCase] of testCases.entries()) {
    const { run } = await executeCode(
      language,
      version,
      completeCode,
      testCase.stdin,
    );
    const actualOutput = run.stdout.trim();
    const expectedOutput = testCase.expectedOutput.trim();
    const exitedCleanly = run.code === 0 && !run.signal && !run.status;

    results.push({
      testCase: index + 1,
      description: testCase.description,
      stdin: testCase.stdin,
      expectedOutput,
      actualOutput,
      passed: exitedCleanly && actualOutput === expectedOutput,
      error: run.stderr || (exitedCleanly ? null : run.message || "Execution failed"),
    });
  }

  const passedTests = results.filter((result) => result.passed).length;
  return {
    allPassed: passedTests === testCases.length,
    totalTests: testCases.length,
    passedTests,
    results,
  };
}
