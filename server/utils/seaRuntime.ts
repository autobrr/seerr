import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import zlib from 'zlib';

interface SeaModule {
  isSea: () => boolean;
  getRawAsset: (key: string) => ArrayBuffer;
}

let seaModule: SeaModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  seaModule = require('node:sea') as SeaModule;
} catch {
  seaModule = null;
}

let extractedDir: string | null = null;

export function isSeaBinary(): boolean {
  return Boolean(seaModule?.isSea());
}

function getCacheBaseDir(): string {
  const base =
    process.env.XDG_CACHE_HOME ||
    (os.homedir() ? path.join(os.homedir(), '.cache') : process.cwd());
  const cacheDir = path.join(base, 'seerr-sea');
  fs.mkdirSync(cacheDir, { recursive: true, mode: 0o700 });
  return cacheDir;
}

export function getSeaRuntimeDir(): string {
  if (extractedDir) {
    return extractedDir;
  }

  if (!seaModule || !seaModule.isSea()) {
    throw new Error('Not running inside a Node.js SEA binary');
  }

  const raw = Buffer.from(seaModule.getRawAsset('runtime.bundle'));
  const hash = crypto
    .createHash('sha256')
    .update(raw)
    .digest('hex')
    .slice(0, 16);
  const cacheBase = getCacheBaseDir();
  const targetDir = path.join(cacheBase, `runtime-${hash}`);

  try {
    fs.accessSync(path.join(targetDir, '.ready'));
    extractedDir = targetDir;
    return extractedDir;
  } catch {
    // Not extracted yet
  }

  const stagingDir = fs.mkdtempSync(path.join(cacheBase, '.extract-'));
  try {
    const decompressed = zlib.brotliDecompressSync(raw);
    const headerLen = decompressed.readUInt32BE(0);
    const manifestJson = decompressed
      .subarray(4, 4 + headerLen)
      .toString('utf-8');
    const entries = JSON.parse(manifestJson) as {
      path: string;
      offset: number;
      size: number;
    }[];
    const dataStart = 4 + headerLen;

    for (const entry of entries) {
      const destPath = path.join(stagingDir, entry.path);
      fs.mkdirSync(path.dirname(destPath), { recursive: true, mode: 0o700 });
      const slice = decompressed.subarray(
        dataStart + entry.offset,
        dataStart + entry.offset + entry.size
      );
      fs.writeFileSync(destPath, slice, { mode: 0o700 });
    }
    fs.writeFileSync(path.join(stagingDir, '.ready'), hash, { mode: 0o600 });

    try {
      fs.renameSync(stagingDir, targetDir);
    } catch {
      fs.rmSync(stagingDir, { recursive: true, force: true });
    }
  } catch (err) {
    fs.rmSync(stagingDir, { recursive: true, force: true });
    throw err;
  }

  extractedDir = targetDir;
  return extractedDir;
}

export function resolveRuntimePath(
  seaRelativePath: string,
  fallbackPath: string
): string {
  if (isSeaBinary()) {
    return path.join(getSeaRuntimeDir(), seaRelativePath);
  }
  return fallbackPath;
}

export function resolveConfigDir(fallbackPath: string): string {
  if (process.env.CONFIG_DIRECTORY) {
    return process.env.CONFIG_DIRECTORY;
  }
  if (isSeaBinary()) {
    return path.join(process.cwd(), 'config');
  }
  return fallbackPath;
}
