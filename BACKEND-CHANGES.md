# CodeCompete backend fixes

## Changes pushed to main

| Commit | Change |
| --- | --- |
| [e366bf0](https://github.com/madanVedansh21/code-compete/commit/e366bf0) | Fixed the database import casing for case-sensitive deployments. |
| [b7373cc](https://github.com/madanVedansh21/code-compete/commit/b7373cc) | Limited match actions to participants. Match records and Elo updates now commit together, with one recorded result per duel. New records include the problem title. |
| [a47cdde](https://github.com/madanVedansh21/code-compete/commit/a47cdde) | Added queue heartbeats, duplicate prevention, and atomic pairing. A single tab closing no longer clears presence while another local socket remains connected. |
| [266ed32](https://github.com/madanVedansh21/code-compete/commit/266ed32) | Made streaks depend on UTC solve dates. Only a player who passes all tests gets credit. A forfeit gives Elo but no streak credit. Streaks expire after a missed UTC day without a daily cron job. |
| [24e4a87](https://github.com/madanVedansh21/code-compete/commit/24e4a87) | Fixed the alternate heatmap route and dashboard history URL, bounded history and leaderboard queries, excluded draws from losses, removed email from public profile responses, and returned errors for failed avatar updates. |
| [0bfb467](https://github.com/madanVedansh21/code-compete/commit/0bfb467) | Made friendship acceptance and removal transactional. The dashboard labels recent API activity as recently active. |
| [b6ce47c](https://github.com/madanVedansh21/code-compete/commit/b6ce47c) | Added browser access-token renewal, scoped logout to the current refresh token, and authenticated sockets using the current access token. |
| [c0e0ab9](https://github.com/madanVedansh21/code-compete/commit/c0e0ab9) | Added dashboard friend challenges with accept and decline actions, expiring invites, and one active duel per player. |
| [7d10b1a](https://github.com/madanVedansh21/code-compete/commit/7d10b1a) | Limited friend invites to dashboard sockets, added a short invite cooldown and forfeit error feedback, and returned a current rating point before the first weekly snapshot. |
| [f5c1787](https://github.com/madanVedansh21/code-compete/commit/f5c1787) | Added regression tests for Elo, forfeit streak handling, and repeat finalization. |
| [67d9cb3](https://github.com/madanVedansh21/code-compete/commit/67d9cb3) | Made Find Match reopen an existing active duel after a disconnect. |

## Deployment and data behavior

- MongoDB must support transactions. Use a replica set or sharded cluster. Ensure the sparse unique index on the match `duelId` field is created.
- Use Redis 6.2 or newer. Deploy the updated frontend and backend together. Private challenges require both players to have the dashboard open. Invites last 60 seconds, and active duel entries expire after two hours.
- Set the backend `ONLINECOMPILER_API_KEY` for live code execution. Refresh uses the backend's existing same-site cookie settings and one stored refresh token per account.
- Existing match records retain their original data. Old rows without a saved title still display the history fallback. Legacy streaks retain their best streak. The first newly dated solve starts a tracked streak at one.

## Verification

- Eight backend tests passed using `node --test Backend/test/*.test.js`. These cover the OnlineCompiler.io contract with mocked responses, UTC streak boundaries, and the match controller with mocked MongoDB operations.
- Backend JavaScript syntax checks and the frontend production build passed. Vite reported a large bundle warning.
- Live MongoDB transactions, Redis matchmaking and invitations, Google OAuth, and OnlineCompiler.io judging still need a staging smoke test. Docker's local daemon was unavailable, so the checks did not run against an isolated service stack.
