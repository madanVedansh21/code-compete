import questions from "../data/questions.json" with { type: "json" };

const cppBefore = `#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nstruct ListNode {\n    int val;\n    ListNode *next;\n    ListNode(int x = 0, ListNode* next = nullptr) : val(x), next(next) {}\n};\n`;

const cppAfter = `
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

const pythonBefore = `import sys

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
`;

const pythonAfter = `
def make_list(line):
    head = None
    for value in reversed(line.split()):
        head = ListNode(int(value), head)
    return head

node = Solution().addTwoNumbers(make_list(sys.stdin.readline()), make_list(sys.stdin.readline()))
digits = []
while node is not None:
    digits.append(str(node.val))
    node = node.next
print(" ".join(digits))
`;

const javascriptBefore = `const { readFileSync } = require("node:fs");

class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}
`;

const javascriptAfter = String.raw`
function makeList(line) {
  return line.trim().split(/\s+/).reduceRight(
    (next, value) => new ListNode(Number(value), next),
    null,
  );
}

const [first, second] = readFileSync(0, "utf8").split("\n");
let node = new Solution().addTwoNumbers(makeList(first), makeList(second));
const digits = [];
while (node != null) {
  digits.push(node.val);
  node = node.next;
}
console.log(digits.join(" "));
`;

const javaBefore = `import java.io.*;
import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}
`;

const javaAfter = String.raw`
public class Main {
    static ListNode makeList(String line) {
        ListNode head = null;
        String[] digits = line.trim().split("\\s+");
        for (int i = digits.length - 1; i >= 0; i--) {
            head = new ListNode(Integer.parseInt(digits[i]), head);
        }
        return head;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        ListNode node = new Solution().addTwoNumbers(makeList(reader.readLine()), makeList(reader.readLine()));
        StringJoiner result = new StringJoiner(" ");
        while (node != null) {
            result.add(Integer.toString(node.val));
            node = node.next;
        }
        System.out.println(result);
    }
}
`;

export const languages = Object.freeze({
  cpp: { label: "C++", file: "main.cpp", runtime: "cpp", editor: "cpp" },
  python: { label: "Python", file: "main.py", runtime: "python", editor: "python" },
  javascript: { label: "JavaScript", file: "main.js", runtime: "javascript", editor: "javascript" },
  java: { label: "Java", file: "Main.java", runtime: "java", editor: "java" },
});

const addTwoNumbers = {
  cpp: {
    before: cppBefore, after: cppAfter,
    starter: questions.find(({ id }) => id === 2).boilerplate.cpp,
  },
  python: {
    before: pythonBefore, after: pythonAfter,
    starter: "class Solution:\n    def addTwoNumbers(self, l1, l2):\n        pass",
  },
  javascript: {
    before: javascriptBefore, after: javascriptAfter,
    starter: "class Solution {\n  addTwoNumbers(l1, l2) {\n    // Write your solution here.\n  }\n}",
  },
  java: {
    before: javaBefore, after: javaAfter,
    starter: "class Solution {\n    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {\n        return null;\n    }\n}",
  },
};

export function getStarterTemplates(judge, inputFormat, outputFormat) {
  if (judge === "add-two-numbers") {
    return Object.fromEntries(Object.entries(addTwoNumbers).map(([id, { starter }]) => [id, starter]));
  }

  const io = `Input: ${inputFormat}\nOutput: ${outputFormat}`;
  return {
    cpp: `/* ${io} */\n#include <iostream>\n\nint main() {\n    // Read stdin and print your answer.\n}`,
    python: `# ${inputFormat}\n# ${outputFormat}\nimport sys\n\n# Read stdin and print your answer.`,
    javascript: `/* ${io} */\nconst input = require("node:fs").readFileSync(0, "utf8");\n\n// Print your answer.`,
    java: `/* ${io} */\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws IOException {\n        // Read stdin and print your answer.\n    }\n}`,
  };
}

export function buildProgram(judge, language, code) {
  if (!Object.hasOwn(languages, language)) throw new Error("Unsupported language");
  if (judge === "program") return code;
  if (judge !== "add-two-numbers") throw new Error("Unsupported judge");
  const { before, after } = addTwoNumbers[language];
  return [before, code, after].join("\n");
}
