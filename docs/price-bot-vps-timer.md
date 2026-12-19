# Optional VPS timer for collecting market observations

This package does not change the active GitHub schedule or install/enable a
timer automatically. The job calls the existing authenticated endpoint, which collects market
observations and publishes only consensus-verified prices (3+ independent
sources, dated today in Tehran, known tax and delivery). It never changes the
public price switch or makes undated data eligible for display.

## Review and preflight

- Run `node --test scripts/check-vps-price-bot.mjs` from the exact release tree.
- On the VPS, verify that the production service still binds
  `127.0.0.1:3000` and that the ordinary live version/health checks pass.
  Confirm the actual Node executable, app service/user and env-file path.
  Keep the existing secret in the protected env file. Do not copy it to a
  command argument, journal, release artifact or chat.
- Install the reviewed script and units as root-owned, non-user-writable files:
  script at `/usr/local/lib/ahanagrin/price-bot-local.mjs`, units in
  `/etc/systemd/system/`. Keep the activation marker absent and the timer
  disabled during preflight. Use `systemd-analyze verify` for both unit files
  and `systemd-analyze calendar '*-*-* 10:00:00 Asia/Tehran'`.
- To verify traffic without collecting, check the loopback health endpoint
  and verify that GET on the cron endpoint is 405. A GET is not a bot run.

## Cutover and rollback

1. Remove only the GitHub `schedule` event after review; retain
   `workflow_dispatch` as a manual recovery option. Confirm there is
   no scheduled run queued/running and no other cron/timer. Do not start
   either manual path on the same collection day if a batch already ran.
2. On the VPS, create the root-owned activation marker at
   `/etc/ahanagrin/price-bot-local.enabled`, reload systemd, then enable and
   start only the timer. Verify its next scheduled deadline in Tehran and
   observe the first real collection. Do not start the service to test it
   unless that attempt is the one planned collection for that day.
3. The journal contains the three counters only, or a fixed error/status.
   A zero count of dated focus observations exits with code 2; transport,
   HTTP, response-format and empty/mismatched-count failures exit with code
   1. Do not retry blindly after a timeout: a batch might already exist.
   Check the admin batch and journal first. Record actual start and counts on
   five collection days before treating the schedule as proven.
4. To roll back, disable and stop only the timer, remove the activation
   marker, and verify no local service invocation is active before restoring
   the GitHub schedule. No database restoration or public price change is
   needed. A missed window does not trigger a late catch-up run automatically.
