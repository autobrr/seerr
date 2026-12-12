import logger from '@server/logger';
import { resolveRuntimePath } from '@server/utils/seaRuntime';
import { existsSync, readFileSync } from 'fs';
import path from 'path';

const RELEASE_TAG_RE = /^v?\d+\.\d+\.\d+/;

const COMMIT_TAG_PATH = resolveRuntimePath(
  'committag.json',
  path.join(__dirname, '../../committag.json')
);
let commitTag = process.env.COMMIT_TAG || 'local';

if (existsSync(COMMIT_TAG_PATH)) {
  commitTag = JSON.parse(readFileSync(COMMIT_TAG_PATH, 'utf-8')).commitTag;
  logger.info(`Commit Tag: ${commitTag}`);
}

export const getCommitTag = (): string => {
  return commitTag;
};

export const resolveAppVersion = (pkgVersion: string, tag: string): string => {
  if (RELEASE_TAG_RE.test(tag)) {
    return tag.replace(/^v/, '');
  }

  if (pkgVersion === '0.1.0') {
    return `develop-${tag}`;
  }

  return pkgVersion;
};

export const getAppVersion = (): string => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { version } = require('../../package.json');
  return resolveAppVersion(version, getCommitTag());
};
