import { parseCliArgs } from '@server/utils/cliArgs';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('cliArgs', () => {
  it('parses long flags', () => {
    const res = parseCliArgs([
      '--port',
      '8080',
      '--host',
      '127.0.0.1',
      '--base-url',
      '/seerr',
      '--config',
      '/data/config',
    ]);
    assert.equal(res.port, '8080');
    assert.equal(res.host, '127.0.0.1');
    assert.equal(res.baseUrl, '/seerr');
    assert.equal(res.config, '/data/config');
    assert.equal(res.help, false);
    assert.equal(res.version, false);
  });

  it('parses short flags', () => {
    const res = parseCliArgs([
      '-p',
      '9000',
      '-H',
      '0.0.0.0',
      '-b',
      '/req',
      '-c',
      './cfg',
      '-h',
      '-v',
    ]);
    assert.equal(res.port, '9000');
    assert.equal(res.host, '0.0.0.0');
    assert.equal(res.baseUrl, '/req');
    assert.equal(res.config, './cfg');
    assert.equal(res.help, true);
    assert.equal(res.version, true);
  });
});
