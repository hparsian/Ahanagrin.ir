import http from "node:http";
import { pathToFileURL } from "node:url";

const endpoint = "/api/cron/price-bot";
const maxResponseBytes = 256 * 1024;
const nonnegativeInt = (value) => Number.isSafeInteger(value) && value >= 0;

// The only caller-selectable target component is the port (for local tests).
export function collectOnce({ secret, port = 3000, timeoutMs = 140_000 } = {}) {
  if (typeof secret !== "string" || !secret || !/^[\x21-\x7e]+$/.test(secret)) {
    return Promise.reject(new Error("Missing or invalid PRICE_BOT_SECRET"));
  }
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    function done(error, result) {
      clearTimeout(timer);
      if (error) reject(error);
      else resolve(result);
    }
    const request = http.request({
      hostname: "127.0.0.1",
      port,
      path: endpoint,
      method: "POST",
      agent: false,
      signal: controller.signal,
      headers: { "x-price-bot-secret": secret, "content-length": 0 },
    }, (response) => {
      if (response.statusCode !== 200) {
        done(new Error("Collector HTTP " + (response.statusCode ?? "unknown")));
        response.destroy();
        return;
      }
      const chunks = [];
      let received = 0;
      response.on("error", () => done(new Error("Collector response interrupted")));
      response.on("data", (chunk) => {
        received += chunk.length;
        if (received > maxResponseBytes) {
          done(new Error("Collector response exceeded size limit"));
          response.destroy();
        } else {
          chunks.push(chunk);
        }
      });
      response.on("end", () => {
        let data;
        try {
          data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        } catch {
          done(new Error("Collector response is not valid JSON"));
          return;
        }
        if (data?.ok !== true || !nonnegativeInt(data.total) || !nonnegativeInt(data.matched) ||
            !nonnegativeInt(data.datedFocus) || data.total === 0 || data.matched === 0 ||
            data.matched > data.total || data.datedFocus > data.matched) {
          done(new Error("Collector returned invalid or empty counts"));
          return;
        }
        done(null, { total: data.total, matched: data.matched, datedFocus: data.datedFocus });
      });
    });
    request.on("error", (error) => done(new Error(
      error.code === "ABORT_ERR" ? "Collector request timed out; not retried" : "Collector loopback request failed",
    )));
    request.end();
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const counts = await collectOnce({ secret: process.env.PRICE_BOT_SECRET });
    console.log(JSON.stringify(counts));
    if (counts.datedFocus === 0) {
      console.error("No matched profile or sheet observation was dated today in Tehran");
      process.exitCode = 2;
    }
  } catch (error) {
    // All errors surfaced by collectOnce are fixed text or an HTTP status.
    console.error(error.message);
    process.exitCode = 1;
  }
}
