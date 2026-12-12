import { execFileSync } from 'child_process';
import esbuild from 'esbuild';
import fs from 'fs';
import { createRequire } from 'module';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const SEA_SENTINEL = 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2';

const require = createRequire(import.meta.url);
const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);
const seaDir = path.join(rootDir, 'dist', 'sea');

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const nodeBinary = getArg('--node-binary', process.execPath);
const isWindows =
  process.platform === 'win32' || nodeBinary.toLowerCase().endsWith('.exe');
const isMac = process.platform === 'darwin';
const outputBinary = getArg(
  '--output',
  path.join(seaDir, isWindows ? 'seerr.exe' : 'seerr')
);

fs.mkdirSync(seaDir, { recursive: true });

function walkFiles(dir, prefix, filter = () => true) {
  const results = [];
  if (!fs.existsSync(dir)) {
    return results;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, rel, filter));
    } else if (filter(rel, full)) {
      results.push({ rel, full });
    }
  }
  return results;
}

function buildAssetBundle(files, outputPath) {
  const manifest = [];
  const chunks = [];
  let offset = 0;

  for (const { rel, full } of files) {
    const data = fs.readFileSync(full);
    manifest.push({ path: rel, offset, size: data.length });
    chunks.push(data);
    offset += data.length;
  }

  const manifestBuf = Buffer.from(JSON.stringify(manifest), 'utf-8');
  const headerLen = Buffer.alloc(4);
  headerLen.writeUInt32BE(manifestBuf.length, 0);

  const raw = Buffer.concat([headerLen, manifestBuf, ...chunks]);
  const compressed = zlib.brotliCompressSync(raw, {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: 6,
    },
  });
  fs.writeFileSync(outputPath, compressed);
  return {
    fileCount: files.length,
    rawBytes: raw.length,
    compressedBytes: compressed.length,
  };
}

function findPackageDir(pkgName) {
  try {
    return path.dirname(require.resolve(`${pkgName}/package.json`));
  } catch {
    const pnpmDir = path.join(rootDir, 'node_modules', '.pnpm');
    for (const entry of fs.readdirSync(pnpmDir)) {
      const candidate = path.join(pnpmDir, entry, 'node_modules', pkgName);
      if (fs.existsSync(path.join(candidate, 'package.json'))) {
        return candidate;
      }
    }
    throw new Error(`Unable to locate package: ${pkgName}`);
  }
}

const sqlite3Dir = findPackageDir('sqlite3');
const sqlite3NativePath = path.join(
  sqlite3Dir,
  'build',
  'Release',
  'node_sqlite3.node'
);
if (!fs.existsSync(sqlite3NativePath)) {
  throw new Error(`sqlite3 native addon not found at ${sqlite3NativePath}`);
}

const swaggerUiDistDir = findPackageDir('swagger-ui-dist');
const seaRuntimePath = path.join(rootDir, 'dist', 'utils', 'seaRuntime.js');

const seaBundlePath = path.join(seaDir, 'server.cjs');

const optionalExternals = [
  '@babel/preset-typescript',
  '@babel/preset-typescript/package.json',
  '@google-cloud/spanner',
  '@sap/hana-client',
  'aws-sdk',
  'better-sqlite3',
  'cockroachdb',
  'fsevents',
  'hdb-pool',
  'ioredis',
  'mock-aws-s3',
  'mongodb',
  'mssql',
  'mysql',
  'mysql2',
  'nock',
  'oracledb',
  'pg-native',
  'pg-query-stream',
  'react-native-sqlite-storage',
  'redis',
  'sql.js',
  'typeorm-aurora-data-api-driver',
];

const seaNativePlugin = {
  name: 'sea-native-loader',
  setup(build) {
    build.onResolve({ filter: /sqlite3-binding(?:\.js)?$/ }, () => ({
      path: 'sea-sqlite3-binding',
      namespace: 'sea-virtual',
    }));

    build.onLoad(
      { filter: /^sea-sqlite3-binding$/, namespace: 'sea-virtual' },
      () => ({
        contents: `
        const path = require('path');
        const { getSeaRuntimeDir } = require(${JSON.stringify(seaRuntimePath)});
        const bindingPath = path.join(getSeaRuntimeDir(), 'native', 'node_sqlite3.node');
        const mod = { exports: {} };
        process.dlopen(mod, bindingPath);
        module.exports = mod.exports;
      `,
        resolveDir: rootDir,
      })
    );

    build.onResolve({ filter: /^swagger-ui-dist$/ }, () => ({
      path: 'sea-swagger-ui-dist',
      namespace: 'sea-virtual',
    }));

    build.onLoad(
      { filter: /^sea-swagger-ui-dist$/, namespace: 'sea-virtual' },
      () => ({
        contents: `
        const path = require('path');
        const { getSeaRuntimeDir } = require(${JSON.stringify(seaRuntimePath)});
        const getDir = () => path.join(getSeaRuntimeDir(), 'swagger-ui-dist');
        module.exports = { getAbsoluteFSPath: getDir, absolutePath: getDir };
      `,
        resolveDir: rootDir,
      })
    );
  },
};

console.log('Bundling server with esbuild...');
await esbuild.build({
  entryPoints: [path.join(rootDir, 'dist', 'index.js')],
  outfile: seaBundlePath,
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node24',
  minify: false,
  keepNames: true,
  external: optionalExternals,
  plugins: [seaNativePlugin],
  banner: {
    js: "if (!process.env.NODE_ENV) { process.env.NODE_ENV = 'production'; }",
  },
});

