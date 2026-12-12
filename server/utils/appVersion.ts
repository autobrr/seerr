import logger from '@server/logger';
import { resolveRuntimePath } from '@server/utils/seaRuntime';
import { existsSync, readFileSync } from 'fs';
import path from 'path';

const COMMIT_TAG_PATH = resolveRuntimePath(
  'committag.json',
  path.join(__dirname, '../../committag.json')
);
let commitTag = 'local';

if (existsSync(COMMIT_TAG_PATH)) {
  commitTag = JSON.parse(readFileSync(COMMIT_TAG_PATH, 'utf-8')).commitTag;
  logger.info(`Commit Tag: ${commitTag}`);
}

export const getCommitTag = (): string => {
  return commitTag;
};

export const getAppVersion = (): string => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { version } = require('../../package.json');

  let finalVersion = version;

  if (version === '0.1.0') {
    finalVersion = `develop-${getCommitTag()}`;
  }

  return finalVersion;
};
