import { resolveAppVersion } from '@server/utils/appVersion';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('resolveAppVersion', () => {
  it('uses release tag directly without requiring package.json bump', () => {
    assert.equal(resolveAppVersion('0.1.0', 'v1.0.0'), '1.0.0');
    assert.equal(resolveAppVersion('0.1.0', 'v2.3.4-rc.1'), '2.3.4-rc.1');
    assert.equal(resolveAppVersion('0.1.0', '1.2.3'), '1.2.3');
  });

  it('uses develop-<tag> for non-release commit tags on 0.1.0', () => {
    assert.equal(resolveAppVersion('0.1.0', 'local'), 'develop-local');
    assert.equal(resolveAppVersion('0.1.0', '825effbd'), 'develop-825effbd');
  });

  it('preserves explicit non-0.1.0 package.json version for non-release tags', () => {
    assert.equal(resolveAppVersion('3.0.0', 'local'), '3.0.0');
  });
});
