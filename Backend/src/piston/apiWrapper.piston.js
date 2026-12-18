const EXECUTE_URL = "https://api.onlinecompiler.io/api/v2/piston/execute";
const REQUEST_TIMEOUT_MS = 45_000;

export async function executeCode({ runtime, file }, code, stdin) {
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
      language: runtime,
      version: "*",
      files: [{ name: file, content: code }],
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