console.log('Packing runtime assets...');
const assetFiles = [
  ...walkFiles(path.join(rootDir, 'dist', 'client'), 'client'),
  ...walkFiles(path.join(rootDir, 'dist', 'templates'), 'templates'),
  ...walkFiles(path.join(rootDir, 'dist', 'i18n'), 'i18n'),
  ...walkFiles(
    swaggerUiDistDir,
    'swagger-ui-dist',
    (rel) => !rel.endsWith('.map') && !rel.endsWith('.ts')
  ),
  { rel: 'seerr-api.yml', full: path.join(rootDir, 'seerr-api.yml') },
  { rel: 'native/node_sqlite3.node', full: sqlite3NativePath },
];

const commitTagPath = path.join(rootDir, 'committag.json');
if (fs.existsSync(commitTagPath)) {
  assetFiles.push({ rel: 'committag.json', full: commitTagPath });
}

const runtimeBundlePath = path.join(seaDir, 'runtime.bundle');
const bundleStats = buildAssetBundle(assetFiles, runtimeBundlePath);
console.log(
  `Packed ${bundleStats.fileCount} assets (${(bundleStats.rawBytes / 1024 / 1024).toFixed(2)} MB -> ${(bundleStats.compressedBytes / 1024 / 1024).toFixed(2)} MB brotli)`
);

const seaConfigPath = path.join(seaDir, 'sea-config.json');
const seaBlobPath = path.join(seaDir, 'sea-prep.blob');
fs.writeFileSync(
  seaConfigPath,
  JSON.stringify(
    {
      main: seaBundlePath,
      output: seaBlobPath,
      disableExperimentalSEAWarning: true,
      useCodeCache: false,
      assets: {
        'runtime.bundle': runtimeBundlePath,
      },
    },
    null,
    2
  )
);

console.log('Generating Node SEA blob...');
execFileSync(process.execPath, ['--experimental-sea-config', seaConfigPath], {
  stdio: 'inherit',
  cwd: rootDir,
});

function hasSeaSentinel(binaryPath) {
  const buf = fs.readFileSync(binaryPath);
  return buf.includes(SEA_SENTINEL);
}

async function resolveSeaNodeBinary(preferredPath) {
  if (hasSeaSentinel(preferredPath)) {
    return preferredPath;
  }

  const version = process.version;
  const platform = process.platform === 'win32' ? 'win' : process.platform;
  const arch = process.arch;
  const cacheDir = path.join(os.tmpdir(), 'seerr-sea-node-cache');
  const cachedBin = path.join(
    cacheDir,
    `node-${version}-${platform}-${arch}${isWindows ? '.exe' : '.bin'}`
  );

  if (fs.existsSync(cachedBin) && hasSeaSentinel(cachedBin)) {
    return cachedBin;
  }

  fs.mkdirSync(cacheDir, { recursive: true });
  const ext = platform === 'win' ? 'zip' : 'tar.gz';
  const baseName = `node-${version}-${platform}-${arch}`;
  const url = `https://nodejs.org/dist/${version}/${baseName}.${ext}`;
  const archivePath = path.join(cacheDir, `${baseName}.${ext}`);

  console.log(
    `System Node binary is dynamically linked; downloading static Node ${version} from ${url}...`
  );
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(
      `Failed to download ${url}: ${res.status} ${res.statusText}`
    );
  }
  fs.writeFileSync(archivePath, Buffer.from(await res.arrayBuffer()));

  if (platform === 'win') {
    execFileSync(
      'unzip',
      ['-o', '-j', archivePath, `${baseName}/node.exe`, '-d', cacheDir],
      { stdio: 'inherit' }
    );
    fs.renameSync(path.join(cacheDir, 'node.exe'), cachedBin);
  } else {
    execFileSync(
      'tar',
      ['-xzf', archivePath, '-C', cacheDir, `${baseName}/bin/node`],
      { stdio: 'inherit' }
    );
    fs.renameSync(path.join(cacheDir, baseName, 'bin', 'node'), cachedBin);
    fs.rmSync(path.join(cacheDir, baseName), { recursive: true, force: true });
  }
  fs.rmSync(archivePath, { force: true });
  fs.chmodSync(cachedBin, 0o755);
  return cachedBin;
}

const resolvedNodeBinary = await resolveSeaNodeBinary(nodeBinary);

console.log(`Creating standalone binary at ${outputBinary}...`);
fs.copyFileSync(resolvedNodeBinary, outputBinary);
fs.chmodSync(outputBinary, 0o755);

if (isMac) {
  execFileSync('codesign', ['--remove-signature', outputBinary], {
    stdio: 'inherit',
  });
}

const postjectBin = path.join(rootDir, 'node_modules', '.bin', 'postject');
const postjectArgs = [
  outputBinary,
  'NODE_SEA_BLOB',
  seaBlobPath,
  '--sentinel-fuse',
  'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2',
  '--overwrite',
];
if (isMac) {
  postjectArgs.push('--macho-segment-name', 'NODE_SEA');
}
execFileSync(postjectBin, postjectArgs, { stdio: 'inherit', cwd: rootDir });

if (isMac) {
  execFileSync('codesign', ['--sign', '-', outputBinary], {
    stdio: 'inherit',
  });
}

const finalSize = (fs.statSync(outputBinary).size / 1024 / 1024).toFixed(1);
console.log(`Built single binary: ${outputBinary} (${finalSize} MB)`);
