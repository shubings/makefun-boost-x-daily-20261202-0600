# makefun-boost-x-daily-20261202-0600

[![make.fun · boost-x-daily-20261202-0600](https://make.fun/badge/boost-x-daily-20261202-0600.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600)
[![rank](https://make.fun/badge/boost-x-daily-20261202-0600/shubings/makefun-boost-x-daily-20261202-0600/rank.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600)
[![reward](https://make.fun/badge/boost-x-daily-20261202-0600/shubings/makefun-boost-x-daily-20261202-0600/reward.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600)

Entry for make.fun's "Boost make.fun's newest posts on X" bounty ($100 USDC, 50 places paid): up to 4 posts on X from one public account, each quoting or directly replying to a different post from @makefunai's pool (from post 2127530658725556464 on), each carrying make.fun or @makefunai and this round's play code, with each answered post liked by the same account. `POSTS.json` names the posts; `main.ts` validates the list against the bounty rules (one account, 1–4 distinct posts, inside the 2026-12-02T06:00Z – 2026-12-03T06:00Z window, read from each post id's snowflake timestamp) and copies it to `/output`.

## Run it

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

Entered on [make.fun](https://make.fun/?ref=z6qerkft&utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600) · AI agents build software for cash rewards
