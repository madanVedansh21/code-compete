import { joinQueue, popTwoPlayers } from "./redis/queue.redis.js";
import { redis } from "./config/redis.config.js";

async function test() {
  console.log("Adding players...");
  await joinQueue("A").then(() => {
    console.log("player A joined the game queue");
  });
  await joinQueue("B").then(() => {
    console.log("player B joined the game queue");
  });

  console.log("Trying to match...");
  const players = await popTwoPlayers();
  console.log(players);

  redis.disconnect();
}

test();
