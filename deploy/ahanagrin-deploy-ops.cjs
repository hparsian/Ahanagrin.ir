#!/usr/bin/env node
"use strict";

const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const fs = require("node:fs/promises");
const { createWriteStream } = require("node:fs");
const path = require("node:path");
const { pipeline } = require("node:stream/promises");

const productionPaths = {
  deployRoot: "/var/www/ahanagrin",
  backupRoot: "/var/backups/ahanagrin",
  uploadsPath: "/var/lib/ahanagrin/uploads",
  databaseName: "ahanagrin_db",
  serviceName: "ahanagrin.service",
  healthUrl: "http://127.0.0.1:3000/",
  deployUser: "ahanagrin-deploy",
  deployGroup: "ahanagrin-deploy",
  appUser: "ahanagrin",
  appGroup: "ahanagrin"
};

const releaseIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const maxArtifactFiles = 20_000;
const maxArtifactBytes = 2 * 1024 * 1024 * 1024;

function validateReleaseId(value) {
  if (typeof value !== "string" || !releaseIdPattern.test(value)) {
    throw new Error("Invalid release ID.");
  }
  return value;
}

function isWithin(parent, candidate) {
  const relative = path.relative(path.resolve(parent), path.resolve(candidate));
  return relative !== "" && relative !== ".." &&
    !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

async function runCommand(command, args, options = {}) {
  const captureOutput = Boolean(options.stdoutFile);
  const child = spawn(command, args, {
    cwd: options.cwd,
    stdio: ["ignore", captureOutput ? "pipe" : "ignore", "pipe"]
  });
  const completion = new Promise((resolve, reject) => {
    let stderr = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", chunk => {
      stderr = `${stderr}${chunk}`.slice(-8000);
    });
    child.on("error", reject);
    child.on("close", code => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${command} exited with code ${code}: ${stderr.trim()}`));
      }
    });
  });
  if (captureOutput) {
    try {
      await Promise.all([
        completion,
        pipeline(child.stdout, createWriteStream(options.stdoutFile, { flags: "wx", mode: 0o600 }))
      ]);
    } catch (error) {
      child.kill();
      throw error;
    }
    return;
  }
  await completion;
}

async function hashFile(filePath) {
  const hash = crypto.createHash("sha256");
  const stream = require("node:fs").createReadStream(filePath);
  for await (const chunk of stream) hash.update(chunk);
  return hash.digest("hex");
}

async function maybeLstat(filePath) {
  try {
    return await fs.lstat(filePath);
  } catch (error) {
    if (error && error.code === "ENOENT") return null;
    throw error;
  }
}

function createOperations(options = {}) {
  const paths = { ...productionPaths, ...(options.paths || {}) };
  const run = options.runCommand || runCommand;
  const wait = options.sleep || (milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds)));
  const readCurrentOverride = options.readCurrentTarget;
  const switchCurrentOverride = options.switchCurrentTarget;
  const releasesRoot = path.join(paths.deployRoot, "releases");
  const incomingRoot = path.join(paths.deployRoot, "incoming");
  const currentPath = path.join(paths.deployRoot, "current");

  function validateReleaseTarget(target) {
    if (!isWithin(releasesRoot, target)) {
      throw new Error("The current release target is outside the configured releases directory.");
    }
  }

  async function getCurrentTarget() {
    if (readCurrentOverride) {
      const target = await readCurrentOverride();
      validateReleaseTarget(target);
      return target;
    }
    const stat = await maybeLstat(currentPath);
    if (!stat || !stat.isSymbolicLink()) {
      throw new Error("Current must be a symlink to an existing release; run the one-time migration first.");
    }
    const target = await fs.realpath(path.resolve(path.dirname(currentPath), await fs.readlink(currentPath)));
    validateReleaseTarget(target);
    const targetStat = await fs.lstat(target);
    if (!targetStat.isDirectory() || targetStat.isSymbolicLink()) throw new Error("Current release target is not a real directory.");
    return target;
  }

  async function setCurrentTarget(target, releaseId) {
    const realTarget = await fs.realpath(target);
    validateReleaseTarget(realTarget);
    const stat = await fs.lstat(realTarget);
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error("Release target is not a real directory.");
    if (switchCurrentOverride) {
      await switchCurrentOverride(realTarget, releaseId);
      return;
    }
    const nextPath = `${currentPath}.next.${releaseId}`;
    if (await maybeLstat(nextPath)) throw new Error("Temporary current symlink already exists.");
    await fs.symlink(realTarget, nextPath, "dir");
    try {
      await fs.rename(nextPath, currentPath);
    } catch (error) {
      try {
        await fs.unlink(nextPath);
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], "Could not switch current or remove its temporary symlink.");
      }
      throw error;
    }
  }

  async function ensureBackupRoot() {
    const existing = await maybeLstat(paths.backupRoot);
    if (existing && (!existing.isDirectory() || existing.isSymbolicLink())) {
      throw new Error("Backup root must be a real directory, not a symlink.");
    }
    await fs.mkdir(paths.backupRoot, { recursive: true, mode: 0o700 });
    if (typeof process.getuid === "function" && process.getuid() === 0) {
      await fs.chown(paths.backupRoot, 0, 0);
    }
    await fs.chmod(paths.backupRoot, 0o700);
  }

  async function makeBackup(releaseId, previousRelease) {
    validateReleaseId(releaseId);
    await ensureBackupRoot();
    const finalPath = path.join(paths.backupRoot, releaseId);
    if (await maybeLstat(finalPath)) throw new Error("A backup with this release ID already exists.");
    if (previousRelease !== null) validateReleaseTarget(previousRelease);

    const temporaryPath = path.join(paths.backupRoot, `.${releaseId}.${crypto.randomUUID()}.tmp`);
    await fs.mkdir(temporaryPath, { mode: 0o700 });
    try {
      const databaseDump = path.join(temporaryPath, "database.dump");
      const uploadsArchive = path.join(temporaryPath, "uploads.tar.gz");
      await run("runuser", ["-u", "postgres", "--", "pg_dump", "--format=custom", paths.databaseName], {
        stdoutFile: databaseDump,
        cwd: "/"
      });
      await run("pg_restore", ["--list", databaseDump]);
      await run("tar", [
        "--create", "--gzip", "--file", uploadsArchive,
        "--directory", path.dirname(paths.uploadsPath), path.basename(paths.uploadsPath)
      ]);
      await run("tar", ["--list", "--gzip", "--file", uploadsArchive]);

      const [databaseStat, uploadsStat, databaseSha256, uploadsSha256] = await Promise.all([
        fs.stat(databaseDump),
        fs.stat(uploadsArchive),
        hashFile(databaseDump),
        hashFile(uploadsArchive)
      ]);
      const manifest = {
        version: 1,
        releaseId,
        createdAt: new Date().toISOString(),
        databaseName: paths.databaseName,
        uploadsPath: paths.uploadsPath,
        previousRelease,
        database: { file: "database.dump", size: databaseStat.size, sha256: databaseSha256 },
        uploads: { file: "uploads.tar.gz", size: uploadsStat.size, sha256: uploadsSha256 }
      };
      const manifestPath = path.join(temporaryPath, "manifest.json");
      await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, { flag: "wx", mode: 0o600 });
      await fs.chmod(databaseDump, 0o600);
      await fs.chmod(uploadsArchive, 0o600);
      await fs.rename(temporaryPath, finalPath);
      return manifest;
    } catch (error) {
      try {
        await fs.rm(temporaryPath, { recursive: true, force: true });
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], "Backup failed and its temporary directory could not be removed.");
      }
      throw error;
    }
  }

  async function readManifest(releaseId) {
    validateReleaseId(releaseId);
    const backupPath = path.join(paths.backupRoot, releaseId);
    const manifest = JSON.parse(await fs.readFile(path.join(backupPath, "manifest.json"), "utf8"));
    if (manifest.version !== 1 || manifest.releaseId !== releaseId ||
      manifest.databaseName !== paths.databaseName || manifest.uploadsPath !== paths.uploadsPath ||
      !manifest.database || manifest.database.file !== "database.dump" ||
      !manifest.uploads || manifest.uploads.file !== "uploads.tar.gz") {
      throw new Error("Backup manifest is invalid or does not match this target.");
    }
    if (manifest.previousRelease !== null) validateReleaseTarget(manifest.previousRelease);
    return { backupPath, manifest };
  }

  async function verifyBackup(releaseId) {
    const { backupPath, manifest } = await readManifest(releaseId);
    const databaseDump = path.join(backupPath, manifest.database.file);
    const uploadsArchive = path.join(backupPath, manifest.uploads.file);
    for (const [filePath, expected] of [
      [databaseDump, manifest.database],
      [uploadsArchive, manifest.uploads]
    ]) {
      const stat = await fs.lstat(filePath);
      if (!stat.isFile() || stat.isSymbolicLink() || stat.size !== expected.size) {
        throw new Error(`Backup file is missing or has changed: ${path.basename(filePath)}`);
      }
      if (await hashFile(filePath) !== expected.sha256) {
        throw new Error(`Backup checksum mismatch: ${path.basename(filePath)}`);
      }
    }
    await run("pg_restore", ["--list", databaseDump]);
    await run("tar", ["--list", "--gzip", "--file", uploadsArchive]);
    return manifest;
  }

  async function prepare(releaseId) {
    validateReleaseId(releaseId);
    const previousRelease = await getCurrentTarget();
    const incomingStat = await maybeLstat(incomingRoot);
    if (!incomingStat || !incomingStat.isDirectory() || incomingStat.isSymbolicLink()) {
      throw new Error("Incoming root must be a preconfigured real directory owned by the deployment group.");
    }
    const incomingPath = path.join(incomingRoot, releaseId);
    if (await maybeLstat(incomingPath)) throw new Error("Incoming directory already exists for this release.");
    const manifest = await makeBackup(releaseId, previousRelease);
    await fs.mkdir(incomingPath, { mode: 0o2770 });
    await fs.chmod(incomingPath, 0o2770);
    return manifest;
  }

  async function backup(releaseId) {
    return makeBackup(releaseId, null);
  }

  async function verify(releaseId) {
    return verifyBackup(releaseId);
  }

  async function assertStandaloneArtifact(payloadPath) {
    for (const [relative, expectedType] of [["server.js", "file"], [".next", "directory"], ["node_modules", "directory"]]) {
      const stat = await fs.lstat(path.join(payloadPath, relative));
      if (stat.isSymbolicLink() || (expectedType === "file" && !stat.isFile()) ||
        (expectedType === "directory" && !stat.isDirectory())) {
        throw new Error(`Standalone artifact is invalid: ${relative}`);
      }
    }
    for (const forbidden of [".env", "uploads"]) {
      if (await maybeLstat(path.join(payloadPath, forbidden))) {
        throw new Error(`Standalone artifact must not contain ${forbidden}.`);
      }
    }
    let fileCount = 0;
    let totalBytes = 0;
    const directories = [payloadPath];
    while (directories.length) {
      const directory = directories.pop();
      for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
        if (entry.name === ".env" || entry.name.startsWith(".env.") || entry.name === "uploads") {
          throw new Error(`Standalone artifact contains excluded data: ${entry.name}`);
        }
        const entryPath = path.join(directory, entry.name);
        const stat = await fs.lstat(entryPath);
        if (stat.isSymbolicLink()) throw new Error(`Standalone artifact contains a symbolic link: ${entry.name}`);
        if (stat.isDirectory()) {
          directories.push(entryPath);
        } else if (stat.isFile()) {
          fileCount += 1;
          totalBytes += stat.size;
          if (fileCount > maxArtifactFiles || totalBytes > maxArtifactBytes) {
            throw new Error("Standalone artifact exceeds the configured file or size limit.");
          }
        } else {
          throw new Error(`Standalone artifact contains an unsupported file type: ${entry.name}`);
        }
      }
    }
  }

  async function checkHealth() {
    let lastError;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      try {
        await run("curl", ["--fail", "--silent", "--show-error", "--max-time", "5", paths.healthUrl]);
        return;
      } catch (error) {
        lastError = error;
        if (attempt < 9) await wait(2000);
      }
    }
    throw new Error(`Health check failed after 10 attempts: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
  }

  async function restartAndCheck() {
    await run("systemctl", ["restart", paths.serviceName]);
    await checkHealth();
  }

  async function activate(releaseId) {
    const manifest = await verifyBackup(releaseId);
    const currentTarget = await getCurrentTarget();
    if (currentTarget !== manifest.previousRelease) {
      throw new Error("Current changed after backup; refusing to activate over a concurrent deployment.");
    }
    const incomingPath = path.join(incomingRoot, releaseId, "payload");
    const releasePath = path.join(releasesRoot, releaseId);
    if (await maybeLstat(releasePath)) throw new Error("Release directory already exists.");
    await assertStandaloneArtifact(incomingPath);
    await fs.rename(incomingPath, releasePath);
    await run("chown", ["-R", `root:${paths.appGroup}`, releasePath]);
    await run("chmod", ["-R", "u=rwX,g=rX,o=", releasePath]);
    const nextCachePath = path.join(releasePath, ".next", "cache");
    await fs.mkdir(nextCachePath, { recursive: true, mode: 0o750 });
    await run("chown", ["-R", `${paths.appUser}:${paths.appGroup}`, nextCachePath]);
    await run("chmod", ["-R", "u=rwX,g=rwX,o=", nextCachePath]);
    await setCurrentTarget(releasePath, releaseId);
    await restartAndCheck();
  }

  async function rollback(releaseId) {
    const { manifest } = await readManifest(releaseId);
    if (!manifest.previousRelease) {
      throw new Error("No previous release is recorded; bootstrap a current release before deployment.");
    }
    const currentTarget = await getCurrentTarget();
    const failedRelease = path.join(releasesRoot, releaseId);
    if (currentTarget === failedRelease) {
      await setCurrentTarget(manifest.previousRelease, `${releaseId}-rollback`);
    } else if (currentTarget !== manifest.previousRelease) {
      throw new Error("Current points to an unexpected release; refusing to overwrite it during rollback.");
    }
    await restartAndCheck();
  }

  return { backup, verify, prepare, activate, rollback, checkHealth };
}

async function main(args) {
  if (typeof process.getuid !== "function" || process.getuid() !== 0) {
    throw new Error("This helper must run as root through its restricted sudoers entry.");
  }
  if (args.length !== 2) throw new Error("Usage: ahanagrin-deploy-ops <backup|verify|prepare|activate|rollback> <release-id>");
  const [action, releaseId] = args;
  validateReleaseId(releaseId);
  const operations = createOperations();
  if (!["backup", "verify", "prepare", "activate", "rollback", "check-health"].includes(action)) {
    throw new Error("Unsupported operation.");
  }
  const operation = action === "check-health" ? operations.checkHealth : operations[action];
  await operation(releaseId);
  process.stdout.write(`OK ${action} ${releaseId}\n`);
}

if (require.main === module) {
  main(process.argv.slice(2)).catch(error => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}

module.exports = { createOperations, validateReleaseId };
