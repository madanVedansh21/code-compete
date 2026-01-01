import { getTestCases } from "../controllers/matchmaking.controllers.js";

const PISTON_URL = "https://emkc.org/api/v2/piston/execute";

export async function executeCode(language, version, code, stdin = "") {
  try {
    const response = await fetch(PISTON_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        language: language,
        version: version,
        files: [
          {
            content: code,
          },
        ],
        stdin: stdin,
      }),
    });

    if (!response.ok) {
      throw new Error(`Piston API error: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error executing code on Piston:", error);
    throw error;
  }
}
