const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const zlib = require("node:zlib");
const { test } = require("node:test");
const { createOperations, validateReleaseId } = require("../deploy/ahanagrin-deploy-ops.cjs");

async function listFiles(root, current = root, files = {}) {
  for (const entry of await fs.readdir(current, { withFileTypes: true })) {
    const fullPath = path.join(current, entry.name);
    if (entry.isDirectory()) {
      await listFiles(root, fullPath, files);
    } else {
      files[path.relative(root, fullPath)] = await fs.readFile(fullPath, "utf8");
    }
  }
  return files;
}

function makeCommandSimulator(databaseDump, initialHealthFailures = 10) {
  const commands = [];
  let healthFailures = initialHealthFailures;

  const runCommand = async (command, args, options = {}) => {
    commands.push([command, [...args]]);
    if (command === "runuser") {
      assert.equal(options.cwd, "/");
      await fs.writeFile(options.stdoutFile, databaseDump, { flag: "wx" });
      return;
    }
    if (command === "pg_restore") {
      const dumpPath = args[args.indexOf("--list") + 1];
      assert.deepEqual(await fs.readFile(dumpPath), databaseDump);
      return;
    }
    if (command === "tar" && args[0] === "--create") {
      const archivePath = args[args.indexOf("--file") + 1];
      const root = args[args.indexOf("--directory") + 1];
      const directory = path.join(root, args[args.length - 1]);
      const files = await listFiles(directory);
      await fs.writeFile(archivePath, zlib.gzipSync(JSON.stringify(files)));
      return;
    }
    if (command === "tar" && args[0] === "--list") {
      const archivePath = args[args.indexOf("--file") + 1];
      const files = JSON.parse(zlib.gunzipSync(await fs.readFile(archivePath)).toString("utf8"));
      assert.ok(Object.keys(files).length > 0);
      return;
    }
    if (command === "curl") {
      if (healthFailures > 0) {
        healthFailures -= 1;
        throw new Error("simulated health check failure");
      }
      return;
    }
    if (command === "chown" || command === "chmod" || command === "systemctl") return;
    throw new Error(`Unexpected simulated command: ${command}`);
  };

  return { commands, runCommand };
}

test("validates release IDs before using them in privileged paths", () => {
  assert.equal(validateReleaseId("20261201123456-abcdef12"), "20261201123456-abcdef12");
  assert.throws(() => validateReleaseId("../current"), /release ID/);
  assert.throws(() => validateReleaseId("id;rm -rf /"), /release ID/);
});

test("retries the health check until the service is ready", async () => {
  const { commands, runCommand } = makeCommandSimulator(Buffer.from("unused"), 2);
  const ops = createOperations({ runCommand, sleep: async () => {} });

  await ops.checkHealth();

  assert.equal(commands.filter(([command]) => command === "curl").length, 3);
});

test("creates verifiable database/uploads backups and restores the previous code after failed health checks", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "ahanagrin-deploy-ops-"));
  const deployRoot = path.join(root, "deploy");
  const releasesRoot = path.join(deployRoot, "releases");
  const incomingRoot = path.join(deployRoot, "incoming");
  const backupRoot = path.join(root, "backups");
  const uploadsPath = path.join(root, "var", "lib", "ahanagrin", "uploads");
  const previousRelease = path.join(releasesRoot, "initial-release");
  const releaseId = "20261201123456-abcdef12";
  const databaseDump = Buffer.from("simulated-postgresql-custom-dump");
  let currentTarget = previousRelease;

  try {
    await fs.mkdir(previousRelease, { recursive: true });
    await fs.mkdir(incomingRoot, { recursive: true });
    await fs.writeFile(path.join(previousRelease, "server.js"), "previous release");
    await fs.mkdir(uploadsPath, { recursive: true });
    await fs.writeFile(path.join(uploadsPath, "invoice.pdf"), "before-deploy");
    const { commands, runCommand } = makeCommandSimulator(databaseDump);
    const ops = createOperations({
      paths: { deployRoot, backupRoot, uploadsPath },
      runCommand,
      sleep: async () => {},
      readCurrentTarget: async () => currentTarget,
      switchCurrentTarget: async target => { currentTarget = target; }
    });

    await ops.prepare(releaseId);
    const artifact = path.join(root, "artifact");
    await fs.mkdir(path.join(artifact, ".next"), { recursive: true });
    await fs.mkdir(path.join(artifact, "node_modules"), { recursive: true });
    await fs.writeFile(path.join(artifact, ".next", "BUILD_ID"), "new");
    await fs.writeFile(path.join(artifact, "node_modules", "runtime.js"), "runtime");
    await fs.writeFile(path.join(artifact, "server.js"), "new release");
    const incomingPayload = path.join(incomingRoot, releaseId, "payload");
    await fs.cp(artifact, incomingPayload, { recursive: true });
    await fs.writeFile(path.join(incomingPayload, "node_modules", ".env.production"), "must-not-ship");
    await assert.rejects(ops.activate(releaseId), /excluded data/);
    await fs.rm(path.join(incomingPayload, "node_modules", ".env.production"));
    await assert.rejects(ops.activate(releaseId), /Health check failed/);
    await ops.rollback(releaseId);

    assert.deepEqual(currentTarget, previousRelease);
    assert.equal(await fs.readFile(path.join(previousRelease, "server.js"), "utf8"), "previous release");
    assert.equal(await fs.readFile(path.join(uploadsPath, "invoice.pdf"), "utf8"), "before-deploy");

    const backupPath = path.join(backupRoot, releaseId);
    const manifest = JSON.parse(await fs.readFile(path.join(backupPath, "manifest.json"), "utf8"));
    assert.equal(manifest.previousRelease, previousRelease);
    assert.equal(manifest.database.sha256, crypto.createHash("sha256").update(databaseDump).digest("hex"));
    assert.equal(await fs.readFile(path.join(backupPath, "database.dump"), "utf8"), databaseDump.toString("utf8"));
    const uploadSnapshot = JSON.parse(zlib.gunzipSync(await fs.readFile(path.join(backupPath, "uploads.tar.gz"))).toString("utf8"));
    assert.equal(uploadSnapshot["invoice.pdf"], "before-deploy");
    assert.ok(commands.some(([command, args]) => command === "runuser" &&
      args.includes("pg_dump") && args.includes("ahanagrin_db")));
    assert.ok(commands.some(([command, args]) => command === "tar" &&
      args.includes(path.dirname(uploadsPath)) && args.includes(path.basename(uploadsPath))));
    assert.ok(commands.some(([command, args]) => command === "chown" &&
      args.includes("root:ahanagrin")));
    assert.ok(commands.some(([command, args]) => command === "chmod" &&
      args.includes("u=rwX,g=rX,o=")));
    assert.ok(commands.some(([command, args]) => command === "chown" &&
      args.includes("ahanagrin:ahanagrin") &&
      args.includes(path.join(releasesRoot, releaseId, ".next", "cache"))));
    assert.ok(commands.some(([command, args]) => command === "chmod" &&
      args.includes("u=rwX,g=rwX,o=")));
    assert.equal(commands.filter(([command]) => command === "systemctl").length, 2);
    assert.ok(await fs.stat(path.join(releasesRoot, releaseId)));
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
