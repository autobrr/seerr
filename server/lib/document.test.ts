import type { ViteManifest } from '@server/lib/document';
import {
  createPreloadResolver,
  getDocumentRedirect,
  serializeForScript,
} from '@server/lib/document';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('getDocumentRedirect', () => {
  it('sends every page to setup until the app is initialized', () => {
    const state = { initialized: false, authenticated: false };

    assert.equal(getDocumentRedirect('/', state), '/setup');
    assert.equal(getDocumentRedirect('/login', state), '/setup');
    assert.equal(getDocumentRedirect('/movie/550', state), '/setup');
    assert.equal(getDocumentRedirect('/setup', state), undefined);
    assert.equal(getDocumentRedirect('/login/plex/loading', state), undefined);
  });

  it('sends visitors who are not signed in to login', () => {
    const state = { initialized: true, authenticated: false };

    assert.equal(getDocumentRedirect('/', state), '/login');
    assert.equal(getDocumentRedirect('/movie/550', state), '/login');
    assert.equal(getDocumentRedirect('/settings/main', state), '/login');
    assert.equal(getDocumentRedirect('/login', state), undefined);
    assert.equal(getDocumentRedirect('/setup', state), undefined);
    assert.equal(getDocumentRedirect('/resetpassword', state), undefined);
    assert.equal(getDocumentRedirect('/resetpassword/abc', state), undefined);
  });

  it('sends signed in users away from login and setup', () => {
    const state = { initialized: true, authenticated: true };

    assert.equal(getDocumentRedirect('/login', state), '/');
    assert.equal(getDocumentRedirect('/login/plex/loading', state), '/');
    assert.equal(getDocumentRedirect('/setup', state), '/');
    assert.equal(getDocumentRedirect('/', state), undefined);
    assert.equal(getDocumentRedirect('/movie/550', state), undefined);
    assert.equal(getDocumentRedirect('/resetpassword', state), undefined);
  });

  it('only matches whole path segments', () => {
    const state = { initialized: true, authenticated: true };

    assert.equal(getDocumentRedirect('/loginhistory', state), undefined);
    assert.equal(getDocumentRedirect('/users/1/setup', state), undefined);
  });
});

describe('serializeForScript', () => {
  it('keeps the data intact', () => {
    const data = { title: 'Fight Club', tags: ['a', 'b'], rating: 8.4 };

    assert.deepEqual(JSON.parse(serializeForScript(data)), data);
  });

  it('cannot close the script element or start a comment', () => {
    const serialized = serializeForScript({
      overview: '</script><script>alert(1)</script><!-- & \u2028',
    });

    assert.ok(!serialized.includes('<'));
    assert.ok(!serialized.includes('>'));
    assert.ok(!serialized.includes('&'));
    assert.ok(!serialized.includes('\u2028'));
    assert.equal(
      JSON.parse(serialized).overview,
      '</script><script>alert(1)</script><!-- & \u2028'
    );
  });
});

describe('createPreloadResolver', () => {
  const manifest: ViteManifest = {
    'index.html': {
      file: 'assets/index.js',
      isEntry: true,
      imports: ['_runtime.js'],
    },
    '_runtime.js': { file: 'assets/runtime.js' },
    '_shared.js': { file: 'assets/shared.js', imports: ['_runtime.js'] },
    'src/pages/index.tsx': { file: 'assets/home.js' },
    'src/pages/movie/[movieId]/index.tsx': {
      file: 'assets/movie.js',
      imports: ['_shared.js', 'index.html'],
    },
    'src/pages/movie/[movieId]/cast.tsx': { file: 'assets/cast.js' },
    'src/pages/discover/movies/genres.tsx': { file: 'assets/genres.js' },
    'src/pages/discover/movies/genre/[genreId]/index.tsx': {
      file: 'assets/genre.js',
    },
    'src/i18n/locale/en.json': { file: 'assets/en.js' },
    'src/i18n/locale/sv.json': { file: 'assets/sv.js' },
    'src/i18n/locale/zh_Hans.json': { file: 'assets/zh_Hans.js' },
    'src/i18n/locale/pt_BR.json': { file: 'assets/pt_BR.js' },
  };
  const resolve = createPreloadResolver(manifest);

  it('returns the page chunk, its imports and the locale', () => {
    assert.deepEqual(resolve('/movie/550', 'sv'), [
      'assets/movie.js',
      'assets/shared.js',
      'assets/sv.js',
    ]);
  });

  it('leaves out chunks the entry script already loads', () => {
    const files = resolve('/movie/550', 'en');

    assert.ok(!files.includes('assets/index.js'));
    assert.ok(!files.includes('assets/runtime.js'));
  });

  it('matches nested and index pages', () => {
    assert.deepEqual(resolve('/', 'en'), ['assets/home.js', 'assets/en.js']);
    assert.deepEqual(resolve('/movie/550/cast', 'en'), [
      'assets/cast.js',
      'assets/en.js',
    ]);
    assert.deepEqual(resolve('/discover/movies/genres', 'en'), [
      'assets/genres.js',
      'assets/en.js',
    ]);
    assert.deepEqual(resolve('/discover/movies/genre/28', 'en'), [
      'assets/genre.js',
      'assets/en.js',
    ]);
  });

  it('maps locales to their file names', () => {
    assert.deepEqual(resolve('/nope', 'zh-CN'), ['assets/zh_Hans.js']);
    assert.deepEqual(resolve('/nope', 'pt-BR'), ['assets/pt_BR.js']);
  });

  it('returns nothing for a page or locale it does not know', () => {
    assert.deepEqual(resolve('/nope', 'xx'), []);
  });
});
