import { normalizeBaseUrl, renderIndexHtml } from '@server/utils/baseUrl';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('baseUrl utils', () => {
  it('normalizes empty and root values to empty string', () => {
    assert.equal(normalizeBaseUrl(undefined), '');
    assert.equal(normalizeBaseUrl(''), '');
    assert.equal(normalizeBaseUrl('   '), '');
    assert.equal(normalizeBaseUrl('/'), '');
    assert.equal(normalizeBaseUrl('///'), '');
  });

  it('normalizes single and nested base paths', () => {
    assert.equal(normalizeBaseUrl('seerr'), '/seerr');
    assert.equal(normalizeBaseUrl('/seerr'), '/seerr');
    assert.equal(normalizeBaseUrl('/seerr/'), '/seerr');
    assert.equal(normalizeBaseUrl('///seerr///'), '/seerr');
    assert.equal(normalizeBaseUrl('/apps/seerr/'), '/apps/seerr');
  });

  it('injects baseUrl and rewrites asset paths in index.html', () => {
    const template = [
      '<script>window.__APP_BASE__ = "{{.BaseUrl}}";</script>',
      '<link rel="stylesheet" href="/assets/index.css">',
      '<script type="module" src="/assets/index.js"></script>',
    ].join('\n');

    const rootHtml = renderIndexHtml(template, '');
    assert.ok(rootHtml.includes('window.__APP_BASE__ = "";'));
    assert.ok(rootHtml.includes('href="/assets/index.css"'));
    assert.ok(rootHtml.includes('src="/assets/index.js"'));

    const prefixedHtml = renderIndexHtml(template, '/seerr');
    assert.ok(prefixedHtml.includes('window.__APP_BASE__ = "/seerr";'));
    assert.ok(prefixedHtml.includes('href="/seerr/assets/index.css"'));
    assert.ok(prefixedHtml.includes('src="/seerr/assets/index.js"'));

    const singleQuoted = renderIndexHtml(
      "<script>window.__APP_BASE__ = '{{.BaseUrl}}';</script>",
      '/seerr'
    );
    assert.ok(singleQuoted.includes('window.__APP_BASE__ = "/seerr";'));
  });
});
