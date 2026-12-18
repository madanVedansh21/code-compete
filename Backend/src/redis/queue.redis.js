import { redis } from "../config/redis.config.js";

const QUEUE_KEY = "matchmaking:queue";
const JOIN_QUEUE = `
  if not redis.call("LPOS", KEYS[1], ARGV[1]) then
    redis.call("LPUSH", KEYS[1], ARGV[1])
  end
`;

const POP_PLAYERS = `
  local players = {}
  while #players < 2 do
    local player = redis.call("RPOP", KEYS[1])
    if not player then break end
    if player ~= players[1] and redis.call("EXISTS", "presence:" .. player) == 1 then
      table.insert(players, player)
    end
  end
  if #players == 1 then
    redis.call("RPUSH", KEYS[1], players[1])
    return {}
  end
  return players
`;

export async function joinQueue(userId) {
  await redis.eval(JOIN_QUEUE, 1, QUEUE_KEY, userId);
}

export async function removeFromQueue(userId) {
  await redis.lrem(QUEUE_KEY, 0, userId);
}

export async function popTwoPlayers() {
  const players = await redis.eval(POP_PLAYERS, 1, QUEUE_KEY);
  return players.length === 2 ? players : null;
}
