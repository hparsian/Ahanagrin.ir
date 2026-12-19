import assert from "node:assert/strict";
import http from "node:http";
import { once } from "node:events";
import test from "node:test";
import { collectOnce } from "../deploy/price-bot-local.mjs";

const secret = "local-test-secret";
const fresh = { ok: true, total: 14, matched: 7, datedFocus: 3, source: "not for journal" };

async function withMock(t, handler) {
  const calls = [];
  const server = http.createServer((request, response) => {
    calls.push({ method: request.method, url: request.url, token: request.headers["x-price-bot-secret"] });
    handler(response);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  const { port } = server.address();
  return { calls, run: (overrides = {}) => collectOnce({ secret, port, ...overrides }) };
}

test("sends a single POST directly to the collector and returns only safe counters", async (t) => {
  const mock = await withMock(t, (r) => r.end(JSON.stringify(fresh)));
  assert.deepEqual(await mock.run(), { total: 14, matched: 7, datedFocus: 3 });
  assert.deepEqual(mock.calls, [{ method: "POST", url: "/api/cron/price-bot", token: secret }]);
});

test("rejects missing and malformed secrets without making a request", async (t) => {
  const mock = await withMock(t, (r) => r.end());
  for (const bad of ["", "abc\r\nInjected: yes", "contains space"]) {
    await assert.rejects(mock.run({ secret: bad }), /Missing or invalid/);
  }
  assert.equal(mock.calls.length, 0);
});

for (const status of [307, 401, 409, 503]) {
  test("does not follow redirects, disclose response bodies or retry HTTP " + status, async (t) => {
    const mock = await withMock(t, (r) => r.writeHead(status, { Location: "/other" }).end(secret));
    await assert.rejects(mock.run(), { message: "Collector HTTP " + status });
    assert.equal(mock.calls.length, 1);
  });
}

for (const body of [null, { ...fresh, datedFocus: 0 }, { ...fresh, total: 0 },
  { ...fresh, matched: 0 }, { ...fresh, datedFocus: 9 }, { ...fresh, datedFocus: "3" }]) {
  test("distinguishes valid undated data from invalid or empty counts: " + JSON.stringify(body), async (t) => {
    const mock = await withMock(t, (r) => r.end(JSON.stringify(body)));
    if (body && body.datedFocus === 0) {
      assert.deepEqual(await mock.run(), { total: 14, matched: 7, datedFocus: 0 });
    } else {
      await assert.rejects(mock.run(), /invalid or empty counts/);
    }
    assert.equal(mock.calls.length, 1);
  });
}

test("rejects invalid JSON and oversized responses", async (t) => {
  const invalid = await withMock(t, (r) => r.end("<not-json>"));
  await assert.rejects(invalid.run(), /not valid JSON/);
  const large = await withMock(t, (r) => r.end("x".repeat(262145)));
  await assert.rejects(large.run(), /exceeded size limit/);
});

test("times out without retrying", async (t) => {
  const mock = await withMock(t, () => {});
  await assert.rejects(mock.run({ timeoutMs: 200 }), /timed out/);
  assert.equal(mock.calls.length, 1);
});
