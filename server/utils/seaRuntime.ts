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
  const targetDir = path.join(os.tmpdir(), `seerr-sea-${hash}`);
  const readyMarker = path.join(targetDir, '.ready');

  if (!fs.existsSync(readyMarker)) {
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

    fs.mkdirSync(targetDir, { recursive: true });
    for (const entry of entries) {
      const destPath = path.join(targetDir, entry.path);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      const slice = decompressed.subarray(
        dataStart + entry.offset,
        dataStart + entry.offset + entry.size
      );
      fs.writeFileSync(destPath, slice);
    }
    fs.writeFileSync(readyMarker, hash);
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
