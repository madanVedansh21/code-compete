import { isDeepStrictEqual } from "node:util";

const tokens = (text) => text.trim() ? text.trim().split(/\s+/) : [];
const ints = (text) => tokens(text).map((token) => /^-?\d+$/.test(token) ? Number(token) : NaN);
const sorted = (values) => values.toSorted();
const sortedGroups = (groups) => groups.map((group) => JSON.stringify(sorted(group))).toSorted();

export function matchesOutput(comparator, actual, expected, stdin) {
  const output = actual.trim();
  try {
    switch (comparator) {
      case "tokens":
        return isDeepStrictEqual(tokens(output), tokens(expected));
      case "integer":
        return /^-?\d+$/.test(output) && Number(output) === Number(expected);
      case "number":
        return /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(output)
          && Math.abs(Number(output) - Number(expected)) <= 1e-5;
      case "boolean":
        return output === expected;
      case "array":
        return isDeepStrictEqual(JSON.parse(output), JSON.parse(expected));
      case "groups":
      case "triplets":
        return isDeepStrictEqual(sortedGroups(JSON.parse(output)), sortedGroups(JSON.parse(expected)));
      case "two-sum": {
        const indices = ints(output);
        const [left, right] = indices;
        const [values, target] = stdin.split("\n");
        const nums = ints(values);
        return indices.length === 2 && left !== right
          && left >= 0 && right >= 0 && left < nums.length && right < nums.length
          && nums[left] + nums[right] === Number(target);
      }
      case "top-k": {
        const [values, limit] = stdin.split("\n");
        const nums = ints(values);
        const answer = JSON.parse(output);
        if (!Array.isArray(answer) || answer.length !== Number(limit)) return false;
        const selected = new Set(answer);
        if (selected.size !== answer.length) return false;
        const frequencies = new Map();
        for (const value of nums) frequencies.set(value, (frequencies.get(value) ?? 0) + 1);
        if (!answer.every((value) => frequencies.has(value))) return false;
        const threshold = Math.min(...answer.map((value) => frequencies.get(value)));
        return [...frequencies].every(([value, count]) => selected.has(value) || count <= threshold);
      }
      default:
        throw new Error("Unsupported output comparator");
    }
  } catch {
    return false;
  }
}
